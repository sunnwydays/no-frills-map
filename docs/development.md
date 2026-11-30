# Working on the store map

## Where changes belong

| File | Responsibility |
| --- | --- |
| `src/layout.js` | The default shape and fixtures, shopping categories, photo references, footprint checks, entrance and checkout geometry. |
| `src/Floor.jsx` | SVG drawing, floor shading, doorway markers, pointer dragging, selection and route overlay. |
| `src/main.jsx` | Editor and planner controls, numeric validation, resizing, photo inspector, saved plan selection and local storage. |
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

A browser with an existing save loads that key’s JSON before the seed. The current plan with walkable aisle lanes uses `bos-map-v5`. Prior saves use `bos-map-v4` (aisles drawn as solid shelves), `bos-map-v3` (continuous cases before the recesses), `bos-map-v2` (first annotated plan) and `bos-map-v1` (original sketch plan). The selector lists older keys present in that browser. Older saves load with kind `Aisle` converted to `Shelf`, so their shelf rectangles stay solid. Edits persist independently in the selected version. Reload starts with the current version. A clean browser profile can verify seeded changes while preserving personal edits in the usual profile.

When changing a default that must reach existing users, decide how saved edits will be preserved and surfaced. Updating only the seed leaves an existing save in effect. A new version must keep older saves accessible.

## Verify a mapping correction

1. Compare the annotation with the store notes and relevant original photos. Record uncertain joins and dimensions as estimates.
2. Update geometry, names, groceries and pickup faces. Keep the photo links attached to stable IDs or update their mapping.
3. Run `npm test` and `npm run build`. Check touching edges, reachable customer faces, the staff exclusions and entry into checkout from the left.
4. Open the app, drag a freestanding fixture, enter a measurement and reload. Plan a route that includes a wall case and an island. Check the old-plan selector when changing saved layouts.
5. Update the store notes with what changed and what still needs an in-store check.
