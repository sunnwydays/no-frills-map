import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Plus, Minus, Maximize } from "lucide-react";
import {
  departments,
  doors,
  entrance,
  fits,
  isLane,
  round,
  shortName,
  wall,
  ramp,
  serviceBays,
  innerWall,
} from "./layout";
import { photosFor } from "./photos";
import { endCaps, spotBreaks, spotRect, spotsFor, spotText } from "./spots";
import { Glyph, iconOf } from "./icons";
// Rough glyph widths in em for the semibold UI font; emoji are wider.
// An icon takes this many em before the first line, gap included.
const iconWidth = 1.25;
const textWidth = (text) =>
  [...text].reduce(
    (n, c) =>
      n +
      (/\p{Extended_Pictographic}/u.test(c)
        ? 1.25
        : /\p{M}/u.test(c)
          ? 0
          : 0.55),
    0,
  );
// Picks the largest label that fits, preferring one line; a second line must make the text clearly bigger.
function fitText(name, icon, w, h) {
  const vertical = h > w * 1.2,
    long = vertical ? h : w,
    short = vertical ? w : h;
  const words = name.split(" ");
  const width = (line, i) => textWidth(line) + (icon && i === 0 ? iconWidth : 0);
  const option = (lines) => ({
    lines,
    vertical,
    size: Math.min(
      0.95,
      (short - 0.2) / (lines.length * 1.15),
      (long * 0.92) / Math.max(...lines.map(width)),
    ),
  });
  let best = option([words.join(" ")]);
  const floor = best.size * 1.2;
  for (let cut = 1; cut < words.length; cut++) {
    const two = option([
      words.slice(0, cut).join(" "),
      words.slice(cut).join(" "),
    ]);
    if (two.size > floor && two.size > best.size) best = two;
  }
  return best;
}
// Cramped fixtures fall back to a short name, then to the icon alone; the hover card shows the full name.
function labelFor(f) {
  if (f.kind === "Shelf run") return null;
  const icon = iconOf(f),
    w = f.w - gutter(f);
  let best = fitText(f.name, icon, w, f.h);
  const short = shortName(f);
  if (best.size < 0.55 && short !== f.name) {
    const alt = fitText(short, icon, w, f.h);
    if (alt.size > best.size) best = alt;
  }
  if (best.size >= 0.45) return best;
  if (!icon) return null;
  const vertical = f.h > f.w * 1.2,
    long = vertical ? f.h : f.w,
    narrow = vertical ? f.w : f.h;
  return {
    lines: [],
    iconOnly: true,
    size: Math.min(0.9, narrow * 0.75, (long * 0.85) / 1.25),
    vertical: false,
  };
}
function Label({ f, halo }) {
  const label = labelFor(f);
  if (!label) return null;
  const icon = iconOf(f),
    s = label.size;
  return (
    <g
      transform={`translate(${(f.w + gutter(f)) / 2} ${f.h / 2}) rotate(${label.vertical ? -90 : 0})`}
      fontSize={label.size}
      fontWeight="600"
      fill="#2a2f36"
      color="#2a2f36"
      textAnchor="middle"
      {...(halo && {
        stroke: "#fbfbfc",
        strokeWidth: 0.14,
        strokeLinejoin: "round",
        paintOrder: "stroke",
      })}
    >
      {label.iconOnly && (
        <Glyph name={icon} size={s} x={-s / 2} y={-s / 2} />
      )}
      {label.lines.map((line, i) => {
        const y = (i - (label.lines.length - 1) / 2) * s * 1.15;
        if (i > 0 || !icon)
          return (
            <text key={i} y={y} dominantBaseline="central">
              {line}
            </text>
          );
        // The icon leads the first line; the pair is centred on its estimated width.
        const left = (-(textWidth(line) + iconWidth) * s) / 2;
        return (
          <g key={i}>
            <Glyph name={icon} size={s * 0.95} x={left} y={y - s * 0.48} />
            <text
              x={left + iconWidth * s}
              y={y}
              textAnchor="start"
              dominantBaseline="central"
            >
              {line}
            </text>
          </g>
        );
      })}
    </g>
  );
}
// Numbered aisle lanes keep a left margin for the aisle number.
const gutter = (f) => (f.aisle === undefined ? 0 : 1.7);
// One number per aisle, centred down the left margin of its lanes, split halves together.
function AisleNumbers({ fixtures }) {
  const aisles = new Map();
  for (const f of fixtures.filter((f) => f.aisle !== undefined)) {
    const a = aisles.get(f.aisle);
    aisles.set(
      f.aisle,
      a
        ? {
            x: Math.min(a.x, f.x),
            top: Math.min(a.top, f.y),
            bottom: Math.max(a.bottom, f.y + f.h),
          }
        : { x: f.x, top: f.y, bottom: f.y + f.h },
    );
  }
  return (
    <g pointerEvents="none" fill="#7b838f" textAnchor="middle">
      {[...aisles].map(([n, { x, top, bottom }]) => (
        <g key={n}>
          <text
            x={x + 0.8}
            y={(top + bottom) / 2}
            dominantBaseline="central"
            fontSize={Math.min(1.3, (bottom - top) * 0.95)}
            fontWeight="600"
          >
            {n}
          </text>
          <path
            d={`M${x + 1.6} ${top + 0.35}V${bottom - 0.35}`}
            stroke="#7b838f"
            strokeOpacity=".35"
            strokeWidth=".06"
          />
        </g>
      ))}
    </g>
  );
}
// Places the card beside the pointer, flipping away from the window edges.
function cardPosition(x, y) {
  return {
    ...(x > innerWidth - 320
      ? { right: innerWidth - x + 14 }
      : { left: x + 14 }),
    ...(y > innerHeight * 0.55
      ? { bottom: innerHeight - y + 14 }
      : { top: y + 14 }),
  };
}
function HoverCard({ f, at }) {
  const [photo] = photosFor(f);
  return (
    <div className="hovercard" role="tooltip" style={cardPosition(...at)}>
      <div className="hc-head">
        <span
          className="hc-icon"
          style={{ background: departments[f.category][0] }}
        >
          <Glyph name={iconOf(f) || "Tag"} size={18} />
        </span>
        <div>
          <strong>{f.name}</strong>
          <small>
            {f.aisle === undefined ? f.kind : "Aisle " + f.aisle} · {f.category}
          </small>
        </div>
      </div>
      {f.goods && <p>{f.goods}</p>}
      {spotsFor(f).length > 0 && (
        <ul className="hc-spots">
          {spotsFor(f).map((s) => (
            <li key={s.goods}>
              <strong>{s.goods}</strong>
              {spotText(f, s) && <span>{spotText(f, s)}</span>}
            </li>
          ))}
        </ul>
      )}
      {photo?.url && <img src={photo.url} alt="" />}
    </div>
  );
}
// Resize grips around the selected fixture: which edges each one moves, and its cursor.
const grips = [
  ["l", "ew"],
  ["r", "ew"],
  ["t", "ns"],
  ["b", "ns"],
  ["tl", "nwse"],
  ["br", "nwse"],
  ["tr", "nesw"],
  ["bl", "nesw"],
];
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
let gestures = 0;
const noInsets = { top: 0, right: 0, bottom: 0, left: 0 };
const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
// Direction arrows along a route, as [x, y, degrees]: one about every three steps on straight
// stretches, kept clear of corners, the ends and the numbered stops.
// Where each stop's numbered marker goes: on its stop, unless that would cover an earlier marker,
// then just beside it, so stops close together (two halves of one aisle) both stay readable.
export function markerPoints(order) {
  const placed = [],
    clash = ([x, y]) => placed.some(([px, py]) => Math.hypot(px - x, py - y) < 1.25),
    d = 1.3,
    e = 0.95,
    nudges = [[0, -d], [0, d], [-d, 0], [d, 0], [-e, -e], [e, -e], [-e, e], [e, e]];
  for (const { point } of order) {
    const [x, y] = point;
    placed.push(
      clash(point)
        ? (nudges.map(([dx, dy]) => [x + dx, y + dy]).find((p) => !clash(p)) ?? point)
        : point,
    );
  }
  return placed;
}

