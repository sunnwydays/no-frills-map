import React, { useRef } from "react";
import {
  categoryIcons,
  departments,
  doors,
  fits,
  iconFor,
  isLane,
  round,
  wall,
  ramp,
  serviceBays,
} from "./layout";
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
// Tiny fixtures show only their icon, with the full name in the hover title.
function fitLabel(name, icon, w, h) {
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
  if (best.size >= 0.45) return best;
  if (!icon) return null;
  return {
    lines: [icon],
    size: Math.min(0.9, short * 0.75, (long * 0.85) / 1.25),
    vertical: false,
  };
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
    drag = useRef(null);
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
        <pattern id="tiles" width="1" height="1" patternUnits="userSpaceOnUse">
          <path d="M1 0H0V1" fill="none" stroke="#e6e7df" strokeWidth=".055" />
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
        fill="#fafaf2"
        stroke="#213f34"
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
            <path d="M-1 0H1" stroke="#fafaf2" strokeWidth=".55" />
            <path
              d="M-.9 -.05v-.95m1.8.95v-.95"
              stroke="#54826f"
              strokeWidth=".13"
            />
            <text
              textAnchor="middle"
              y="-1.6"
              fontSize=".88"
              fontWeight="700"
              fill="#284d40"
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
        const label =
          f.kind === "Shelf run"
            ? null
            : fitLabel(f.name, iconFor(f), f.w, f.h);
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
            transform={`translate(${f.x} ${f.y})`}
          >
            <title>{f.name}</title>
            {active && (
              <rect
                x="-.26"
                y="-.26"
                width={f.w + 0.52}
                height={f.h + 0.52}
                fill="none"
                stroke="#207153"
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
            {label && (
              <g
                transform={`translate(${f.w / 2} ${f.h / 2}) rotate(${label.vertical ? -90 : 0})`}
                fontSize={label.size}
                fontWeight="650"
                fill="#323e32"
                textAnchor="middle"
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
            )}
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
                  stroke="#207153"
                  strokeWidth=".1"
                />
              ))}
          </g>
        );
      })}
      <g fill="#6b796e" fontSize=".76" textAnchor="middle">
        <path
          d={`M0 ${floorBottom + 1}v.6m0-.3h${s.width}m0-.3v.6`}
          stroke="#8c9b8e"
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
            stroke="#126847"
            strokeWidth=".28"
            strokeDasharray=".48 .18"
          />
          {route.order.map((stop, i) => (
            <g key={stop.id} transform={`translate(${stop.point})`}>
              <circle r=".65" fill="#124d38" />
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
  );
}

function Ramp({ s }) {
  const r = ramp(s),
    y = (r.top + r.bottom) / 2;
  return (
    <g pointerEvents="none">
      <path
        d={`M${r.mouth} ${r.top} V${r.bottom}`}
        stroke="#17715c"
        strokeDasharray=".2 .15"
        strokeWidth=".16"
      />
      <path
        d={`M${r.mouth - 0.7} ${y} h1.8 m-.4 -.35 l.4 .35 -.4 .35`}
        fill="none"
        stroke="#17715c"
        strokeWidth=".12"
      />
      <text x={r.mouth} y="-.7" fontSize=".8" fontWeight="700" fill="#284d40">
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
      inner + 1,
      3.6,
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
      {zones.map(([name, x, y, w, h, tx, ty]) => (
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
            x={tx}
            y={ty}
            fill="#52614d"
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
