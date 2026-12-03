// Listeners for a voice session. Both have the same shape: they start paused, and
// { resume, pause, stop, setGrammar } control them. `onHeard(alternatives)` gets each finished
// phrase, best guess first; `onError(code)` gets a failure that ends listening.
//
// - The browser's own recognition (Chrome, Edge, Safari): no download. It runs in the cloud,
//   or on the phone once Chrome's offline pack is installed (`local`).
// - Vosk, a speech model that runs in the page: for browsers whose recognition doesn't work
//   (Brave has the API but no speech service behind it). It needs a one-time 40 MB download,
//   then works with no signal.

export const Recognition =
  typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const brave = typeof navigator !== "undefined" && "brave" in navigator;
const canVosk =
  typeof window !== "undefined" &&
  typeof WebAssembly === "object" &&
  !!navigator.mediaDevices?.getUserMedia &&
  !!window.indexedDB;
// Which listener this browser uses: "speech", "vosk", or null where neither works.
export const engine = Recognition && !brave ? "speech" : canVosk ? "vosk" : null;

export function speechListener({ local, onHeard, onError }) {
  let r = null,
    on = false;
  function begin() {
    r = new Recognition();
    r.lang = "en-US";
    r.continuous = true;
    r.interimResults = false;
    r.maxAlternatives = 3;
    if (local) r.processLocally = true;
    r.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++)
        if (e.results[i].isFinal) onHeard([...e.results[i]].map((a) => a.transcript));
    };
    r.onerror = (e) => {
      // Silence just means listening again.
      if (e.error === "no-speech" || e.error === "aborted") return;
      on = false;
      onError(e.error);
    };
    // Recognition stops by itself after a while; a session keeps it going.
    r.onend = () => {
      r = null;
      if (on) begin();
    };
    try {
      r.start();
    } catch {}
  }
  return {
    resume() {
      if (on) return;
      on = true;
      if (!r) begin();
    },
    pause() {
      on = false;
      r?.abort();
    },
    stop() {
      on = false;
      r?.abort();
    },
    setGrammar() {},
  };
}

// The small English model. Vosk keeps it in IndexedDB under this URL once downloaded.
const modelUrl =
  "https://ccoreilly.github.io/vosk-browser/models/vosk-model-small-en-us-0.15.tar.gz";
const modelKey = "/vosk/" + modelUrl.replace(/[\W]/g, "_") + "/extracted.ok";
let modelLoad = null;

// Whether the model is already downloaded, without loading Vosk.
export function voskStored() {
  return new Promise((resolve) => {
    const req = indexedDB.open("/vosk");
    // No database yet: don't create one.
    req.onupgradeneeded = () => req.transaction.abort();
    req.onerror = () => resolve(false);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const get = db.transaction("FILE_DATA").objectStore("FILE_DATA").getKey(modelKey);
        get.onsuccess = () => resolve(get.result !== undefined);
        get.onerror = () => resolve(false);
        get.transaction.oncomplete = () => db.close();
      } catch {
        db.close();
        resolve(false);
      }
    };
  });
}

// Loads Vosk's code (5 MB) without the model, so it's ready before signal drops.
export const warmVosk = () => import("vosk-browser").catch(() => {});

// Downloads the model if needed, and loads it.
export function loadVosk() {
  modelLoad ??= import("vosk-browser")
    .then(
      ({ Model }) =>
        new Promise((resolve, reject) => {
          const model = new Model(modelUrl);
          model.on("load", (m) => (m.result ? resolve(model) : reject(new Error("load"))));
          model.on("error", (m) => reject(new Error(m.error)));
        }),
    )
    .catch((e) => {
      modelLoad = null;
      throw e;
    });
  navigator.storage?.persist?.().catch(() => {});
  return modelLoad;
}

export async function voskListener({ grammar, onHeard }) {
  const model = await loadVosk(),
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
    }),
    ctx = new AudioContext();
  let rec = null,
    paused = true,
    words = grammar;
  // A fresh recogniser on each resume, so nothing heard while paused (our own voice) carries over.
  function fresh() {
    rec?.remove();
    rec = new model.KaldiRecognizer(ctx.sampleRate, JSON.stringify(words));
    rec.on("result", (m) => {
      const text = m.result.text.replace(/\[unk\]/g, "").replace(/\s+/g, " ").trim();
      if (text && !paused) onHeard([text]);
    });
  }
  const source = ctx.createMediaStreamSource(stream),
    node = ctx.createScriptProcessor(4096, 1, 1);
  node.onaudioprocess = (e) => {
    if (paused || !rec) return;
    try {
      rec.acceptWaveform(e.inputBuffer);
    } catch {}
  };
  source.connect(node);
  node.connect(ctx.destination);
  return {
    resume() {
      if (!paused) return;
      fresh();
      paused = false;
      ctx.resume();
    },
    pause() {
      paused = true;
    },
    stop() {
      paused = true;
      rec?.remove();
      rec = null;
      source.disconnect();
      node.disconnect();
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
    },
    setGrammar(g) {
      words = g;
      if (!paused) fresh();
    },
  };
}
