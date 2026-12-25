import fs from "node:fs";
const S = "/tmp/claude-0/s/960173730396/scratchpad/";
const url = (f: string) => `url("data:image/png;base64,${fs.readFileSync(S + f).toString("base64")}")`;
const mix = (tint: string, pct: number) => `color-mix(in srgb, ${tint} ${pct}%, transparent)`;
type V = { dark(tint: string, k: number): string; light: string };
export const VARIANTS: Record<string, V> = {
  A: {
    dark: (t, k) => `radial-gradient(120% 105% at 50% -15%, ${mix(t, 13 * k)}, ${mix(t, 5.5 * k)} 45%, transparent 82%)`,
    light: "radial-gradient(120% 105% at 50% -15%, rgba(255,255,255,0.42), rgba(255,255,255,0.12) 48%, rgba(255,255,255,0) 80%)",
  },
  B: { dark: () => `${url("grain-cream.png")} 0 0 / 256px 256px`, light: `${url("grain-ink.png")} 0 0 / 256px 256px` },
  C: {
    dark: (t, k) => `linear-gradient(112deg, ${mix(t, 5.5 * k)} 0 44%, transparent calc(44% + 0.5px))`,
    light: "linear-gradient(112deg, rgba(255,255,255,0.28) 0 44%, rgba(255,255,255,0) calc(44% + 0.5px))",
  },
};
const CREAM = "#f4ead5";
/** Today's theme with every dot layer replaced, as a roll-out would. */
export function themed(css: string, v: string) {
  if (v === "now") return css;
  const { dark, light } = VARIANTS[v]!;
  let nd = 0, nl = 0, nr = 0;
  const tile = String.raw`\s*0\s+0\s*\/\s*\d+px\s+\d+px`;
  const stop = String.raw`\s*[\d.]+px,\s*transparent\s+[\d.]+px\s*\)`;
  css = css.replace(new RegExp(String.raw`radial-gradient\(\s*circle,\s*rgba\((?:244, 234, 213|255, 255, 255), 0\.0\d\)` + stop + tile, "g"), () => (nd++, "var(--ground-dark)"));
  css = css.replace(new RegExp(String.raw`radial-gradient\(\s*circle,\s*(?:rgba\((?:0, 0, 0|13, 13, 15), 0\.1\d\)|color-mix\(in oklab, var\(--ink\) 14%, transparent\))` + stop + tile, "g"), () => (nl++, "var(--ground-light)"));
  {
    // The rays and their dark rim behind PLAY, Rooms and Raids.
    css = css.replace(/var\(--ground-dark\),\s*radial-gradient\(\s*circle at 50% 55%,\s*transparent 0 30%,\s*rgba\(13, 13, 15, 0\.\d+\) 85%\s*\),\s*repeating-conic-gradient\(\s*from 0deg at 50% 55%,\s*#2b1d5c 0 9deg,\s*#1a2f63 9deg 18deg\s*\)/g, () => (nr++, `${dark("#6d6bff", 2.6)}, ${v === "B" ? "#191b3a" : "#101124"}`));
    css = css.replace(/var\(--ground-dark\),\s*radial-gradient\(\s*circle at 50% 55%,\s*transparent 0 30%,\s*rgba\(13, 13, 15, 0\.6\) 85%\s*\),\s*repeating-conic-gradient\(\s*from 0deg at 50% 55%,\s*color-mix\(in srgb, var\(--rs\) 38%, #17131f\) 0 9deg,\s*color-mix\(in srgb, var\(--rs\) 18%, #111321\) 9deg 18deg\s*\)/g, () => (nr++, `${dark("var(--rs)", 2)}, color-mix(in oklab, var(--rs) ${v === "B" ? 12 : 6}%, #121216)`));
    css = css.replace(/repeating-linear-gradient\(\s*-62deg,\s*rgba\(255, 255, 255, 0\.035\) 0 70px,\s*transparent 70px 150px\s*\),/g, () => (nr++, ""));
  }
  console.log(v, "dark", nd, "light", nl, "rays", nr);
  return css + `\n:root[data-ui="poster"]{--ground-dark:${dark(CREAM, 1)};--ground-light:${light}}`;
}
