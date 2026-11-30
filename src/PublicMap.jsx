import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Plus,
  Search,
  ShoppingBasket,
  Trash2,
  X,
} from "lucide-react";
import Floor from "./Floor";
import { departments, isShoppingStop } from "./layout";
import { photosFor } from "./photos";
import { Glyph, iconOf } from "./icons";
import { plan } from "./route";
import { load, starter } from "./storage";
import { sections, sectionOf, fixturesIn, aislesIn, boxAround, sectionBox } from "./sections";
import { buildIndex, search } from "./items";

// Below this width the map fills the screen and panels float over it.
const narrow = "(max-width: 899px)";
const tripKey = "bos-trip";
const boxOf = (f) => [f.x, f.y, f.w, f.h];
const tint = (category) => departments[category]?.[0] ?? "#e3e6ea";

function readTrip() {
  try {
    const v = JSON.parse(localStorage.getItem(tripKey));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export default function PublicMap() {
  // Visitors see the published starter; in the editor's browser this also previews its local edits.
  const layout = useMemo(() => load() ?? starter(), []);
  const fixtures = layout.fixtures,
    byId = useMemo(() => new Map(fixtures.map((f) => [f.id, f])), [fixtures]),
    aisles = useMemo(() => aislesIn(fixtures), [fixtures]),
    index = useMemo(() => buildIndex(fixtures), [fixtures]);
  // What the panel shows: a section, one aisle, one fixture, search results or the trip.
  const [panel, setPanel] = useState(null),
    [focus, setFocus] = useState({ instant: true }),
    [trip, setTrip] = useState(() => readTrip().filter((id) => byId.has(id))),
    [query, setQuery] = useState("");
  const topRef = useRef(null),
    sheetRef = useRef(null),
    rootRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(tripKey, JSON.stringify(trip));
    } catch {}
  }, [trip]);
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") setPanel(null);
    };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, []);
  // The floating zoom buttons sit just below the top bar on phones.
  useLayoutEffect(() => {
    const top = topRef.current,
      ro = new ResizeObserver(() =>
        rootRef.current.style.setProperty("--top-h", top.offsetHeight + "px"),
      );
    ro.observe(top);
    return () => ro.disconnect();
  }, []);

  // On phones the top bar and the sheet cover the map's edges, so framing works around them.
  const getInsets = () => {
    if (!matchMedia(narrow).matches) return { top: 0, right: 0, bottom: 0, left: 0 };
    return {
      top: topRef.current?.offsetHeight ?? 0,
      right: 0,
      bottom: (sheetRef.current?.offsetHeight ?? 0) + 8,
      left: 0,
    };
  };

  const route = useMemo(
    () => (panel?.type === "trip" && trip.length ? plan(layout, trip) : null),
    [panel, trip, layout],
  );
  const section =
    panel?.type === "section"
      ? sections.find((s) => s.id === panel.id)
      : panel?.type === "aisle"
        ? sections.find((s) => s.aisles)
        : panel?.type === "fixture"
          ? sectionOf(byId.get(panel.id) ?? {})
          : null;
  const dim = useMemo(() => {
    if (panel?.type === "section") {
      const sec = sections.find((s) => s.id === panel.id);
      return new Set(fixturesIn(sec, fixtures).map((f) => f.id));
    }
    if (panel?.type === "aisle")
      return new Set(fixtures.filter((f) => f.aisle === panel.n).map((f) => f.id));
    if (panel?.type === "search") return new Set(panel.hit.ids);
    return null;
  }, [panel, fixtures]);

  function openSection(sec) {
    setPanel({ type: "section", id: sec.id });
    setFocus({ box: sectionBox(sec, layout) });
  }
  function openAisle(n) {
    setPanel({ type: "aisle", n });
    setFocus({ box: boxAround(fixtures.filter((f) => f.aisle === n)) });
  }
  function openHit(hit) {
    setQuery(hit.term);
    setPanel({ type: "search", hit });
    setFocus({ box: boxAround(hit.ids.map((id) => byId.get(id))) });
  }
  // From a list the camera zooms to the fixture; from a tap it only pans if the sheet would hide it.
  // A fixture opened from search results gets a back link to them.
  function openFixture(id, tapped) {
    const f = byId.get(id);
    if (!f) return;
    setPanel((p) => ({ type: "fixture", id, from: p?.type === "search" && !tapped ? p : null }));
    setFocus(
      tapped ? { box: boxOf(f), keepZoom: true, ifHidden: true } : { box: boxOf(f) },
    );
  }
  function openTrip() {
    setPanel({ type: "trip" });
    setFocus({});
  }
  function tap(id) {
    const f = id && byId.get(id);
    if (!f) return setPanel(null);
    if (f.kind === "Shelf run") return;
    openFixture(id, true);
  }
  const toggleTrip = (id) =>
    setTrip((t) => (t.includes(id) ? t.filter((v) => v !== id) : [...t, id]));

  const goBack = (p) => {
    setPanel(p);
    if (p.type === "search") setFocus({ box: boxAround(p.hit.ids.map((id) => byId.get(id))) });
  };
  const props = { layout, byId, aisles, trip, toggleTrip, openSection, openAisle, openFixture, goBack };
  let content = null;
  if (panel?.type === "section")
    content = <SectionView sec={sections.find((s) => s.id === panel.id)} {...props} />;
  else if (panel?.type === "aisle") content = <AisleView n={panel.n} {...props} />;
  else if (panel?.type === "fixture" && byId.has(panel.id))
    content = <FixtureView f={byId.get(panel.id)} from={panel.from} {...props} />;
  else if (panel?.type === "search") content = <SearchView hit={panel.hit} {...props} />;
  else if (panel?.type === "trip")
    content = <TripView route={route} {...props} clear={() => setTrip([])} />;

  return (
    <div className={"pm" + (content ? " has-panel" : "")} ref={rootRef}>
      <div className="pm-top" ref={topRef}>
        <div className="pm-brand">
          <img src="/favicon.svg" alt="" />
          <div>
            <strong>Bo’s No Frills</strong>
            <small>Unofficial store map · Toronto Richmond St W</small>
          </div>
        </div>
        <div className="pm-searchrow">
          <SearchBox query={query} setQuery={setQuery} index={index} pick={openHit} />
          <button
            className={"pm-trip" + (panel?.type === "trip" ? " on" : "")}
            onClick={() => (panel?.type === "trip" ? setPanel(null) : openTrip())}
            aria-label={`My trip, ${trip.length} stops`}
          >
            <ShoppingBasket size={18} />
            <span className="pm-trip-label">My trip</span>
            {trip.length > 0 && <b>{trip.length}</b>}
          </button>
        </div>
        <nav className="pm-chips" aria-label="Store sections">
          {sections.map((sec) => (
            <button
              key={sec.id}
              aria-pressed={section === sec}
              onClick={() => openSection(sec)}
            >
              <span className="pm-dot" style={{ background: tint(sec.category) }}>
                <Glyph name={sec.icon} size={13} />
              </span>
              {sec.name}
            </button>
          ))}
        </nav>
      </div>
      <section
        className="pm-panel"
        ref={sheetRef}
        aria-label="Details"
      >
        {content ? (
          <>
            <button className="pm-close" aria-label="Close" onClick={() => setPanel(null)}>
              <X size={18} />
            </button>
            {content}
          </>
        ) : (
          <Welcome />
        )}
      </section>
      <div className="pm-map">
        <Floor
          layout={layout}
          selected={panel?.type === "fixture" ? panel.id : null}
          select={tap}
          route={route}
          dim={dim}
          focus={focus}
          getInsets={getInsets}
          stretch
        />
      </div>
    </div>
  );
}

