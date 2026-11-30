import { otherPhotos } from "./layout";

const urls = import.meta.glob("./reference/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

// Store photos for a fixture, as the inspector and hover card show them.
export const photosFor = (f) =>
  [...new Set([f.photo, ...(otherPhotos[f.id] ?? [])].filter(Boolean))].map(
    (photo) => ({
      photo,
      url: urls["./reference/" + photo.replace(".jpg", ".webp")],
      title: photo.split("/").pop().replace(".jpg", "").replaceAll("-", " "),
    }),
  );
