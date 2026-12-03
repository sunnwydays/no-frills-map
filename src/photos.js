import { otherPhotos } from "./layout";
import { spotPhotos, spotsFor, spotText } from "./spots";

const urls = import.meta.glob("./reference/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

// Store photos for a fixture, as the inspector and hover card show them.
export const photosFor = (f) =>
  [...new Set([f.photo, ...(otherPhotos[f.id] ?? []), ...spotPhotos(f)].filter(Boolean))].map(
    (photo) => ({
      photo,
      url: urls["./reference/" + photo.replace(".jpg", ".webp")],
      title: photo.split("/").pop().replace(".jpg", "").replaceAll("-", " "),
    }),
  );

// One photo per trip stop, in walking order: the photo of the spot the stop's first item sits
// in when there is one, otherwise the fixture's first. `stops` are { id, items }, `name` gives
// a stop's place ("Aisle 4 · Pasta").
export function tripPhotos(stops, byId, name) {
  return stops.flatMap((stop, i) => {
    const f = byId.get(stop.id),
      all = photosFor(f).filter((x) => x.url),
      spot = stop.items
        .map((item) => spotsFor(f).find((s) => s.photo && item.where && spotText(f, s) === item.where))
        .find(Boolean),
      p = (spot && all.find((x) => x.photo === spot.photo)) ?? all[0];
    return p
      ? [{ ...p, caption: `Stop ${i + 1} · ${name(f)}`, items: stop.items.map((item) => item.text).join(", ") }]
      : [];
  });
}