function arrowsAlong({ path, order }) {
  const out = [],
    gap = 6,
    clear = [path[0], path.at(-1), ...order.map((s) => s.point)];
  let since = gap / 2;
  for (let i = 1; i < path.length - 1; i++) {
    const [ax, ay] = path[i - 1],
      [x, y] = path[i],
      [bx, by] = path[i + 1];
    since++;
    if (x - ax !== bx - x || y - ay !== by - y) {
      since = Math.min(since, gap - 2);
      continue;
    }
    if (since < gap) continue;
    if (clear.some(([cx, cy]) => Math.abs(cx - x) + Math.abs(cy - y) < 1.2)) continue;
    out.push([x, y, (Math.atan2(by - y, bx - x) * 180) / Math.PI]);
    since = 0;
  }
  return out;
}
// The plan drawing. In the editor (editable) fixtures drag and resize; otherwise a tap selects one.
// `dim` keeps only the given fixture ids at full strength; `spotlight` ([{ id, at, face }]) tints
// those stretches of fixtures (see spots.js). Each new `focus` object moves the camera
// to frame its box, or the whole plan; `getInsets` reports the pixels that panels cover on each side.
export default function Floor({
  layout,
  selected,
  select,
  update,
  route,
  editable = false,
  dim = null,
  spotlight = [],
  focus = null,
  getInsets = () => noInsets,
  stretch = false,
}) {
  const ref = useRef(null),
    drag = useRef(null),
    tapOn = useRef(null),
    lastTap = useRef(null),
    anim = useRef(0),
    [hover, setHover] = useState(null),
    [panning, setPanning] = useState(false),
    [view, setView] = useState({ z: 1, cx: null, cy: null }),
    [size, setSize] = useState(null);
  const caps = useMemo(() => (editable ? [] : endCaps(layout.fixtures)), [editable, layout.fixtures]);
  const hovered =
    hover &&
    layout.fixtures.find((f) => f.id === hover.id && f.kind !== "Shelf run");
  const s = layout.shape,
    { start, end } = doors(s);
  const floorBottom = serviceBays(s)?.dairyBack ?? s.height;
  // The whole plan is the base view; zoom shrinks the visible window around a centre point.
  const [bx, by, bw, bh] = [-3.4, -4.3, s.width + 6.8, floorBottom + 8.2];
  // At zoom 1 the plan just fits the element; u is plan units per screen pixel.
  const W = size?.[0] || bw,
    H = size?.[1] || bh,
    fit = Math.max(bw / W, bh / H),
    u = fit / view.z,
    vw = W * u,
    vh = H * u,
    cx = view.cx ?? bx + bw / 2,
    cy = view.cy ?? by + bh / 2;
  useLayoutEffect(() => {
    const svg = ref.current,
      measure = () => {
        const r = svg.getBoundingClientRect();
        if (r.width && r.height) setSize([r.width, r.height]);
      },
      ro = new ResizeObserver(measure);
    ro.observe(svg);
    measure();
    return () => ro.disconnect();
  }, []);
  // The centre stays over the plan, with slack so a panel over one edge never hides part of it for good.
  function within(v) {
    const i = getInsets(),
      slack = (Math.max(i.top, i.right, i.bottom, i.left) * fit) / v.z;
    return {
      z: v.z,
      cx: clamp(v.cx, bx - slack, bx + bw + slack),
      cy: clamp(v.cy, by - slack, by + bh + slack),
    };
  }
  const live = useRef(null);
  live.current = { z: view.z, cx, cy };
  const stop = () => cancelAnimationFrame(anim.current);
  useEffect(() => stop, []);
  function flyTo(to) {
    stop();
    if (reducedMotion()) return setView(to);
    const from = live.current,
      t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 450),
        e = 1 - (1 - p) ** 3;
      setView({
        z: from.z * (to.z / from.z) ** e,
        cx: from.cx + (to.cx - from.cx) * e,
        cy: from.cy + (to.cy - from.cy) * e,
      });
      if (p < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  }
  // The view that frames a box (the whole plan by default) in the part of the map no panel covers.
  function frame({ box, keepZoom } = {}) {
    const i = getInsets(),
      [x, y, w, h] = box ?? [bx, by, bw, bh],
      pad = box ? 3 : 0,
      z = keepZoom
        ? view.z
        : clamp(
            fit /
              Math.max(
                (w + 2 * pad) / Math.max(80, W - i.left - i.right),
                (h + 2 * pad) / Math.max(80, H - i.top - i.bottom),
              ),
            0.5,
            // A section never zooms past about 34 pixels per step, so its surroundings stay in view.
            box ? Math.max(1, 34 * fit) : 8,
          ),
      k = fit / z;
    return within({
      z,
      cx: x + w / 2 - ((i.left - i.right) / 2) * k,
      cy: y + h / 2 - ((i.top - i.bottom) / 2) * k,
    });
  }
  // Whether a box's centre already shows clear of the panels.
  function inSight([x, y, w, h]) {
    const i = getInsets(),
      px = (x + w / 2 - (cx - vw / 2)) / u,
      py = (y + h / 2 - (cy - vh / 2)) / u;
    return (
      px > i.left + 24 &&
      px < W - i.right - 24 &&
      py > i.top + 24 &&
      py < H - i.bottom - 24
    );
  }
  useEffect(() => {
    if (!focus || !size) return;
    if (focus.ifHidden && inSight(focus.box)) return;
    const to = frame(focus);
    if (focus.instant) {
      stop();
      setView(to);
    } else flyTo(to);
  }, [focus, !!size]);
  function locate(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      ref.current.getScreenCTM().inverse(),
    );
  }
  function startDrag(e, f) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    setHover(null);
    // Outside the editor the press may still become a pan; a tap selects on release.
    if (!editable) {
      tapOn.current = f.id;
      return;
    }
    select(f.id);
    const p = locate(e);
    drag.current = {
      id: f.id,
      dx: p.x - f.x,
      dy: p.y - f.y,
      group: "drag" + gestures++,
    };
    ref.current.setPointerCapture(e.pointerId);
  }
  function startResize(e, f, edges) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    setHover(null);
    drag.current = { id: f.id, edges, from: f, group: "drag" + gestures++ };
    ref.current.setPointerCapture(e.pointerId);
  }
  // Runs after a fixture's handler, so dragging a fixture in the editor never pans.
  function startPan(e) {
    const tap = tapOn.current;
    tapOn.current = null;
    if (!e.isPrimary || e.button !== 0 || drag.current) return;
    stop();
    drag.current = { pan: true, at: [e.clientX, e.clientY], cx, cy, tap };
    ref.current.setPointerCapture(e.pointerId);
  }
  // Every finger on the plan, so a second one can turn the gesture into a pinch.
  const fingers = useRef(new Map());
  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return {
      dist: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
      mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    };
  };
  function touchDown(e) {
    if (e.pointerType !== "touch") return;
    fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.current.size !== 2) return;
    // The pinch takes over from any drag the first finger began; the point between the fingers stays under them.
    stop();
    const r = ref.current.getBoundingClientRect(),
      { dist, mid } = spread(),
      k = vw / r.width;
    drag.current = {
      pinch: true,
      dist,
      z: view.z,
      at: [
        cx - vw / 2 + (mid[0] - r.left) * k,
        cy - vh / 2 + (mid[1] - r.top) * k,
      ],
    };
    setHover(null);
    setPanning(false);
    ref.current.setPointerCapture(e.pointerId);
  }
  function stopDrag(e) {
    fingers.current.delete(e.pointerId);
    const d = drag.current;
    drag.current = null;
    setPanning(false);
    if (e.type !== "pointerup" || !d?.pan || d.moved) return;
    if (!editable) {
      // The browser's click follows the tap; swallow it so it can't land on a panel the tap just opened.
      const swallow = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      };
      addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => removeEventListener("click", swallow, true), 400);
      select(d.tap);
    }
    // A quick second tap in the same spot zooms in there.
    const now = performance.now(),
      t = lastTap.current;
    if (
      t &&
      now - t.time < 320 &&
      Math.hypot(e.clientX - t.x, e.clientY - t.y) < 30
    ) {
      const p = locate(e);
      zoomTo(view.z * 2, [p.x, p.y], true);
      lastTap.current = null;
    } else lastTap.current = { time: now, x: e.clientX, y: e.clientY };
  }
  function move(e) {
    if (fingers.current.has(e.pointerId))
      fingers.current.set(e.pointerId, [e.clientX, e.clientY]);
    const d = drag.current;
    if (d?.pinch) {
      if (fingers.current.size < 2) return;
      const r = ref.current.getBoundingClientRect(),
        { dist, mid } = spread(),
        z = clamp((d.z * dist) / d.dist, 0.5, 8),
        k = fit / z;
      setView(
        within({
          z,
          cx: d.at[0] - (mid[0] - r.left) * k + (W * k) / 2,
          cy: d.at[1] - (mid[1] - r.top) * k + (H * k) / 2,
        }),
      );
      return;
    }
    if (!e.isPrimary || !d) return;
    if (d.pan) {
      // A small wobble still counts as a tap.
      if (!d.moved && Math.hypot(e.clientX - d.at[0], e.clientY - d.at[1]) < 6)
        return;
      d.moved = true;
      setPanning(true);
      const k = vw / ref.current.getBoundingClientRect().width;
      setView((v) =>
        within({
          z: v.z,
          cx: d.cx - (e.clientX - d.at[0]) * k,
          cy: d.cy - (e.clientY - d.at[1]) * k,
        }),
      );
      return;
    }
    const f = layout.fixtures.find((f) => f.id === d.id),
      p = locate(e);
    if (!f) return;
    let next;
    if (d.edges) {
      const o = d.from;
      let [l, t, r, b] = [o.x, o.y, o.x + o.w, o.y + o.h];
      if (d.edges.includes("l")) l = Math.min(round(p.x), round(r - 0.5));
      if (d.edges.includes("r")) r = Math.max(round(p.x), round(l + 0.5));
      if (d.edges.includes("t")) t = Math.min(round(p.y), round(b - 0.5));
      if (d.edges.includes("b")) b = Math.max(round(p.y), round(t + 0.5));
      next = { ...f, x: l, y: t, w: round(r - l), h: round(b - t) };
    } else next = { ...f, x: round(p.x - d.dx), y: round(p.y - d.dy) };
    if (["x", "y", "w", "h"].some((k) => next[k] !== f[k]) && fits(s, next))
      update(next, d.group);
  }
  const picked = editable && layout.fixtures.find((f) => f.id === selected);
  const ringed = !editable && layout.fixtures.find((f) => f.id === selected);
  function zoomTo(z, [px, py] = [cx, cy], smooth) {
    z = clamp(z, 0.5, 8);
    const k = view.z / z,
      next = within({ z, cx: px - (px - cx) * k, cy: py - (py - cy) * k });
    if (smooth) flyTo(next);
    else {
      stop();
      setView(next);
    }
  }
  // React's wheel listener is passive, so it cannot stop the page scrolling.
  const wheel = useRef(null);
  wheel.current = (e) => {
    e.preventDefault();
    const p = locate(e);
    zoomTo(view.z * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0015)), [
      p.x,
      p.y,
    ]);
  };
  useEffect(() => {
    const svg = ref.current,
      on = (e) => wheel.current(e);
    svg.addEventListener("wheel", on, { passive: false });
    return () => svg.removeEventListener("wheel", on);
  }, []);
  return (
    <>
      <svg
        className={
          "floor" + (editable ? "" : " browse") + (panning ? " panning" : "")
        }
        ref={ref}
        style={stretch ? undefined : { aspectRatio: `${bw} / ${bh}` }}
        viewBox={`${cx - vw / 2} ${cy - vh / 2} ${vw} ${vh}`}
        onPointerDownCapture={touchDown}
        onPointerDown={startPan}
        onPointerMove={move}
        onPointerUp={stopDrag}
        onLostPointerCapture={stopDrag}
        onPointerCancel={stopDrag}
        aria-label={
          editable ? "Editable U-shaped store floor plan" : "Store floor plan"
        }
      >
        <defs>
          <clipPath id="floor-clip">
            <path d={wall(s)} />
          </clipPath>
          <pattern
            id="tiles"
            width="1"
            height="1"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M1 0H0V1"
              fill="none"
              stroke="#eef0f2"
              strokeWidth=".055"
            />
          </pattern>
          <pattern
            id="shelf"
            width="1.25"
            height="1.25"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0V1.25"
              stroke="#4b5563"
              strokeOpacity=".24"
              strokeWidth=".09"
            />
          </pattern>
        </defs>
        <path
          d={wall(s)}
          fill="#ffffff"
          stroke="#3b424b"
          strokeWidth=".29"
          strokeLinejoin="round"
        />
        {s.offset !== undefined && <Zones s={s} />}
        <path d={wall(s)} fill="url(#tiles)" />
        {s.offset !== undefined && <Ramp s={s} />}
        {entrance(s) && <EntryRamp s={s} />}
        {[
          [start, "Entrance"],
          [end, "Checkout"],
        ]
          .filter(([, label]) => (label === "Entrance" ? !entrance(s) : s.offset === undefined))
          .map(([[x, y], label]) => (
            <g key={label} transform={`translate(${x} ${y - 0.5})`}>
              <path d="M-1 0H1" stroke="#ffffff" strokeWidth=".55" />
              <path
                d="M-.9 -.05v-.95m1.8.95v-.95"
                stroke="#6b7380"
                strokeWidth=".13"
              />
              <text
                textAnchor="middle"
                y="-1.6"
                fontSize=".88"
                fontWeight="600"
                fill="#3b424b"
              >
                {label.toUpperCase()}
              </text>
            </g>
          ))}
        {[
          ...layout.fixtures.filter(isLane),
          ...layout.fixtures.filter((f) => !isLane(f)),
        ].map((f) => {
          const [fill, stroke] = departments[f.category],
            active = editable && selected === f.id,
            lane = isLane(f),
            faded = dim && !dim.has(f.id);
          return (
            <g
              key={f.id}
              className={"fixture" + (faded ? " faded" : "")}
              tabIndex="0"
              role="button"
              aria-label={f.name}
              onKeyDown={(e) => {
                if (["Enter", " "].includes(e.key)) {
                  e.preventDefault();
                  select(f.id);
                }
              }}
              onPointerDown={(e) => startDrag(e, f)}
              onPointerMove={(e) => {
                if (e.pointerType === "mouse" && !drag.current)
                  setHover({ id: f.id, at: [e.clientX, e.clientY] });
              }}
              onPointerLeave={() => setHover(null)}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                const r = e.currentTarget.getBoundingClientRect();
                setHover({ id: f.id, at: [r.right, r.top] });
              }}
              onBlur={() => setHover(null)}
              transform={`translate(${f.x} ${f.y})`}
            >
              {active && (
                <rect
                  x="-.26"
                  y="-.26"
                  width={f.w + 0.52}
                  height={f.h + 0.52}
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth=".12"
                  strokeDasharray=".3 .18"
                />
              )}
              {lane ? (
                <rect
                  className="surface lane"
                  width={f.w}
                  height={f.h}
                  fill={fill}
                  fillOpacity=".38"
                  stroke={stroke}
                  strokeOpacity=".55"
                  strokeWidth=".07"
                  strokeDasharray=".35 .2"
                />
              ) : (
                <>
                  <rect
                    className="surface"
                    width={f.w}
                    height={f.h}
                    rx=".17"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth=".1"
                  />
                  <rect width={f.w} height={f.h} rx=".17" fill="url(#shelf)" />
                </>
              )}
              {/* Dividers between a fixture's spots, and the inner edge of each end cap on a
                  shelf run, darker than the bay ticks. */}
              {!editable &&
                [
                  ...spotBreaks(f),
                  ...caps
                    .filter((c) => c.id === f.id)
                    .map((c) => ({ at: c.at[0] <= 0.01 ? c.at[1] : c.at[0] })),
                ].map((b) => {
                  const r = spotRect(f, { at: [b.at, b.at], face: b.face });
                  return (
                    <line
                      key={b.at + (b.face ?? "")}
                      x1={r.x}
                      y1={r.y}
                      x2={r.x + r.w}
                      y2={r.y + r.h}
                      stroke={stroke}
                      strokeOpacity=".75"
                      strokeWidth=".11"
                      pointerEvents="none"
                    />
                  );
                })}
              {!lane && <Label f={f} />}
            </g>
          );
        })}
        <g pointerEvents="none">
          {spotlight.map((spot, i) => {
            const f = layout.fixtures.find((g) => g.id === spot.id);
            if (!f) return null;
            const r = spotRect(f, spot);
            return (
              <rect
                key={i}
                className="spotlight"
                x={f.x + r.x}
                y={f.y + r.y}
                width={r.w}
                height={r.h}
                rx=".12"
                fill="#f59e0b"
                fillOpacity=".38"
                stroke="#b45309"
                strokeWidth=".12"
              />
            );
          })}
        </g>
        {/* Lane labels sit above the shelves and columns inside the lanes, haloed so they stay legible. */}
        <g pointerEvents="none">
          {layout.fixtures.filter(isLane).map((f) => (
            <g
              key={f.id}
              className={dim && !dim.has(f.id) ? "faded" : ""}
              transform={`translate(${f.x} ${f.y})`}
            >
              <Label f={f} halo />
            </g>
          ))}
        </g>
        <AisleNumbers fixtures={layout.fixtures} />
        {ringed && (
          <rect
            className="ring"
            pointerEvents="none"
            x={ringed.x - 0.3}
            y={ringed.y - 0.3}
            width={ringed.w + 0.6}
            height={ringed.h + 0.6}
            rx=".4"
            fill="none"
            stroke="#1f2328"
            strokeWidth=".2"
          />
        )}
        {/* Grips sit above every fixture so neighbours never cover them. */}
        {picked && (
          <g transform={`translate(${picked.x} ${picked.y})`}>
            {[
              [0, 0],
              [picked.w, 0],
              [0, picked.h],
              [picked.w, picked.h],
            ].map(([x, y]) => (
              <rect
                key={x + "-" + y}
                x={x - 0.14}
                y={y - 0.14}
                width=".28"
                height=".28"
                fill="white"
                stroke="#2563eb"
                strokeWidth=".1"
              />
            ))}
            {grips.map(([edges, cursor]) => {
              // Invisible hit areas straddling each edge, with squares at the corners.
              const g = 0.45,
                x = edges.includes("l")
                  ? -g / 2
                  : edges.includes("r")
                    ? picked.w - g / 2
                    : g / 2,
                y = edges.includes("t")
                  ? -g / 2
                  : edges.includes("b")
                    ? picked.h - g / 2
                    : g / 2;
              return (
                <rect
                  key={edges}
                  x={x}
                  y={y}
                  width={edges === "t" || edges === "b" ? picked.w - g : g}
                  height={edges === "l" || edges === "r" ? picked.h - g : g}
                  fill="transparent"
                  style={{ cursor: cursor + "-resize" }}
                  onPointerDown={(e) => startResize(e, picked, edges)}
                />
              );
            })}
          </g>
        )}
        <g fill="#7b838f" fontSize=".76" textAnchor="middle">
          <path
            d={`M0 ${floorBottom + 1}v.6m0-.3h${s.width}m0-.3v.6`}
            stroke="#b4bac3"
            strokeWidth=".07"
          />
          <text x={s.width / 2} y={floorBottom + 2.55}>
            {s.width} steps
          </text>
        </g>
        <Compass />
        {route?.path && (
          <g pointerEvents="none">
            <polyline
              points={route.path.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="#1f2328"
              strokeWidth=".28"
              strokeDasharray=".48 .18"
            />
            {arrowsAlong(route).map(([x, y, angle], i) => (
              <path
                key={i}
                d="M-.3-.32L.22 0L-.3.32Z"
                transform={`translate(${x},${y}) rotate(${angle})`}
                fill="#1f2328"
                stroke="white"
                strokeWidth=".1"
                strokeLinejoin="round"
              />
            ))}
            {markerPoints(route.order).map((point, i) => (
              <g key={route.order[i].id + "-" + i} transform={`translate(${point})`}>
                <circle r=".65" fill="#1f2328" />
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="white"
                  fontSize=".8"
                >
                  {i + 1}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
      {hovered && <HoverCard f={hovered} at={hover.at} />}
      <div className="zoom">
        <button
          aria-label="Zoom out"
          disabled={view.z <= 0.5}
          onClick={() => zoomTo(view.z / 1.5, undefined, true)}
        >
          <Minus />
        </button>
        <span>{Math.round(view.z * 100)}%</span>
        <button
          aria-label="Zoom in"
          disabled={view.z >= 8}
          onClick={() => zoomTo(view.z * 1.5, undefined, true)}
        >
          <Plus />
        </button>
        <button
          aria-label="Fit floor plan"
          onClick={() => flyTo(frame())}
        >
          <Maximize />
        </button>
      </div>
    </>
  );
}

// The plan's top is the store's real north, so map directions (north side, east end) match the
// street. Drawn in the empty corner above the produce wing.
function Compass() {
  return (
    <g transform="translate(1.9 3)" pointerEvents="none" role="img" aria-label="North is up">
      <circle r="1.45" fill="white" stroke="#c3c8cf" strokeWidth=".07" />
      <path d="M0-1.1L.36 0H-.36Z" fill="#1f2328" />
      <path d="M0 1.1L.36 0H-.36Z" fill="#c3c8cf" />
      <text y="-1.75" textAnchor="middle" fontSize=".8" fontWeight="600" fill="#3b424b">
        N
      </text>
    </g>
  );
}
// The entrance ramp's open end on the right, with an arrow pointing shoppers in.
function EntryRamp({ s }) {
  const e = entrance(s),
    y = (e.top + e.low) / 2;
  return (
    <g pointerEvents="none">
      <path d={`M${e.end} ${e.top + 0.15} V${e.low - 0.15}`} stroke="#ffffff" strokeWidth=".55" />
      <path
        d={`M${e.end + 0.9} ${y} h-1.8 m.4 -.35 l-.4 .35 .4 .35`}
        fill="none"
        stroke="#6b7380"
        strokeWidth=".12"
      />
      <text
        x={(e.left + e.end) / 2}
        y={e.top - 0.6}
        textAnchor="middle"
        fontSize=".88"
        fontWeight="600"
        fill="#3b424b"
      >
        ENTRANCE
      </text>
    </g>
  );
}
function Ramp({ s }) {
  const r = ramp(s),
    y = (r.top + r.bottom) / 2;
  return (
    <g pointerEvents="none">
      <path
        d={`M${r.mouth} ${r.top} V${r.bottom}`}
        stroke="#6b7380"
        strokeDasharray=".2 .15"
        strokeWidth=".16"
      />
      <path
        d={`M${r.mouth - 0.7} ${y} h1.8 m-.4 -.35 l.4 .35 -.4 .35`}
        fill="none"
        stroke="#6b7380"
        strokeWidth=".12"
      />
      <text x={r.mouth} y={r.top - 1.7}fontSize=".8" fontWeight="600" fill="#3b424b">
        Checkout ramp
      </text>
    </g>
  );
}
const box = (x, y, w, h) =>
  `M${x} ${y} h${Math.max(0, w)} v${Math.max(0, h)} h${-Math.max(0, w)} Z`;
function Zones({ s }) {
  const w = s.walls ?? {},
    west = w.west ?? 0,
    south = w.south ?? 0,
    bridge = s.height - s.bridge,
    inner = s.width - west - s.right,
    front = s.height - s.leftHeight;
  // Bakery steps around the produce stands: it takes the inner wall from the
  // rotisserie down, then the floor around the baked goods display.
  const bakeryTop = bridge - 5.6,
    bakeryStep = s.left - (w.wing ?? 0) - 3,
    bakeryMid = bridge + 2.5,
    bakeryLeft = west + 2.8,
    bakeryEnd = s.height - south - (s.bridge - south) * 0.38,
    // Meat gives way to dairy at the staff door between their wall cases.
    meatEnd = west + inner * 0.6833;
  const zones = [
    [
      "Produce",
      `M0 ${front} H${s.left} V${bakeryTop} H${bakeryStep} V${bakeryMid} H${bakeryLeft} V${bakeryEnd} H0 Z`,
    ],
    [
      "Bakery",
      `M${s.left} ${bakeryTop} H${bakeryStep} V${bakeryMid} H${bakeryLeft} V${bakeryEnd} H${s.left} Z`,
    ],
    ["Meat", box(s.left, bridge, meatEnd - s.left, s.bridge)],
    ["Dairy", box(meatEnd, bridge, s.width - meatEnd, s.bridge)],
    ["Grocery", box(innerWall(s) - s.offset, 0, s.width - innerWall(s) + s.offset, bridge)],
  ];
  return (
    <g clipPath="url(#floor-clip)" pointerEvents="none">
      <rect
        x="0"
        y={bakeryEnd}
        width={s.left}
        height={s.height - bakeryEnd}
        fill={departments.Meat[0]}
        opacity=".32"
      />
      {zones.map(([name, d]) => (
        <path key={name} d={d} fill={departments[name][0]} opacity=".32" />
      ))}
    </g>
  );
}
