import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Images,
  Plus,
  Search,
  ShoppingBasket,
  Trash2,
  Bookmark,
  Copy,
  X,
} from "lucide-react";
import { track } from "@vercel/analytics";
import Floor from "./Floor";
import { departments, isShoppingStop } from "./layout";
import { photosFor, tripPhotos } from "./photos";
import PhotoViewer from "./PhotoViewer";
import VoiceButton from "./VoiceButton";
import { Glyph, iconOf } from "./icons";
import { plan } from "./route";
import { load, starter } from "./storage";
import { sections, sectionOf, fixturesIn, aislesIn, boxAround, sectionBox } from "./sections";
import { buildIndex, search, bestMatch, regularSpots, splitList } from "./items";
import { spotsFor, spotText } from "./spots";

// Below this width the map fills the screen and panels float over it.
const narrow = "(max-width: 899px)";
const tripKey = "bos-trip",
  listsKey = "bos-lists";
const boxOf = (f) => [f.x, f.y, f.w, f.h];
const tint = (category) => departments[category]?.[0] ?? "#e3e6ea";

function readArray(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
// The trip is a list of items: { key, text, ids, where, at, notSold, got }. `where` says where in the
// first place to look ("At the freezer end · top shelf"); `at` holds each fixture's spot
// ({ at, face }) so the route walks to that part of it; `notSold` marks what the store lacks;
// `got` marks what's been picked up, which leaves the route as it was. An item added from a fixture's button has
// the key "@" + its id; one typed in is keyed by its text. `ids` is empty when nothing matched.
// Earlier trips stored bare fixture ids, which become fixture items. Ids no longer in the
// layout are dropped.
const cleanItems = (v, byId) =>
  v
    .map((item) =>
      typeof item === "string"
        ? byId.has(item) && fixtureItem(byId.get(item))
        : item?.key && { ...item, ids: (item.ids ?? []).filter((id) => byId.has(id)) },
    )
    .filter(Boolean);
// Saved lists: { id, name, items, steps }. The route is redrawn from the items when one is
// opened, so it follows any layout change; `steps` is only the length when it was saved.
const readLists = () =>
  readArray(listsKey).filter((l) => l?.id && l.name && Array.isArray(l.items));
// A saved list starts every trip with nothing picked up.
const fresh = (items) => items.map(({ got, ...item }) => item);
const fixtureItem = (f) => ({ key: "@" + f.id, text: f.name, ids: [f.id] });
const capital = (s) => s[0].toUpperCase() + s.slice(1);
// Logs something a shopper looked for that the map doesn't know, so it can be added by hand.
// `from` is "search" or "list".
const logMiss = (item, from) => track("Item not found", { item: item.trim().slice(0, 100), from });
// A trip item for a search hit, or for an entry nothing matched.
function tripItem(key, text, hit) {
  const ids = hit ? regularSpots(hit.ids) : [],
    where = hit?.where?.[ids[0]],
    at = Object.fromEntries(ids.filter((id) => hit?.at?.[id]).map((id) => [id, hit.at[id]]));
  return {
    key,
    text,
    ids,
    ...(where && { where }),
    ...(Object.keys(at).length && { at }),
    ...(hit?.notSold && { notSold: true }),
  };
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
    [trip, setTrip] = useState(() => cleanItems(readArray(tripKey), byId)),
    [lists, setLists] = useState(readLists),
    [query, setQuery] = useState(""),
    // Photos open full screen: { photos, index }.
    [viewer, setViewer] = useState(null);
  const topRef = useRef(null),
    sheetRef = useRef(null),
    rootRef = useRef(null);

  useEffect(() => writeJson(tripKey, trip), [trip]);
  useEffect(() => writeJson(listsKey, lists), [lists]);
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
    () =>
      panel?.type === "trip" && trip.some((item) => item.ids.length)
        ? plan(layout, trip.map((item) => item.ids.map((id) => (item.at?.[id] ? { id, ...item.at[id] } : id))))
        : null,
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
  // The stretches of fixtures that the search hit sits in, or, for a trip, the ones its stops
  // collect from (an item sold in two places lights only the one the route visits).
  const spotlight = useMemo(() => {
    const at = (item, id) => item?.at?.[id] && { id, ...item.at[id] };
    if (panel?.type === "search")
      return Object.keys(panel.hit.at ?? {}).map((id) => at(panel.hit, id));
    if (panel?.type !== "trip" || !route?.order) return [];
    return route.order.flatMap((stop) => stop.covers.map((n) => at(trip[n], stop.id))).filter(Boolean);
  }, [panel, trip, route]);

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
  const toggle = (item) =>
    setTrip((t) =>
      t.some((v) => v.key === item.key) ? t.filter((v) => v.key !== item.key) : [...t, item],
    );
  const toggleTrip = (id) => toggle(fixtureItem(byId.get(id)));
  const toggleHit = (hit) => toggle(tripItem(hit.term.toLowerCase(), hit.term, hit));
  const removeItem = (key) => setTrip((t) => t.filter((v) => v.key !== key));
  const setGot = (keys, got) =>
    setTrip((t) => t.map((v) => (keys.includes(v.key) ? { ...v, got } : v)));
  // Saving under a name already in use replaces that list and moves it to the top.
  function saveList(name) {
    const steps = route?.length ? Math.round(route.length) : null;
    setLists((ls) => [
      { id: Date.now().toString(36), name, items: fresh(trip), steps },
      ...ls.filter((l) => l.name.toLowerCase() !== name.toLowerCase()),
    ]);
  }
  // Each line or comma-separated entry becomes an item at its best match, if any.
  function addList(text) {
    for (const entry of splitList(text)) if (!bestMatch(index, entry)) logMiss(entry, "list");
    setTrip((t) => {
      const next = [...t];
      for (const entry of splitList(text)) {
        const key = entry.toLowerCase();
        if (next.some((v) => v.key === key)) continue;
        next.push(tripItem(key, capital(entry), bestMatch(index, entry)));
      }
      return next;
    });
  }

  const goBack = (p) => {
    setPanel(p);
    if (p.type === "search") setFocus({ box: boxAround(p.hit.ids.map((id) => byId.get(id))) });
  };
  const props = {
    layout,
    byId,
    aisles,
    trip,
    toggleTrip,
    toggleHit,
    openSection,
    openAisle,
    openFixture,
    goBack,
    view: (photos, index = 0) => photos.length && setViewer({ photos, index }),
  };
  let content = null;
  if (panel?.type === "section")
    content = <SectionView sec={sections.find((s) => s.id === panel.id)} {...props} />;
  else if (panel?.type === "aisle") content = <AisleView n={panel.n} {...props} />;
  else if (panel?.type === "fixture" && byId.has(panel.id))
    content = <FixtureView f={byId.get(panel.id)} from={panel.from} {...props} />;
  else if (panel?.type === "search") content = <SearchView hit={panel.hit} {...props} />;
  else if (panel?.type === "trip")
    content = (
      <TripView
        route={route}
        {...props}
        addList={addList}
        removeItem={removeItem}
        index={index}
        setGot={setGot}
        clear={() => setTrip([])}
        lists={lists}
        saveList={saveList}
        openList={(l) => setTrip(fresh(cleanItems(l.items, byId)))}
        deleteList={(id) => setLists((ls) => ls.filter((l) => l.id !== id))}
      />
    );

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
            className={
              "pm-trip" + (panel?.type === "trip" ? " on" : "") + (trip.length ? " full" : "")
            }
            onClick={() => (panel?.type === "trip" ? setPanel(null) : openTrip())}
            aria-label={
              trip.length
                ? `My trip, ${trip.length} ${trip.length === 1 ? "item" : "items"}`
                : "Plan a trip"
            }
          >
            <ShoppingBasket size={18} />
            <span className="pm-trip-label">{trip.length ? "My trip" : "Plan a trip"}</span>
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
          <Welcome openTrip={openTrip} />
        )}
      </section>
      <div className="pm-map">
        <Floor
          layout={layout}
          selected={panel?.type === "fixture" ? panel.id : null}
          select={tap}
          route={route}
          dim={dim}
          spotlight={spotlight}
          focus={focus}
          getInsets={getInsets}
          stretch
        />
      </div>
      {viewer && (
        <PhotoViewer
          photos={viewer.photos}
          index={viewer.index}
          setIndex={(index) => setViewer((v) => ({ ...v, index }))}
          close={() => setViewer(null)}
        />
      )}
    </div>
  );
}

