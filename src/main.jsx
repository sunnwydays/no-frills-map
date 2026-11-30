import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import Editor from "./Editor";
import PublicMap from "./PublicMap";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "./style.css";
import "./public.css";

// The public map is the home page; the layout editor lives at #/dev.
const isDev = () => location.hash.startsWith("#/dev");
function Root() {
  const [dev, setDev] = useState(isDev);
  useEffect(() => {
    const on = () => setDev(isDev());
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return dev ? <Editor /> : <PublicMap />;
}
createRoot(document.getElementById("root")).render(
  <>
    <Root />
    <Analytics />
  </>,
);