// Typing lists matching items under the box; picking one (click, or arrows and Enter)
// highlights where it is on the map.
function SearchBox({ query, setQuery, index, pick }) {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState(0),
    inputRef = useRef(null);
  const hits = useMemo(() => search(index, query), [index, query]);
  const show = open && query.trim() !== "";
  function choose(hit) {
    pick(hit);
    setOpen(false);
    inputRef.current.blur();
  }
  function key(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + hits.length) % Math.max(hits.length, 1));
    } else if (e.key === "Enter" && hits[active]) {
      choose(hits[active]);
    } else if (e.key === "Escape" && show) {
      e.stopPropagation();
      setOpen(false);
    }
  }
  return (
    <div className="pm-search">
      <Search size={17} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        placeholder="Search for an item"
        aria-label="Search for an item"
        role="combobox"
        aria-expanded={show}
        aria-controls="pm-hits"
        aria-activedescendant={show && hits[active] ? "pm-hit-" + active : undefined}
        autoComplete="off"
        enterKeyHint="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={key}
      />
      {show && (
        <div className="pm-hits">
          {hits.length ? (
            <ul id="pm-hits" role="listbox" aria-label="Matching items">
              {hits.map((hit, i) => (
                <li
                  key={hit.key}
                  id={"pm-hit-" + i}
                  role="option"
                  aria-selected={i === active}
                  // Keep focus in the box so the click lands before the list closes.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(hit)}
                >
                  <strong>{hit.term}</strong>
                  {hit.term !== hit.name && <small>{hit.name}</small>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="pm-hits-none" role="status">
              Nothing matches “{query.trim()}”. Try a simpler word, or pick a section below.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// Where an item can be found: "Aisle 5" for an aisle half, otherwise the fixture's name.
const placeOf = (f) => (f.aisle !== undefined ? "Aisle " + f.aisle : f.name);

function SearchView({ hit, byId, openFixture }) {
  const list = hit.ids.map((id) => byId.get(id)).filter(Boolean),
    where = list.length === 1 ? placeOf(list[0]) : `In ${list.length} places`;
  return (
    <>
      <Head
        icon={list[0] && iconOf(list[0])}
        category={list[0]?.category}
        title={hit.term}
        sub={hit.term !== hit.name ? `${hit.name} · ${where}` : where}
      />
      <div className="pm-list">
        {list.map((f) => (
          <Row
            key={f.id}
            icon={iconOf(f)}
            category={f.category}
            title={f.aisle !== undefined ? `Aisle ${f.aisle}: ${f.name}` : f.name}
            sub={f.goods}
            onClick={() => openFixture(f.id)}
          />
        ))}
      </div>
    </>
  );
}

function Welcome() {
  return (
    <div className="pm-welcome">
      <h1>Find your way around the store</h1>
      <p>
        Pick a section above to jump to it, or click anything on the map to see what’s
        there. Add items to <strong>My trip</strong> for a walking route from the entrance
        to checkout.
      </p>
      <ul className="pm-legend" aria-label="Map colours">
        {sections
          .filter((sec) => !["checkout", "deli", "snacks"].includes(sec.id))
          .map((sec) => (
            <li key={sec.id}>
              <i style={{ background: tint(sec.category) }} />
              {sec.aisles ? "Grocery" : sec.name}
            </li>
          ))}
      </ul>
      <p className="pm-fine">
        Scroll to zoom, drag to move around, double-click to zoom in. The layout and step
        counts are approximate.
      </p>
    </div>
  );
}

function Head({ icon, category, title, sub, back }) {
  return (
    <div className="pm-head">
      {back && (
        <button className="pm-back" onClick={back.onClick}>
          <ChevronLeft size={16} />
          {back.label}
        </button>
      )}
      <div className="pm-title">
        <span className="pm-tile-icon" style={{ background: tint(category) }}>
          <Glyph name={icon || "Tag"} size={20} />
        </span>
        <div>
          <h2>{title}</h2>
          {sub && <p>{sub}</p>}
        </div>
      </div>
    </div>
  );
}

function Row({ icon, category, title, sub, onClick, badge }) {
  return (
    <button className="pm-row" onClick={onClick}>
      {badge ?? (
        <span className="pm-dot big" style={{ background: tint(category) }}>
          <Glyph name={icon || "Tag"} size={15} />
        </span>
      )}
      <span className="pm-row-text">
        <strong>{title}</strong>
        {sub && <small>{sub}</small>}
      </span>
      <ChevronRight size={16} className="pm-chev" />
    </button>
  );
}

function SectionView({ sec, layout, aisles, openAisle, openFixture }) {
  const list = sec.aisles ? [] : fixturesIn(sec, layout.fixtures);
  return (
    <>
      <Head icon={sec.icon} category={sec.category} title={sec.name} sub={sec.blurb} />
      <div className="pm-list">
        {sec.aisles
          ? aisles.map(({ n, halves }) => (
              <Row
                key={n}
                badge={<span className="pm-num">{n}</span>}
                title={"Aisle " + n}
                sub={halves.map((f) => f.name).join(" · ")}
                onClick={() => openAisle(n)}
              />
            ))
          : list.map((f) => (
              <Row
                key={f.id}
                icon={iconOf(f)}
                category={f.category}
                title={f.name}
                sub={f.goods}
                onClick={() => openFixture(f.id)}
              />
            ))}
      </div>
    </>
  );
}

function AisleView({ n, aisles, openSection, openFixture }) {
  const aisle = aisles.find((a) => a.n === n);
  if (!aisle) return null;
  const photo = aisle.halves.flatMap(photosFor)[0];
  return (
    <>
      <Head
        icon="ShoppingCart"
        category="Grocery"
        title={"Aisle " + n}
        sub={aisle.halves.length > 1 ? "Different goods on each side" : "Shelves on one side"}
        back={{ label: "Aisles", onClick: () => openSection(sections.find((s) => s.aisles)) }}
      />
      <div className="pm-list">
        {aisle.halves.map((f) => (
          <Row
            key={f.id}
            icon={iconOf(f)}
            category={f.category}
            title={f.name}
            sub={f.goods}
            onClick={() => openFixture(f.id)}
          />
        ))}
      </div>
      {photo?.url && <Photos photos={[photo]} />}
    </>
  );
}

function FixtureView({ f, from, goBack, trip, toggleTrip, openSection, openAisle }) {
  const sec = sectionOf(f),
    stop = isShoppingStop(f),
    on = trip.includes(f.id),
    goods = (f.goods ?? "")
      .split(/,\s*/)
      .map((g) => g.trim())
      .filter(Boolean)
      .map((g) => g[0].toUpperCase() + g.slice(1));
  const back = from
    ? { label: "Results for " + from.hit.term, onClick: () => goBack(from) }
    : f.aisle !== undefined
      ? { label: "Aisle " + f.aisle, onClick: () => openAisle(f.aisle) }
      : sec && { label: sec.name, onClick: () => openSection(sec) };
  return (
    <>
      <Head
        icon={iconOf(f)}
        category={f.category}
        title={f.name}
        sub={f.aisle !== undefined ? "Aisle " + f.aisle : stop ? sec?.name ?? f.category : "Staff only"}
        back={back}
      />
      {goods.length > 0 && (
        <ul className="pm-goods" aria-label="Found here">
          {goods.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      )}
      {stop && (
        <button className={"pm-add" + (on ? " on" : "")} onClick={() => toggleTrip(f.id)}>
          {on ? <Check size={17} /> : <Plus size={17} />}
          {on ? "On your trip" : "Add to my trip"}
        </button>
      )}
      <Photos photos={photosFor(f).filter((p) => p.url)} />
    </>
  );
}

function Photos({ photos }) {
  if (!photos.length) return null;
  return (
    <div className="pm-photos">
      {photos.map(({ photo, url, title }) => (
        <a key={photo} href={url} target="_blank" rel="noreferrer">
          <img src={url} alt={"Store photo: " + title} loading="lazy" />
        </a>
      ))}
    </div>
  );
}

function TripView({ route, trip, byId, toggleTrip, openFixture, clear }) {
  if (!trip.length)
    return (
      <>
        <Head icon="ShoppingCart" category="Checkout" title="My trip" />
        <p className="pm-empty">
          Your trip is empty. Open anything on the map and choose <strong>Add to my trip</strong>.
          We’ll draw the shortest walk from the entrance to checkout.
        </p>
      </>
    );
  // A trip with no route still lists its stops so they can be removed.
  const order = route?.order?.length ? route.order : trip.map((id) => ({ id }));
  return (
    <>
      <Head
        icon="ShoppingCart"
        category="Checkout"
        title="My trip"
        sub={
          route?.error
            ? route.error
            : `About ${Math.round(route?.length ?? 0)} steps · ${order.length} ${order.length === 1 ? "stop" : "stops"}`
        }
      />
      <ol className="pm-stops">
        <li className="pm-endpoint">
          <Footprints size={15} /> Start at the entrance
        </li>
        {order.map((stop, i) => {
          const f = byId.get(stop.id);
          return (
            <li key={stop.id}>
              <span className="pm-num dark">{i + 1}</span>
              <button className="pm-stop-name" onClick={() => openFixture(stop.id)}>
                <strong>{f.name}</strong>
                {f.aisle !== undefined && <small>Aisle {f.aisle}</small>}
              </button>
              <button
                className="pm-icon"
                aria-label={"Remove " + f.name}
                onClick={() => toggleTrip(stop.id)}
              >
                <X size={16} />
              </button>
            </li>
          );
        })}
        <li className="pm-endpoint">
          <Footprints size={15} /> Finish at checkout
        </li>
      </ol>
      <button className="pm-clear" onClick={clear}>
        <Trash2 size={14} />
        Clear trip
      </button>
    </>
  );
}