// Typing lists matching items under the box; picking one (click, or arrows and Enter)
// highlights where it is on the map.
function SearchBox({ query, setQuery, index, pick }) {
  const [open, setOpen] = useState(false),
    [active, setActive] = useState(0),
    inputRef = useRef(null),
    logged = useRef("");
  const hits = useMemo(() => search(index, query), [index, query]);
  const show = open && query.trim() !== "";
  // A search counts as missed when it's left (Enter or leaving the box) with nothing found.
  function noteMiss() {
    const q = query.trim().toLowerCase();
    if (q && !hits.length && q !== logged.current) {
      logged.current = q;
      logMiss(q, "search");
    }
  }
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
    } else if (e.key === "Enter") {
      if (hits[active]) choose(hits[active]);
      else noteMiss();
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
        onBlur={() => {
          setOpen(false);
          noteMiss();
        }}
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
                  {hit.notSold ? (
                    <small>Not sold here</small>
                  ) : (
                    hit.term !== hit.name && <small>{hit.name}</small>
                  )}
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

function SearchView({ hit, byId, trip, toggleHit, openFixture }) {
  const list = hit.ids.map((id) => byId.get(id)).filter(Boolean),
    where = list.length === 1 ? placeOf(list[0]) : `In ${list.length} places`,
    on = trip.some((item) => item.key === hit.term.toLowerCase());
  if (hit.notSold)
    return (
      <Head
        icon="Ban"
        category="Structure"
        title={hit.term}
        sub="This store doesn’t sell it, as far as we know."
      />
    );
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
            sub={hit.where?.[f.id] ?? f.goods}
            onClick={() => openFixture(f.id)}
          />
        ))}
      </div>
      <button className={"pm-add" + (on ? " on" : "")} onClick={() => toggleHit(hit)}>
        {on ? <Check size={17} /> : <Plus size={17} />}
        {on ? "On your trip" : "Add to my trip"}
      </button>
    </>
  );
}

