/**
 * Where the Spire's blessings are painted: the night it stands in, its clouds
 * and floors, and the gold its things are made of.
 */
import { far, glow, lin, path, sky } from "./paint";

/** The night the Spire stands in: violet, its light where the thing is. */
export const night = (light: string, x = 14, y = 6, strength = 0.6) =>
  sky(["#54409a", "#33246b", "#150e36"], light, x, y, strength) +
  [
    [8, 9, 0.7],
    [55, 13, 0.8],
    [20, 5, 0.5],
    [59, 29, 0.5],
    [5, 27, 0.5],
  ]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6dcff"/>`)
    .join("");
/** Banks of cloud, far below its floors. */
export const clouds = (y: number, top = "#6b55b4", foot = "#251a55") =>
  far(
    `M-2 ${y + 5}Q3 ${y - 4} 12 ${y}Q18 ${y - 7} 27 ${y - 1}Q35 ${y - 5} 42 ${y + 1}Q51 ${y - 6} 58 ${y}Q63 ${y - 2} 66 ${y + 3}V66H-2Z`,
    top,
    foot,
  );
/** A floor of the Spire, its stones pale at the edge. */
export const floor = (y: number) =>
  far(`M-2 ${y + 2}Q32 ${y - 3} 66 ${y + 2}V66H-2Z`, "#6450a8", "#1d1444");

/** Gold, and the dark brown of its outline. */
export const GOLD = lin(["#fff0b4", "#f3bd46@48", "#b8731f"]);
export const GOLD_EDGE = "#5e3208";
/** What stands behind a rare's thing: the same night at the Spire's top, gold
 * light breaking through it. */
export const rareScene = () => {
  const rays = Array.from({ length: 12 }, (_, i) => {
    const mid = ((i + 0.5) / 12) * Math.PI * 2,
      half = i % 2 ? 0.07 : 0.13;
    const tip = (a: number) =>
      `${(32 + Math.cos(a) * 48).toFixed(2)} ${(30 + Math.sin(a) * 48).toFixed(2)}`;
    return `M32 30L${tip(mid - half)}L${tip(mid + half)}Z`;
  }).join("");
  return (
    night("#ffcf6a", 32, 28, 0.6) +
    path(rays, "#ffd98a", 'opacity=".16"') +
    glow(32, 30, 28, "#ffe2a0", 0.4) +
    clouds(48, "#7a5fc0", "#2a1c5e") +
    clouds(57, "#4b378a", "#170f3a")
  );
};
