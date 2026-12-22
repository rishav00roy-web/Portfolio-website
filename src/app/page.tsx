import { preload } from "react-dom";
import AppV5 from "../AppV5";
import { profilePageSchema, jsonLd } from "../lib/schema";

// The portfolio (formerly the /v10 preview). Title, description and share
// image come from the root layout.
export default function Home() {
  // The hero's faces, fetched with the HTML so the name never paints in a fallback font.
  preload("/fonts/Melodrama-Bold.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/BespokeStencil-Variable.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/Supreme-Variable.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(profilePageSchema())} />
      <AppV5 />
    </>
  );
}