function Welcome({ openTrip }) {
  return (
    <div className="pm-welcome">
      <h1>Plan your grocery run</h1>
      <button className="pm-plan" onClick={openTrip}>
        <ShoppingBasket size={20} />
        <span>
          <strong>Plan a trip</strong>
          <small>Type your shopping list and get the quickest walk to checkout</small>
        </span>
        <ChevronRight size={18} />
      </button>
      <p>
        Or search for one item, pick a section above, or click anything on the map to see
        what’s there.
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

function Head({ icon, category, title, sub, back, action }) {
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
        {action}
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

function AisleView({ n, aisles, openSection, openFixture, view }) {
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
      {photo?.url && <Photos photos={[photo]} view={view} />}
    </>
  );
}

function FixtureView({ f, from, goBack, trip, toggleTrip, openSection, openAisle, view }) {
  const sec = sectionOf(f),
    stop = isShoppingStop(f),
    on = trip.some((item) => item.key === "@" + f.id),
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
      <Spots f={f} />
      {stop && (
        <button className={"pm-add" + (on ? " on" : "")} onClick={() => toggleTrip(f.id)}>
          {on ? <Check size={17} /> : <Plus size={17} />}
          {on ? "On your trip" : "Add to my trip"}
        </button>
      )}
      <Photos photos={photosFor(f).filter((p) => p.url)} view={view} />
    </>
  );
}

// Where particular goods sit within the fixture, when we know.
function Spots({ f }) {
  const list = spotsFor(f);
  if (!list.length) return null;
  return (
    <dl className="pm-spots" aria-label="Where to look">
      {list.map((s) => (
        <div key={s.goods}>
          <dt>{s.goods}</dt>
          <dd>{spotText(f, s) || "Somewhere along it"}</dd>
        </div>
      ))}
    </dl>
  );
}

// Tapping a photo opens it full screen; the link is the fallback.
function Photos({ photos, view }) {
  if (!photos.length) return null;
  return (
    <div className="pm-photos">
      {photos.map(({ photo, url, title }, i) => (
        <a
          key={photo}
          href={url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => {
            e.preventDefault();
            view(photos, i);
          }}
        >
          <img src={url} alt={"Store photo: " + title} loading="lazy" />
        </a>
      ))}
    </div>
  );
}

// Type or paste a list; Enter adds it (Shift+Enter starts a new line).
function ListInput({ addList }) {
  const [text, setText] = useState("");
  function submit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    addList(text);
    setText("");
  }
  return (
    <form className="pm-listin" onSubmit={submit}>
      <textarea
        rows={2}
        placeholder="Milk, eggs, spaghetti…"
        aria-label="Add items to your trip"
        enterKeyHint="done"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) submit(e);
        }}
      />
      <button type="submit" disabled={!text.trim()}>
        <Plus size={16} />
        Add
      </button>
    </form>
  );
}

