import React, { useEffect, useRef, useState } from "react";
import { Download, Mic, Square } from "lucide-react";
import { respond } from "./voice";

// Push-to-talk for a trip: tap, speak, and it stops on silence. Recognition normally runs in
// the cloud, which fails with no signal in the store, so where Chrome can recognise speech on
// the phone itself it does, once the language pack is downloaded (at the entrance, say).
const Recognition =
  typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const pack = { langs: ["en-US"], processLocally: true };

function speak(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

export default function VoiceButton({ trip, stops, byId, index, setGot }) {
  // On-device recognition: "available", "downloadable", "downloading", "unavailable", or null
  // where the browser can't tell (Safari, older Chrome).
  const [local, setLocal] = useState(null),
    [listening, setListening] = useState(false),
    [installing, setInstalling] = useState(false),
    [heard, setHeard] = useState(""),
    [reply, setReply] = useState("");
  const rec = useRef(null),
    last = useRef(""),
    ctx = useRef();
  ctx.current = { trip, stops, byId, index };

  useEffect(() => {
    Recognition?.available?.(pack).then(setLocal, () => setLocal("unavailable"));
    return () => rec.current?.abort();
  }, []);
  if (!Recognition) return null;

  function say(text) {
    setReply(text);
    last.current = text;
    speak(text);
  }

  function listen() {
    if (rec.current) return rec.current.stop();
    window.speechSynthesis?.cancel();
    const r = new Recognition();
    r.lang = "en-US";
    r.interimResults = false;
    r.continuous = false;
    r.maxAlternatives = 3;
    if (local === "available") r.processLocally = true;
    r.onresult = (e) => {
      const alternatives = [...e.results[0]].map((a) => a.transcript);
      setHeard(alternatives[0] ?? "");
      const { got, say: text } = respond(alternatives, { ...ctx.current, last: last.current });
      if (got.length) setGot(got, true);
      say(text);
    };
    r.onerror = (e) => {
      // Cloud recognition failed: no signal, or a browser without Google's speech service
      // (Brave, Chromium). The offline voice avoids the server either way.
      if (e.error === "network")
        say(
          local === "downloadable" || local === "downloading"
            ? "Voice can't reach its server. Download the offline voice to use it without one."
            : "Voice needs signal on this device.",
        );
      else if (e.error === "no-speech") say("I didn't hear anything.");
      else if (e.error === "not-allowed") say("Allow the microphone to use voice.");
      else if (e.error === "service-not-allowed" || e.error === "language-not-supported") {
        say("The offline voice isn't ready. Download it while you have signal.");
        Recognition.available?.(pack).then(setLocal, () => {});
      } else if (e.error !== "aborted") say("Voice stopped: " + e.error + ".");
    };
    r.onend = () => {
      rec.current = null;
      setListening(false);
    };
    rec.current = r;
    setHeard("");
    setListening(true);
    try {
      r.start();
    } catch {
      rec.current = null;
      setListening(false);
    }
  }

  // Called straight from the tap: a download needs one.
  function install() {
    setInstalling(true);
    Recognition.install(pack)
      .then((ok) => setLocal(ok ? "available" : "unavailable"))
      .catch(() => setLocal("unavailable"))
      .finally(() => setInstalling(false));
  }

  const canDownload = local === "downloadable" || local === "downloading";
  return (
    <div className="pm-voice">
      <div className="pm-voice-row">
        <button
          className={"pm-mic" + (listening ? " on" : "")}
          onClick={listen}
          aria-label={listening ? "Stop listening" : "Speak to your trip"}
        >
          {listening ? <Square size={22} /> : <Mic size={26} />}
        </button>
        <div className="pm-voice-text" aria-live="polite">
          {listening ? (
            <strong>Listening…</strong>
          ) : reply ? (
            <>
              {heard && <small>“{heard}”</small>}
              <span>{reply}</span>
            </>
          ) : (
            <>
              <span>Say “got milk”, “next”, “repeat” or “what’s left”.</span>
              <small>
                {local === "available"
                  ? "Works without signal."
                  : canDownload
                    ? "Needs signal until you download the offline voice."
                    : "Needs signal on this device."}
              </small>
            </>
          )}
        </div>
      </div>
      {canDownload && (
        <button className="pm-save" onClick={install} disabled={installing}>
          <Download size={14} />
          {installing ? "Downloading voice…" : "Download voice for offline use"}
        </button>
      )}
    </div>
  );
}
