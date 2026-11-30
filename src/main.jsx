import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Map as MapIcon,
  Route,
  Plus,
  SlidersHorizontal,
  MousePointer2,
  Box,
  Trash2,
  X,
  MapPin,
  ScanLine,
  Layers,
  Save,
} from "lucide-react";
import Floor from "./Floor";
import {
  initial,
  departments,
  fits,
  round,
  isShoppingStop,
  serviceBays,
  ramp,
  aisleTag,
} from "./layout";
import { photosFor } from "./photos";
import { Glyph, iconNames, iconOf } from "./icons";
import { plan } from "./route";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./style.css";
const storageKey = "bos-map-v8";
// Earlier layouts are no longer wanted; clear them from browsers that still hold them.
try {
  for (const n of [1, 2, 3, 4, 5, 6, 7])
    localStorage.removeItem("bos-map-v" + n);
} catch {}
// A saved layout remembers the starter it grew from; once the starter changes, the saved copy is dropped.
const seed = [...JSON.stringify(initial)].reduce(
  (h, c) => (h * 31 + c.codePointAt(0)) | 0,
  0,
);
const starter = () => ({ ...initial, seed });
function load(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    if (
      v?.seed === seed &&
      v.shape &&
      Array.isArray(v.fixtures) &&
      v.fixtures.every((f) => departments[f.category] && fits(v.shape, f))
    )
      return v;
  } catch {}
  return null;
}
function NumberField({ label, value, onChange }) {
  const [draft, set] = useState(String(value));
  useEffect(() => set(String(value)), [value]);
  return (
    <label>
      {label}
      <input
        type="number"
        step=".1"
        value={draft}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
        onBlur={() => {
          if (
            !draft.trim() ||
            !Number.isFinite(+draft) ||
            !onChange(round(+draft))
          )
            set(String(value));
        }}
      />
    </label>
  );
}
function App() {
  const [layout, setLayout] = useState(() => load(storageKey) ?? starter()),
    [id, setId] = useState(() => layout.fixtures[0]?.id),
    [tab, setTab] = useState("map");
  const [modal, setModal] = useState(""),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(true),
    [stops, setStops] = useState([]),
    [query, setQuery] = useState("");
  const [kind, setKind] = useState("Basket"),
    [category, setCategory] = useState("Produce"),
    [name, setName] = useState("");
  const planning = tab === "route",
    f = layout.fixtures.find((f) => f.id === id),
    s = layout.shape;
  const route = useMemo(() => {
    // Undo can remove a fixture that is still a stop.
    const ids = stops.filter((id) => layout.fixtures.some((f) => f.id === id));
    return planning && ids.length ? plan(layout, ids) : null;
  }, [layout, stops, planning]);
  // Undo history. Edits sharing a group (one drag, one run of typing in a field) undo as one step.
  const current = useRef(layout),
    history = useRef({ past: [], future: [], group: null });
  function commit(change, group) {
    const prev = current.current,
      next = typeof change === "function" ? change(prev) : change,
      h = history.current;
    if (group == null || group !== h.group) {
      h.past.push(prev);
      if (h.past.length > 200) h.past.shift();
    }
    h.future = [];
    h.group = group;
    current.current = next;
    setLayout(next);
  }
  function travel(from, to) {
    const h = history.current;
    if (!h[from].length) return;
    h[to].push(current.current);
    const next = h[from].pop();
    h.group = null;
    current.current = next;
    setLayout(next);
    setError("");
    setId((id) =>
      next.fixtures.some((f) => f.id === id) ? id : next.fixtures[0]?.id,
    );
  }
  useEffect(() => {
    const keys = (e) => {
      if (!e.ctrlKey || e.altKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k === "u" && !e.shiftKey) travel("past", "future");
      else if (k === "r" || (k === "u" && e.shiftKey)) travel("future", "past");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, []);
  // Hot reload keeps the old layout in state; swap in the new starter instead of saving the stale one.
  useEffect(() => {
    if (layout.seed !== seed) {
      current.current = starter();
      history.current = { past: [], future: [], group: null };
      setLayout(current.current);
    }
  }, [layout.seed]);
  useEffect(() => {
    if (layout.seed !== seed) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(layout));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [layout]);
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") setModal("");
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  function update(next, group) {
    if (!fits(s, next)) {
      setError("Keep the fixture inside the store floor.");
      return false;
    }
    setError("");
    commit(
      (l) => ({
        ...l,
        fixtures: l.fixtures.map((item) => (item.id === next.id ? next : item)),
      }),
      group,
    );
    return true;
  }
  function toggle(id) {
    setStops((a) => (a.includes(id) ? a.filter((v) => v !== id) : [...a, id]));
  }
  function open(m) {
    setError("");
    setModal(m);
    setName("");
  }
  function add(e) {
    e.preventDefault();
    const next = {
      id: crypto.randomUUID(),
      name: name.trim() || kind,
      category,
      kind,
      x: 0,
      y: 0,
      w: kind === "Aisle" || kind === "Shelf run" ? 6 : 2,
      h: 1.5,
      goods: "",
      photo: "",
    };
    for (let y = s.height - s.bridge; y <= s.height; y += 0.5)
      for (let x = 0.5; x < s.width; x += 0.5) {
        Object.assign(next, { x, y });
        if (
          fits(s, next) &&
          !layout.fixtures.some(
            (a) =>
              x < a.x + a.w + 0.3 &&
              x + next.w + 0.3 > a.x &&
              y < a.y + a.h + 0.3 &&
              y + next.h + 0.3 > a.y,
          )
        ) {
          commit({ ...layout, fixtures: [...layout.fixtures, next] });
          setId(next.id);
          setModal("");
          return;
        }
      }
    setError("Make space in the connecting hall before adding a fixture.");
  }
  function reshape(field, value) {
    let next = { ...s, [field]: value },
      fixtures = layout.fixtures;
    if (field === "width" || field === "height") {
      const r = value / s[field],
        horizontal = field === "width";
      for (const k of horizontal
        ? ["left", "right", "offset"]
        : ["leftHeight", "bridge", "offsetDepth", "back"])
        if (s[k] !== undefined) next[k] = round(s[k] * r);
      const scaleY = (y) =>
        s.offset !== undefined && y === ramp(s).face
          ? ramp(next).face
          : round(y * r);
      fixtures = fixtures.map((a) => ({
        ...a,
        ...(horizontal
          ? {
              x: round(a.x * r),
              w: round(round((a.x + a.w) * r) - round(a.x * r)),
            }
          : {
              y: scaleY(a.y),
              h: scaleY(a.y + a.h) - scaleY(a.y),
            }),
      }));
    }
    const bays = serviceBays(next);
    if (
      (bays &&
        (bays.hallLeft < next.left ||
          bays.hallRight > next.width - next.right - next.offset ||
          bays.hallBack < 0)) ||
      value < 1 ||
      value > 150 ||
      next.left + next.right + (next.offset ?? 0) >= next.width ||
      next.offsetDepth >= next.height - next.bridge ||
      next.leftHeight > next.height ||
      next.bridge >= next.leftHeight ||
      !fixtures.every((f) => fits(next, f))
    ) {
      setError(
        "That size would cut off a fixture or close the U. Move nearby fixtures first.",
      );
      return false;
    }
    commit({ ...layout, shape: next, fixtures });
    setError("");
    return true;
  }
  return (
    <>
      <header>
        <div className="brand">
          <img className="logo" src="/favicon.svg" alt="" />
          Bo’s <span className="light">No Frills</span>
        </div>
        <nav>
          {[
            ["map", MapIcon, "Store map"],
            ["route", Route, "Route planner"],
          ].map(([t, I, title]) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => {
                setTab(t);
                setError("");
              }}
            >
              <I size={17} />
              {title}
            </button>
          ))}
        </nav>
        <span className="city">
          <MapPin size={16} />
          Toronto, ON
        </span>
      </header>
      <main>
        <div className="heading">
          <div>
            <h1>{planning ? "Route planner" : "Store map"}</h1>
            <p>
              {planning
                ? "Choose your stops to map a walk from entrance to checkout."
                : "Bo’s No Frills, Toronto · Approximate floor plan"}
            </p>
          </div>
          <div className="actions">
            <small>
              <Save size={15} />
              {saved ? "Saved locally" : "Storage unavailable"}
            </small>
            {!planning && (
              <button className="primary" onClick={() => open("add")}>
                <Plus size={18} />
                Add fixture
              </button>
            )}
          </div>
        </div>
        <div className="workspace">
          <section className="board">
            <div className="cardhead">
              <strong>
                <MapIcon size={18} />
                Floor plan
              </strong>
              <button className="subtle" onClick={() => open("dimensions")}>
                <SlidersHorizontal size={15} />
                Dimensions
              </button>
            </div>
            <div className="paper">
              <div className="paperlabel">
                <i />
                {planning ? "Route view" : "Edit mode"}
              </div>
              <div className="viewport">
                <Floor
                  layout={layout}
                  selected={id}
                  select={
                    planning
                      ? (id) => {
                          if (
                            isShoppingStop(
                              layout.fixtures.find((f) => f.id === id),
                            )
                          )
                            toggle(id);
                        }
                      : (id) => {
                          setId(id);
                          setError("");
                        }
                  }
                  update={update}
                  route={route}
                  planning={planning}
                />
              </div>
            </div>
            <div className="legend">
              {Object.entries(departments).map(([k, [color]]) => (
                <span key={k}>
                  <i style={{ background: color }} />
                  {k}
                </span>
              ))}
            </div>
          </section>
          <aside>
            <div className="cardhead">
              <strong>
                {planning ? (
                  <Route size={18} />
                ) : (
                  <SlidersHorizontal size={18} />
                )}{" "}
                {planning ? "Shopping stops" : "Fixture inspector"}
              </strong>
            </div>
            {planning ? (
              <div className="panel">
                <label>
                  Find a grocery or fixture
                  <input
                    placeholder="Search milk, coffee…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <div className="stoplist">
                  {layout.fixtures
                    .filter(isShoppingStop)
                    .filter((a) =>
                      (a.name + aisleTag(a) + " " + a.goods)
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                    )
                    .map((a) => (
                      <label key={a.id}>
                        <input
                          type="checkbox"
                          checked={stops.includes(a.id)}
                          onChange={() => toggle(a.id)}
                        />
                        <Glyph name={iconOf(a)} size={15} />
                        {a.name + aisleTag(a)}
                      </label>
                    ))}
                </div>
                {route?.error ? (
                  <p role="alert">{route.error}</p>
                ) : route ? (
                  <>
                    <h3>Shopping route</h3>
                    <p>{route.length} steps · nearest stop first</p>
                    <ol>
                      {route.order.map((a) => (
                        <li key={a.id}>
                          {(() => {
                            const v = layout.fixtures.find(
                              (v) => v.id === a.id,
                            );
                            return v && v.name + aisleTag(v);
                          })()}
                        </li>
                      ))}
                    </ol>
                    <small>Finish at checkout</small>
                  </>
                ) : (
                  <p>Select a fixture or search for an item to start.</p>
                )}
              </div>
            ) : f ? (
              <div className="panel" key={f.id}>
                <div className="selected">
                  <span
                    className="box"
                    style={{ background: departments[f.category][0] }}
                  >
                    {iconOf(f) ? <Glyph name={iconOf(f)} /> : <Box />}
                  </span>
                  <div>
                    <small>Selected fixture</small>
                    <h2>{f.name}</h2>
                  </div>
                </div>
                <label>
                  Fixture name
                  <input
                    value={f.name}
                    maxLength="60"
                    onChange={(e) =>
                      update({ ...f, name: e.target.value }, f.id + "name")
                    }
                    onBlur={() => {
                      if (!f.name.trim()) update({ ...f, name: f.kind });
                    }}
                  />
                </label>
                <label>
                  Icon
                  <select
                    value={iconOf(f)}
                    onChange={(e) => update({ ...f, icon: e.target.value })}
                  >
                    <option value="">None</option>
                    {iconNames.map((n) => (
                      <option key={n} value={n}>
                        {n.replace(/(?<=.)(?=[A-Z])/g, " ")}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="pair">
                  <label>
                    Category
                    <select
                      value={f.category}
                      onChange={(e) =>
                        update({ ...f, category: e.target.value })
                      }
                    >
                      {Object.keys(departments).map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Fixture type
                    <select
                      value={f.kind}
                      onChange={(e) => update({ ...f, kind: e.target.value })}
                    >
                      {types.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label>
                  Shopping face
                  <select
                    value={f.face ?? ""}
                    onChange={(e) => update({ ...f, face: e.target.value })}
                  >
                    <option value="">Any exposed side</option>
                    {["north", "east", "south", "west"].map((side, i) => (
                      <option key={side} value={side}>
                        {["Top", "Right", "Bottom", "Left"][i]}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="sectiontitle">
                  <ScanLine size={15} />
                  Position & size <small>steps</small>
                </div>
                <div className="pair">
                  {[
                    ["x", "X position"],
                    ["y", "Y position"],
                    ["w", "Width"],
                    ["h", "Depth"],
                  ].map(([k, l]) => (
                    <NumberField
                      key={k}
                      label={l}
                      value={f[k]}
                      onChange={(n) => update({ ...f, [k]: n })}
                    />
                  ))}
                </div>
                {error && !modal && <p role="alert">{error}</p>}
                <label>
                  Groceries
                  <textarea
                    value={f.goods}
                    placeholder="Add grocery categories"
                    onChange={(e) =>
                      update({ ...f, goods: e.target.value }, f.id + "goods")
                    }
                  />
                </label>
                {photosFor(f).map(({ photo, url, title }) => (
                  <a
                    key={photo}
                    className="reference"
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img src={url} alt={title} />
                    <span>{title}</span>
                  </a>
                ))}
                <button className="remove" onClick={() => open("remove")}>
                  <Trash2 size={14} />
                  Remove fixture
                </button>
              </div>
            ) : (
              <p className="panel">Add a fixture to start editing.</p>
            )}
          </aside>
        </div>
        <footer>
          <span>
            <MousePointer2 size={15} />
            {planning
              ? "Select fixtures to add route stops"
              : "Drag a fixture to move it or its edges to resize. Scroll to zoom, drag the floor to pan. Ctrl+U undo, Ctrl+R redo."}
          </span>
          <span>
            <Layers size={15} />
            {layout.fixtures.length} fixtures
          </span>
        </footer>
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal("");
          }}
        >
          <dialog
            open
            aria-label={
              modal === "dimensions" ? "Store dimensions" : "Edit fixture"
            }
          >
            <div className="cardhead">
              <strong>
                {modal === "add"
                  ? "Add fixture"
                  : modal === "remove"
                    ? "Remove fixture"
                    : "Store dimensions"}
              </strong>
              <button aria-label="Close" onClick={() => setModal("")}>
                <X size={18} />
              </button>
            </div>
            <div className="panel">
              {modal === "dimensions" ? (
                <>
                  <p>
                    Measurements are approximate steps. Changing the overall
                    size scales the fixtures with it.
                  </p>
                  <div className="pair">
                    {[
                      ["width", "Overall width"],
                      ["height", "Overall depth"],
                      ["left", "Produce wing width"],
                      ["leftHeight", "Produce wing depth"],
                      ["right", "Aisle wing width"],
                      ["bridge", "Connecting hall depth"],
                      ...(s.offset === undefined
                        ? []
                        : [
                            ["offset", "Right wall offset"],
                            ["offsetDepth", "Depth to offset"],
                          ]),
                    ].map(([k, l]) => (
                      <NumberField
                        key={k}
                        label={l}
                        value={s[k]}
                        onChange={(n) => reshape(k, n)}
                      />
                    ))}
                  </div>
                  <button className="primary" onClick={() => setModal("")}>
                    Done
                  </button>
                </>
              ) : modal === "add" ? (
                <form onSubmit={add}>
                  <label>
                    Fixture name
                    <input
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={kind}
                    />
                  </label>
                  <div className="pair">
                    <label>
                      Fixture type
                      <select
                        value={kind}
                        onChange={(e) => setKind(e.target.value)}
                      >
                        {types.map((t) => (
                          <option key={t}>{t}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Category
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        {Object.keys(departments).map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <button className="primary">
                    <Plus size={16} />
                    Add to map
                  </button>
                </form>
              ) : (
                <>
                  <p>Remove {f?.name} from the floor plan?</p>
                  <button
                    className="primary"
                    onClick={() => {
                      const fixtures = layout.fixtures.filter(
                        (a) => a.id !== id,
                      );
                      commit({ ...layout, fixtures });
                      setStops(stops.filter((a) => a !== id));
                      setId(fixtures[0]?.id);
                      setModal("");
                    }}
                  >
                    Remove fixture
                  </button>
                </>
              )}
              {error && <p role="alert">{error}</p>}
            </div>
          </dialog>
        </div>
      )}
    </>
  );
}
const types = [
  "Aisle",
  "Shelf run",
  "Basket",
  "Freezer",
  "Shelf",
  "Display",
  "Counter",
  "Wall fridge",
  "Wall freezer",
  "Wall case",
  "Staff access",
  "Column",
];
createRoot(document.getElementById("root")).render(<App />);
