# Bo’s No Frills store map

An editable floor plan of Bo’s No Frills in Toronto for planning a grocery run. Measurements are approximate walking steps. The map, fixture editor, and route planner run locally in the browser.

## Run the app

From the repository root, use Node.js and npm. This project has been run with Node 20.15.1.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Use the same browser and address on later visits to pick up saved edits.

## Edit a floor plan

Select a fixture to see its groceries, dimensions and available store photos. Drag it or enter its position, width and depth in steps. Add a basket, shelf or case with **Add fixture**. **Shopping face** sets the side from which a shopper can collect items. For example, the bottom dairy case serves shoppers from the top of its rectangle. Adjacent wall sections share an edge; keep those endpoints together when changing their lengths.

Open **Dimensions** to adjust the U-shaped footprint. Overall width and depth scale fixture positions and sizes. The latest plan opens by default. If the browser has earlier maps, **Dimensions → Saved floor plan** switches between their independently saved edits. Local browser edits belong to that browser and origin. To share a correction with future sessions or other devices, update the seed in `src/layout.js`.

## Plan a trip

Open **Route planner**, search for a grocery such as spinach, and select its fixture. Add the rest of the shopping stops. The line starts at produce, visits the nearest reachable remaining stop, and finishes inside the checkout ramp. The two employee entrances have public recesses containing miscellaneous items. Routes can enter these recesses and stop before the staff doors. Distance is an estimate in steps. A blocked passage can make the trip unreachable.

## Verify changes

```sh
npm test
npm run build
```

The first command runs Node’s routing and geometry tests. The second builds the static app into `dist/`. Use `npm run preview` to inspect the production build locally.

## Continue development

Read the [store layout notes](docs/store-layout.md) for physical observations, estimates and photo coverage. Read the [implementation guide](docs/development.md) for rendering, routing, persistence and how to verify a correction.
