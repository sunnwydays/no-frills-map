import React, { useRef } from "react";
import { departments, doors, fits, round, wall } from "./layout";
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
    select(f.id);
    if (planning) return;
    const p = locate(e);
    drag.current = { id: f.id, dx: p.x - f.x, dy: p.y - f.y };
    ref.current.setPointerCapture(e.pointerId);
  }
  function move(e) {
    const d = drag.current;
    if (!d) return;
    const f = layout.fixtures.find((f) => f.id === d.id),
      p = locate(e);
    const next = { ...f, x: round(p.x - d.dx), y: round(p.y - d.dy) };
    if (fits(s, next)) update(next);
  }
  const [vx, vy] = [-3.4, -4.3];
  return (
    <svg
      className="floor"
      ref={ref}
      style={{ width: zoom + "%", minWidth: zoom + "%" }}
      viewBox={`${vx} ${vy} ${s.width + 6.8} ${s.height + 8.2}`}
      onPointerMove={move}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      aria-label="Editable U-shaped store floor plan"
    >
      <defs>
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
      <path d={wall(s)} fill="url(#tiles)" />
      {[
        [start, "Entrance"],
        [end, "Checkout"],
      ].map(([[x, y], label]) => (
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
      {layout.fixtures.map((f) => {
        const [fill, stroke] = departments[f.category],
          active = !planning && selected === f.id,
          vertical = f.h > f.w * 1.45;
        const short = Math.min(f.w, f.h),
          long = vertical ? f.h : f.w;
        const size = Math.min(
          0.88,
          short * 0.56,
          (long * 1.65) / (f.name.length || 1),
        );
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
            <rect
              width={f.w}
              height={f.h}
              rx=".17"
              fill={fill}
              stroke={stroke}
              strokeWidth=".1"
            />
            <rect width={f.w} height={f.h} rx=".17" fill="url(#shelf)" />
            <g
              transform={`translate(${f.w / 2} ${f.h / 2}) rotate(${vertical ? -90 : 0})`}
            >
              <rect
                x={-Math.min(long * 0.95, f.name.length * size * 0.34)}
                y={-size * 0.62}
                width={Math.min(long * 1.9, f.name.length * size * 0.68)}
                height={size * 1.24}
                fill={fill}
              />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={size}
                fontWeight="650"
                fill="#323e32"
              >
                {f.name}
              </text>
            </g>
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
          d={`M0 ${s.height + 1}v.6m0-.3h${s.width}m0-.3v.6`}
          stroke="#8c9b8e"
          strokeWidth=".07"
        />
        <text x={s.width / 2} y={s.height + 2.55}>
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
