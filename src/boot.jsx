import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Layout from "./components/Layout.jsx";
import "./index.css";

/* Shared start-up for every page.

   `.js-reveal` is added at module scope, BEFORE first paint. The reveal's
   hidden state is scoped to it, so if this never runs (JS off, a script
   error) nothing is ever hidden and the page still reads fine.

   --fluid-scale mirrors the root font's clamp as a unitless multiplier
   (1.0 below 1536px, rising to 1.5 at 2560px), for any animation whose
   duration has to scale with element width. */
document.documentElement.classList.add("js-reveal");

const setFluidScale = () => {
  const px = parseFloat(getComputedStyle(document.documentElement).fontSize);
  document.documentElement.style.setProperty("--fluid-scale", (px / 16).toFixed(4));
};
setFluidScale();
window.addEventListener("resize", setFluidScale, { passive: true });

export function mount(current, View) {
  createRoot(document.getElementById("root")).render(
    <StrictMode>
      <Layout current={current}>
        <View />
      </Layout>
    </StrictMode>
  );
}