function TripView({
  route,
  trip,
  byId,
  addList,
  removeItem,
  index,
  setGot,
  openFixture,
  clear,
  lists,
  saveList,
  openList,
  deleteList,
  view,
}) {
  const input = <ListInput addList={addList} />,
    saved = <SavedLists lists={lists} openList={openList} deleteList={deleteList} />;
  if (!trip.length)
    return (
      <>
        <Head icon="ShoppingCart" category="Checkout" title="My trip" />
        {input}
        <p className="pm-empty">
          Type what you’re buying, or paste a list. You can also open anything on the map and
          choose <strong>Add to my trip</strong>. We’ll draw a walk from the entrance to
          checkout.
        </p>
        {saved}
      </>
    );
  // Stops in walking order, each with the items collected there. Without a route (a blocked
  // path) items are grouped by their first place so they can still be removed.
  const missing = trip.filter((item) => !item.ids.length && !item.notSold),
    unsold = trip.filter((item) => item.notSold);
  let stops;
  if (route?.order?.length)
    stops = route.order.map((stop) => ({ id: stop.id, items: stop.covers.map((n) => trip[n]) }));
  else {
    const groups = new Map();
    for (const item of trip)
      if (item.ids.length) groups.set(item.ids[0], [...(groups.get(item.ids[0]) ?? []), item]);
    stops = [...groups].map(([id, items]) => ({ id, items }));
  }
  const photos = tripPhotos(stops, byId, (f) =>
    f.aisle !== undefined ? `Aisle ${f.aisle} · ${f.name}` : f.name,
  );
  const itemRow = (item) => (
    <li key={item.key} className={item.got ? "got" : undefined}>
      <button
        className="pm-item-text"
        aria-pressed={!!item.got}
        title={item.got ? "Mark as not picked up" : "Mark as picked up"}
        onClick={() => setGot([item.key], !item.got)}
      >
        {item.text}
        {item.where && <small>{item.where}</small>}
      </button>
      <button
        className="pm-icon"
        aria-label={"Remove " + item.text}
        onClick={() => removeItem(item.key)}
      >
        <X size={15} />
      </button>
    </li>
  );
  return (
    <>
      <Head
        action={
          <button className="pm-clear" onClick={clear} title="Clear trip" aria-label="Clear trip">
            <Trash2 size={16} />
          </button>
        }
        icon="ShoppingCart"
        category="Checkout"
        title="My trip"
        sub={
          route?.error
            ? route.error
            : stops.length
              ? `About ${Math.round(route?.length ?? 0)} steps · ${stops.length} ${stops.length === 1 ? "stop" : "stops"}`
              : "Nothing on the map yet"
        }
      />
      {stops.length > 0 && (
        <VoiceButton trip={trip} stops={stops} byId={byId} index={index} setGot={setGot} />
      )}
      {input}
      <ol className="pm-stops">
        <li className="pm-endpoint">
          <Footprints size={15} /> Start at the entrance
        </li>
        {stops.map((stop, i) => {
          const f = byId.get(stop.id);
          return (
            <li key={stop.id + "-" + i} className="pm-stop">
              <span className="pm-num dark">{i + 1}</span>
              <div className="pm-stop-body">
                <button className="pm-stop-name" onClick={() => openFixture(stop.id)}>
                  <strong>
                    {f.aisle !== undefined ? `Aisle ${f.aisle} · ${f.name}` : f.name}
                  </strong>
                </button>
                <ul className="pm-items">{stop.items.map(itemRow)}</ul>
              </div>
            </li>
          );
        })}
        <li className="pm-endpoint">
          <Footprints size={15} /> Finish at checkout
        </li>
      </ol>
      {missing.length > 0 && (
        <div className="pm-missing">
          <p>Not found on the map. Try another word, or find it by section and add it there.</p>
          <ul className="pm-items">{missing.map(itemRow)}</ul>
        </div>
      )}
      {unsold.length > 0 && (
        <div className="pm-missing">
          <p>Not sold at this store.</p>
          <ul className="pm-items">{unsold.map(itemRow)}</ul>
        </div>
      )}
      <div className="pm-trip-actions">
        {photos.length > 0 && (
          <button className="pm-save" onClick={() => view(photos)}>
            <Images size={14} />
            Photos
          </button>
        )}
        <SaveList saveList={saveList} lists={lists} />
        <CopyList
          items={[...stops.flatMap((stop) => stop.items), ...missing, ...unsold]}
        />
      </div>
      {saved}
    </>
  );
}

