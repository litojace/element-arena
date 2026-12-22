// The color study's switch (scripts/color-study/): which direction the page
// wears, for the harness only. Players' builds never import this file or the
// stylesheets it reads, so nothing here can reach them. Asked for by
// `window.__colorLook` (an init script) or, for a whole run of any visual
// spec, by VITE_COLOR_LOOK in the harness server's environment.
import a from "../../../scripts/color-study/looks/a.css?inline";
import b from "../../../scripts/color-study/looks/b.css?inline";
import shared from "../../../scripts/color-study/looks/shared.css?inline";

const LOOKS: Record<string, string> = { a, b };
const asked =
  (window as { __colorLook?: string }).__colorLook ??
  import.meta.env.VITE_COLOR_LOOK ??
  "";
const css = LOOKS[asked];
if (asked && css === undefined)
  throw new Error(`color-asked: no look "${asked}" (a, b or empty)`);
if (css !== undefined) {
  document.documentElement.dataset.color = asked;
  const style = document.createElement("style");
  style.id = "color-study-css";
  style.textContent = shared + css;
  // After the page's own styles, wherever the game adds them.
  document.body.append(style);
}
