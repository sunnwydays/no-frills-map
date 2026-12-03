# Ideas for later

Parked features and the thinking behind them. Strike or delete an entry once it ships.

## Store constraint: no signal inside

Phone data only works near the entrance and exit, and the store Wi-Fi won't connect. Anything used mid-trip has to work offline once the page has loaded.

## Photo view

**Cheap version (building now):** a full-screen photo viewer. Tapping a photo in a fixture panel opens it, with next/prev through that fixture's photos. From the trip, step through one photo per stop in route order.

**Full version (later):** camera pins on the map, Google Maps style. Each photo gets an optional `camera: { x, y, deg }` (position and heading). Read these off `store-images/walk-2/inventory.md` ("from the freezer end", "camera facing the wall") rather than guessing in code. Tapping a pin opens the viewer. Undecided: pins on the main map or only in a fixture's panel? Should arrows step along the route?
- Cost: entering a position and heading for every photo by hand.

## Voice shopping (building now)

The goal is to keep your eyes off the phone. Push-to-talk:
- "got X" ticks off the matching trip item (match trip item texts first, then the index).
- "next" says the next stop in route order, with the fixture name and the item's `where` text.
- "repeat", "what's left".

Speech recognition normally runs on Google's or Apple's servers, so it fails without signal. Chrome's on-device mode (`processLocally`) avoids that, once the language pack is downloaded at the entrance. Speaking out loud (speechSynthesis) works offline.

## Offline app

With no signal in the store, the tab can't reload, and photos that haven't been viewed yet won't load. A small service worker that caches the app and the trip's photos would fix both. Worth doing if the page ever gets reloaded or evicted mid-trip.

## Claude Haiku fallback for unknown items (parked)

When `bestMatch` finds nothing, ask Claude Haiku (via a Vercel function, with the key in an env var) to map the item to a fixture id. It would return JSON `{ id, spotGoods?, confidence }`, validate the id against the layout, cache answers, rate-limit per IP, and show the result as a "best guess".

Parked because it adds a server, an API key, abuse risk and ongoing cost to guess where things are. It also needs signal, which the store doesn't have. Cheaper first step: log search misses as a Vercel Analytics custom event, then add the real misses to the index by hand.
