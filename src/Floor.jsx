import React, { useRef, useState } from "react";
import {
  categoryIcons,
  departments,
  doors,
  fits,
  iconFor,
  isLane,
  round,
  shortName,
  wall,
  ramp,
  serviceBays,
} from "./layout";
import { photosFor } from "./photos";
// Rough glyph widths in em for the semibold UI font; emoji are wider.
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
  const words = (icon ? icon + " " + name : name).split(" ");
  const option = (lines) => ({
    lines,
    vertical,
    size: Math.min(
      0.95,
      (short - 0.2) / (lines.length * 1.15),
      (long * 0.92) / Math.max(...lines.map(textWidth)),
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
  const icon = iconFor(f),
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
    lines: [icon],
    size: Math.min(0.9, narrow * 0.75, (long * 0.85) / 1.25),
    vertical: false,
  };
}
function Label({ f, halo }) {
  const label = labelFor(f);
  if (!label) return null;
  return (
    <g
      transform={`translate(${(f.w + gutter(f)) / 2} ${f.h / 2}) rotate(${label.vertical ? -90 : 0})`}
      fontSize={label.size}
      fontWeight="650"
      fill="#3d3620"
      textAnchor="middle"
      {...(halo && {
        stroke: "#f9f2d3",
        strokeWidth: 0.28,
        strokeLinejoin: "round",
        paintOrder: "stroke",
      })}
    >
      {label.lines.map((line, i) => (
        <text
          key={i}
          y={(i - (label.lines.length - 1) / 2) * label.size * 1.15}
          dominantBaseline="central"
        >
          {line}
        </text>
      ))}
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
    <g pointerEvents="none" fill="#8b8573" textAnchor="middle">
      {[...aisles].map(([n, { x, top, bottom }]) => (
        <g key={n}>
          <text
            x={x + 0.8}
            y={(top + bottom) / 2}
            dominantBaseline="central"
            fontSize={Math.min(1.3, (bottom - top) * 0.95)}
            fontWeight="700"
          >
            {n}
          </text>
          <path
            d={`M${x + 1.6} ${top + 0.35}V${bottom - 0.35}`}
            stroke="#8b8573"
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
          {iconFor(f) || "▪"}
        </span>
        <div>
          <strong>{f.name}</strong>
          <small>
            {f.aisle === undefined ? f.kind : "Aisle " + f.aisle} · {f.category}
          </small>
        </div>
      </div>
      {f.goods && <p>{f.goods}</p>}
      {photo?.url && <img src={photo.url} alt="" />}
    </div>
  );
}
export default function Floor({
  layout,
  selected,
  select,
  update,
  route,
  planning,
  zoom,
}) {
  const ref = useRef(null),
    drag = useRef(null),
    [hover, setHover] = useState(null);
  const hovered =
    hover &&
    layout.fixtures.find((f) => f.id === hover.id && f.kind !== "Shelf run");
  const s = layout.shape,
    { start, end } = doors(s);
  function locate(e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      ref.current.getScreenCTM().inverse(),
    );
  }
  function startDrag(e, f) {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    select(f.id);
    setHover(null);
    if (planning) return;
    const p = locate(e);
    drag.current = { id: f.id, dx: p.x - f.x, dy: p.y - f.y };
    ref.current.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (!e.isPrimary) return;
    const d = drag.current;
    if (!d) return;
    const f = layout.fixtures.find((f) => f.id === d.id),
      p = locate(e);
    const next = { ...f, x: round(p.x - d.dx), y: round(p.y - d.dy) };
    if (fits(s, next)) update(next);
  }
  const floorBottom = serviceBays(s)?.dairyBack ?? s.height;
  const [vx, vy] = [-3.4, -4.3];
  return (
    <>
      <svg
        className="floor"
        ref={ref}
        style={{ width: zoom + "%", minWidth: zoom + "%" }}
        viewBox={`${vx} ${vy} ${s.width + 6.8} ${floorBottom + 8.2}`}
        onPointerMove={move}
        onPointerUp={() => (drag.current = null)}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        aria-label="Editable U-shaped store floor plan"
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
              stroke="#ece7d3"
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
              stroke="#716546"
              strokeOpacity=".24"
              strokeWidth=".09"
            />
          </pattern>
        </defs>
        <path
          d={wall(s)}
          fill="#fffcef"
          stroke="#4a3a0a"
          strokeWidth=".29"
          strokeLinejoin="round"
        />
        {s.offset !== undefined && <Zones s={s} />}
        <path d={wall(s)} fill="url(#tiles)" />
        {s.offset !== undefined && <Ramp s={s} />}
        {[
          [start, "Entrance"],
          [end, "Checkout"],
        ]
          .filter(([, label]) => label === "Entrance" || s.offset === undefined)
          .map(([[x, y], label]) => (
            <g key={label} transform={`translate(${x} ${y - 0.5})`}>
              <path d="M-1 0H1" stroke="#fffcef" strokeWidth=".55" />
              <path
                d="M-.9 -.05v-.95m1.8.95v-.95"
                stroke="#a87f14"
                strokeWidth=".13"
              />
              <text
                textAnchor="middle"
                y="-1.6"
                fontSize=".88"
                fontWeight="700"
                fill="#57430a"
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
            active = !planning && selected === f.id,
            lane = isLane(f);
          return (
            <g
              key={f.id}
              className="fixture"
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
                  stroke="#9a6a00"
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
              {!lane && <Label f={f} />}
              {active &&
                [
                  [0, 0],
                  [f.w, 0],
                  [0, f.h],
                  [f.w, f.h],
                ].map(([x, y]) => (
                  <rect
                    key={x + "-" + y}
                    x={x - 0.14}
                    y={y - 0.14}
                    width=".28"
                    height=".28"
                    fill="white"
                    stroke="#9a6a00"
                    strokeWidth=".1"
                  />
                ))}
            </g>
          );
        })}
        {/* Lane labels sit above the shelves and columns inside the lanes, haloed so they stay legible. */}
        <g pointerEvents="none">
          {layout.fixtures.filter(isLane).map((f) => (
            <g key={f.id} transform={`translate(${f.x} ${f.y})`}>
              <Label f={f} halo />
            </g>
          ))}
        </g>
        <AisleNumbers fixtures={layout.fixtures} />
        <g fill="#827650" fontSize=".76" textAnchor="middle">
          <path
            d={`M0 ${floorBottom + 1}v.6m0-.3h${s.width}m0-.3v.6`}
            stroke="#a99c70"
            strokeWidth=".07"
          />
          <text x={s.width / 2} y={floorBottom + 2.55}>
            {s.width} steps
          </text>
        </g>
        {route?.path && (
          <g pointerEvents="none">
            <polyline
              points={route.path.map((p) => p.join(",")).join(" ")}
              fill="none"
              stroke="#8a5200"
              strokeWidth=".28"
              strokeDasharray=".48 .18"
            />
            {route.order.map((stop, i) => (
              <g key={stop.id} transform={`translate(${stop.point})`}>
                <circle r=".65" fill="#5c3a00" />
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
    </>
  );
}

function Ramp({ s }) {
  const r = ramp(s),
    y = (r.top + r.bottom) / 2;
  return (
    <g pointerEvents="none">
      <path
        d={`M${r.mouth} ${r.top} V${r.bottom}`}
        stroke="#966a00"
        strokeDasharray=".2 .15"
        strokeWidth=".16"
      />
      <path
        d={`M${r.mouth - 0.7} ${y} h1.8 m-.4 -.35 l.4 .35 -.4 .35`}
        fill="none"
        stroke="#966a00"
        strokeWidth=".12"
      />
      <text x={r.mouth} y="-.7" fontSize=".8" fontWeight="700" fill="#57430a">
        🧾 Checkout ramp
      </text>
    </g>
  );
}
function Zones({ s }) {
  const bridge = s.height - s.bridge,
    inner = s.width - s.right,
    front = s.height - s.leftHeight;
  const bakery = bridge - 1.4,
    meatEnd = inner * 0.7;
  const zones = [
    ["Produce", 0, front, s.left, bakery - front, 2, front + 2],
    [
      "Bakery",
      0,
      bakery,
      s.left,
      s.height - s.bridge * 0.38 - bakery,
      2.1,
      bridge + 2.45,
    ],
    [
      "Meat",
      s.left,
      bridge,
      meatEnd - s.left,
      s.bridge,
      s.left + 1,
      s.height - s.bridge * 0.27,
    ],
    [
      "Dairy",
      meatEnd,
      bridge,
      s.width - meatEnd,
      s.bridge,
      meatEnd + 0.7,
      s.height - s.bridge * 0.27,
    ],
    [
      "Grocery",
      inner - s.offset,
      0,
      s.right + s.offset,
      bridge,
      // Reads upward in the strip between natural foods and the aisle ends.
      inner + 1.1,
      12,
      -90,
    ],
  ];
  return (
    <g clipPath="url(#floor-clip)" pointerEvents="none">
      <rect
        x="0"
        y={s.height - s.bridge * 0.38}
        width={s.left}
        height={s.bridge * 0.38}
        fill={departments.Meat[0]}
        opacity=".32"
      />
      {zones.map(([name, x, y, w, h, tx, ty, turn = 0]) => (
        <g key={name}>
          <rect
            x={x}
            y={y}
            width={Math.max(0, w)}
            height={Math.max(0, h)}
            fill={departments[name][0]}
            opacity=".32"
          />
          <text
            transform={`translate(${tx} ${ty}) rotate(${turn})`}
            fill="#645832"
            fontSize=".8"
            fontWeight="650"
            letterSpacing=".1"
          >
            {categoryIcons[name]} {name.toUpperCase()}
          </text>
        </g>
      ))}
    </g>
  );
}
