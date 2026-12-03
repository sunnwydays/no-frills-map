import React, { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

// Full-screen store photos with next and previous. `photos` are { photo, url, title, caption?,
// items? }: the caption says where the photo belongs ("Stop 2 · Aisle 4"), and items what to
// pick up there, shown in place of the file name. Arrow keys and swipes
// step through them; Escape closes before it can close the panel underneath.
export default function PhotoViewer({ photos, index, setIndex, close }) {
  const n = photos.length,
    p = photos[index],
    go = (step) => setIndex((index + step + n) % n),
    swipe = useRef(null),
    closeRef = useRef(null);
  useEffect(() => closeRef.current?.focus(), []);
  useEffect(() => {
    function key(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else return;
      e.stopImmediatePropagation();
      e.preventDefault();
    }
    addEventListener("keydown", key, true);
    return () => removeEventListener("keydown", key, true);
  });
  // Warm up the neighbours so stepping doesn't wait on the network.
  useEffect(() => {
    for (const step of [1, -1]) new Image().src = photos[(index + step + n) % n].url;
  }, [index, photos, n]);
  if (!p) return null;
  return (
    <div
      className="pm-viewer"
      role="dialog"
      aria-modal="true"
      aria-label="Store photos"
      onPointerDown={(e) => (swipe.current = e.clientX)}
      onPointerUp={(e) => {
        const dx = e.clientX - (swipe.current ?? e.clientX);
        swipe.current = null;
        if (n > 1 && Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="pm-viewer-bar">
        <span>
          {p.caption && <strong>{p.caption}</strong>}
          <small>
            {n > 1 && `${index + 1} of ${n} · `}
            {p.items ?? <span className="pm-viewer-file">{p.title}</span>}
          </small>
        </span>
        <button ref={closeRef} className="pm-viewer-btn" aria-label="Close photos" onClick={close}>
          <X size={20} />
        </button>
      </div>
      <img key={p.url} src={p.url} alt={"Store photo: " + p.title} draggable={false} />
      {n > 1 && (
        <>
          <button className="pm-viewer-btn prev" aria-label="Previous photo" onClick={() => go(-1)}>
            <ChevronLeft size={24} />
          </button>
          <button className="pm-viewer-btn next" aria-label="Next photo" onClick={() => go(1)}>
            <ChevronRight size={24} />
          </button>
        </>
      )}
    </div>
  );
}
