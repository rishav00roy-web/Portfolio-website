import { preload } from "react-dom";
import BlenderHome from "../components/blender/BlenderHome";

// Preview branch only: the Blender hero (ink preloader + dusk cliff parallax).
export default function Home() {
  preload("/fonts/Melodrama-Bold.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/BespokeStencil-Variable.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload("/fonts/Supreme-Variable.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return <BlenderHome />;
}
