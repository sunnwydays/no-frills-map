import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Mic, Square } from "lucide-react";
import { respond, nextText, grammarFor } from "./voice";
import {
  Recognition,
  engine,
  speechListener,
  voskListener,
  voskStored,
  loadVosk,
  warmVosk,
} from "./listen";

// A voice session for a trip: tap once, then say "got milk", "next" and so on as you shop, and
// "stop" (or tap again) when done. It stops listening while it talks, so it doesn't hear itself,
// and keeps the screen on so the phone doesn't stop the mic.
const pack = { langs: ["en-US"], processLocally: true };

// Speaks, then calls `done` once, even where the browser never reports the end.
function speak(text, done) {
  if (!window.speechSynthesis) return done();
  speechSynthesis.cancel();
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    done();
  };
  const u = new SpeechSynthesisUtterance(text),
    timer = setTimeout(finish, 2000 + text.length * 90);
  u.onend = u.onerror = finish;
  speechSynthesis.speak(u);
}

export default function VoiceButton({ trip, stops, byId, index, setGot }) {
  // Offline readiness. For the browser's recognition, Chrome's language pack: "available",
  // "downloadable", "downloading", "unavailable", or null where it can't tell. For Vosk,
  // "available" once the model is stored, else "downloadable".
  const [offline, setOffline] = useState(null),
    [downloading, setDownloading] = useState(false),
    [session, setSession] = useState(false),
    // "loading", "listening" or "speaking", during a session.
    [phase, setPhase] = useState(null),
    [heard, setHeard] = useState(""),
    [reply, setReply] = useState("");
  const listener = useRef(null),
    live = useRef(false),
    speaking = useRef(false),
    speakId = useRef(0),
    last = useRef(""),
    lastHeard = useRef({ text: "", at: 0 }),
    wake = useRef(null),
    ctx = useRef(),
    onHeard = useRef();
  ctx.current = { trip, stops, byId, index };
  const grammar = useMemo(() => grammarFor(trip), [trip.map((item) => item.text).join("\n")]);

  useEffect(() => {
    if (engine === "speech")
      Recognition.available?.(pack).then(setOffline, () => setOffline("unavailable"));
    if (engine === "vosk")
      voskStored().then((stored) => {
        setOffline(stored ? "available" : "downloadable");
        // Vosk's code loads now, so a session can start after signal drops.
        if (stored) warmVosk();
      });
    return () => end();
  }, []);
  useEffect(() => listener.current?.setGrammar(grammar), [grammar]);
  // The screen lock is dropped whenever the page is hidden; take it again on return.
  useEffect(() => {
    if (!session) return;
    const again = () => document.visibilityState === "visible" && keepAwake();
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [session]);
  if (!engine) return null;

  async function keepAwake() {
    try {
      wake.current = await navigator.wakeLock?.request("screen");
    } catch {}
  }

  function say(text) {
    setReply(text);
    last.current = text;
    const id = ++speakId.current;
    speaking.current = true;
    listener.current?.pause();
    if (live.current) setPhase("speaking");
    speak(text, () => {
      if (id !== speakId.current) return;
      speaking.current = false;
      if (!live.current) return;
      listener.current?.resume();
      setPhase(listener.current ? "listening" : "loading");
    });
  }

  function end() {
    live.current = false;
    listener.current?.stop();
    listener.current = null;
    wake.current?.release?.().catch(() => {});
    wake.current = null;
    setSession(false);
    setPhase(null);
  }

  onHeard.current = (alternatives) => {
    const text = alternatives[0] ?? "",
      now = Date.now();
    // Some phones report the same phrase twice.
    if (text === lastHeard.current.text && now - lastHeard.current.at < 2000) return;
    lastHeard.current = { text, at: now };
    setHeard(text);
    const r = respond(alternatives, { ...ctx.current, last: last.current });
    // Probably someone else talking: show it, but don't answer.
    if (r.unknown) return;
    if (r.got.length) setGot(r.got, true);
    say(r.say);
    if (r.end) end();
  };

  function fail(error) {
    if (error === "network")
      say(
        offline === "downloadable" || offline === "downloading"
          ? "Voice can't reach its server. Download the offline voice to use it without one."
          : "Voice needs signal on this device.",
      );
    else if (error === "not-allowed" || error === "NotAllowedError")
      say("Allow the microphone to use voice.");
    else if (error === "service-not-allowed" || error === "language-not-supported") {
      say("The offline voice isn't ready. Download it while you have signal.");
      Recognition.available?.(pack).then(setOffline, () => {});
    } else if (error === "vosk") say("Couldn't load the voice. Try again with signal.");
    else say("Voice stopped: " + error + ".");
    end();
  }

  async function start() {
    live.current = true;
    setSession(true);
    setPhase("loading");
    setHeard("");
    keepAwake();
    // Spoken straight from the tap: phones only allow speech after one.
    say(nextText(stops, byId));
    let l;
    try {
      l =
        engine === "vosk"
          ? await voskListener({ grammar, onHeard: (a) => onHeard.current(a) })
          : speechListener({
              local: offline === "available",
              onHeard: (a) => onHeard.current(a),
              onError: (e) => fail(e),
            });
    } catch (e) {
      return fail(e?.name === "NotAllowedError" ? e.name : "vosk");
    }
    if (engine === "vosk") setOffline("available");
    if (!live.current) return l.stop();
    listener.current = l;
    if (!speaking.current) {
      l.resume();
      setPhase("listening");
    }
  }

  // Straight from the tap: a download may need one.
  function download() {
    setDownloading(true);
    const done =
      engine === "vosk" ? loadVosk().then(() => true) : Recognition.install(pack);
    done
      .then((ok) => setOffline(ok ? "available" : "unavailable"))
      .catch(() => engine === "speech" && setOffline("unavailable"))
      .finally(() => setDownloading(false));
  }

  const canDownload = offline === "downloadable" || offline === "downloading";
  return (
    <div className="pm-voice">
      <div className="pm-voice-row">
        <button
          className={"pm-mic" + (phase === "listening" ? " on" : "") + (session ? " live" : "")}
          onClick={() => (session ? (say("Voice off."), end()) : start())}
          aria-label={session ? "Stop voice" : "Start voice"}
        >
          {session ? <Square size={22} /> : <Mic size={26} />}
        </button>
        <div className="pm-voice-text" aria-live="polite">
          {session ? (
            <>
              <strong>
                {phase === "loading"
                  ? "Loading voice…"
                  : phase === "speaking"
                    ? "Speaking…"
                    : "Listening. Say “stop” when you’re done."}
              </strong>
              {heard && <small>“{heard}”</small>}
              {reply && <span>{reply}</span>}
            </>
          ) : (
            <>
              <span>Start voice, then say “got shrimp”, “next” (got everything here), “what’s left” or “stop”.</span>
              <small>
                {offline === "available"
                  ? "Works without signal."
                  : engine === "vosk"
                    ? "Needs a one-time 40 MB download, then works without signal."
                    : canDownload
                      ? "Needs signal, unless you download the offline voice."
                      : "Needs signal on this device."}
              </small>
            </>
          )}
        </div>
      </div>
      {canDownload && !session && (
        <button className="pm-save" onClick={download} disabled={downloading}>
          <Download size={14} />
          {downloading
            ? "Downloading voice…"
            : engine === "vosk"
              ? "Download voice (40 MB)"
              : "Download voice for offline use"}
        </button>
      )}
    </div>
  );
}
