# Working on the store map

## Where changes belong

| File | Responsibility |
| --- | --- |
| `src/layout.js` | The default shape and fixtures, shopping categories, photo references, footprint checks, entrance and checkout geometry. |
| `src/Floor.jsx` | SVG drawing, label fitting and short-name fallback, hover card, floor shading, doorway markers, pointer dragging, edge and corner resizing, wheel and pinch zoom, drag panning, selection and route overlay. |
| `src/photos.js` | Resolves a fixture’s store photos for the inspector and hover card. |
| `src/main.jsx` | Editor and planner controls, numeric validation, resizing, undo and redo (Ctrl+U, Ctrl+R or Ctrl+Shift+U), photo inspector, saved plan selection and local storage. |
| `src/route.js` | Walkable grid, eligible pickup cells, stop order and entrance-to-checkout path. |
| `src/style.css` | Desktop and mobile layout and focus styling. |
| `test/route.test.js` | Geometry and routing regressions. |
| `store-images/` and `src/reference/` | Original store photos and smaller WebP copies used by the inspector. |

React owns the editor state. Vite serves and builds the static app. SVG uses the same step coordinates as the routing model, so the planner can consume fixture data directly without interpreting the drawing.

## Geometry and routes

The origin is at the top left of the plan’s bounding box. X increases rightward, Y downward. Each fixture has a stable ID, a top-left corner, width and depth, a category, groceries and a kind. Every fixture rectangle is solid. Department tint is an overlay. The footprint excludes the middle of the U and the checkout cutout except for its single ramp. `serviceBays()` supplies both recess outlines. The dairy recess extends below the main rectangle, so the SVG and routing grid include its full depth. If changing the perimeter, update both `wall()` and `fitsArea()` and compare the drawing with the route tests.

The planner samples half-step grid cells at their centres and moves in four directions. For each leg, breadth-first search chooses the closest reachable pickup cell among outstanding stops. Once the list is empty it searches for the checkout endpoint. This is a nearest-stop heuristic applied to the current layout. Cart turning radius, exact shelf-side inventory and congestion are outside the model.

Optional fixture field `face` accepts `north`, `east`, `south` or `west` in map coordinates. Pickup cells must lie along that face. A missing face allows any exposed side. Staff access, columns and shelf runs are obstacles and are excluded from shopping stops. Kind `Aisle` is the exception to solid fixtures: it marks the walkable lane between two shelf runs, and its stop is the middle of the lane, since goods sit on both sides along its length. Keep an employee doorway solid on the shopper map even when it is physically open to staff.

## Persistence

Edits save under `bos-map-v8`, tagged with a hash of the starter layout in `src/layout.js`. A save loads only while that hash matches, so any change to the starter replaces saved edits with the new starter. The same check runs after a hot reload, which would otherwise keep the old layout in memory and save it again. Sunny retired the earlier layouts, so the app deletes `bos-map-v1` to `bos-map-v7` on load and offers no plan selector.

If saved edits ever need to survive a starter change, migrate them rather than relying on the hash.

## Verify a mapping correction

1. Compare the annotation with the store notes and relevant original photos. Record uncertain joins and dimensions as estimates.
2. Update geometry, names, groceries and pickup faces. Keep the photo links attached to stable IDs or update their mapping.
3. Run `npm test` and `npm run build`. Check touching edges, reachable customer faces, the staff exclusions and entry into checkout from the left.
4. Open the app, drag a freestanding fixture, enter a measurement and reload. Plan a route that includes a wall case and an island. Hover a cramped fixture and check the card shows its full name.
5. Update the store notes with what changed and what still needs an in-store check.