// Names the current trip and keeps it with the saved lists.
function SaveList({ saveList, lists }) {
  const [name, setName] = useState(null);
  if (name === null)
    return (
      <button
        className="pm-save"
        onClick={() =>
          setName(new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }))
        }
      >
        <Bookmark size={14} />
        Save list
      </button>
    );
  const taken = lists.some((l) => l.name.toLowerCase() === name.trim().toLowerCase());
  return (
    <form
      className="pm-savein"
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        saveList(name.trim());
        setName(null);
      }}
    >
      <input
        autoFocus
        aria-label="List name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            setName(null);
          }
        }}
      />
      <button type="submit" disabled={!name.trim()}>
        {taken ? "Replace" : "Save"}
      </button>
      <button type="button" className="pm-icon" aria-label="Cancel" onClick={() => setName(null)}>
        <X size={15} />
      </button>
    </form>
  );
}

// Copies the trip as a "- " bullet list in walking order.
function CopyList({ items }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      className="pm-save"
      onClick={() =>
        navigator.clipboard
          .writeText(items.map((item) => "- " + item.text).join("\n"))
          .then(() => setCopied(true))
      }
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "Copied" : "Copy list"}
    </button>
  );
}

// Lists saved in this browser. Opening one replaces the current trip.
function SavedLists({ lists, openList, deleteList }) {
  if (!lists.length) return null;
  return (
    <div className="pm-saved">
      <h3>Saved lists</h3>
      <ul>
        {lists.map((l) => (
          <li key={l.id}>
            <button className="pm-stop-name" onClick={() => openList(l)}>
              <strong>{l.name}</strong>
              <small>
                {l.items.length} {l.items.length === 1 ? "item" : "items"}
                {l.steps ? ` · about ${l.steps} steps` : ""}
              </small>
            </button>
            <button className="pm-icon" aria-label={"Delete " + l.name} onClick={() => deleteList(l.id)}>
              <Trash2 size={15} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
