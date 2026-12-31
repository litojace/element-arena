import type { BodyPaint, BodyView } from "../../pets/pet-bodies";
import { f, form, lit, stroke } from "../kit";
import { put, spotOn } from "./around";

/**
 * A crown or a headband that goes round a round head: its band curves with
 * the brow and ends at the head's edge, and what is set on it keeps its place
 * as the head turns. A piece on its front is never seen from behind.
 */
export interface Band {
  color: string;
  /** Half as wide as the head is where it sits. */
  rx: number;
  /** Its middle, up or down from where the hat sits. */
  y: number;
  /** How far its front hangs under its ends: seen from a little above. */
  tip: number;
  thick: number;
}
export interface Setting {
  /** Degrees round the head, 0 the middle of its brow. */
  lon: number;
  /** Drawn about (0, 0), its foot; standing, it grows up from there. */
  svg: string;
  size?: number;
  /** Set flat on the band (a gem), not standing on it: seen on the near side only. */
  flat?: boolean;
}
/** A band's near half: its ends lower, going round behind the head. */
const arc = ({ rx, y, tip, thick }: Band) => {
  const [top, foot] = [y + thick * 0.16, y + thick * 0.68];
  const mid = y + tip;
  const up = 2 * (mid - thick * 0.5) - top;
  const low = 2 * (mid + thick * 0.5) - foot;
  const side = (k: 1 | -1) => `${f(k * rx * 1.02)} ${f(top + thick * 0.4)}`;
  return `M${-rx} ${f(top)}Q0 ${f(up)} ${rx} ${f(top)}Q${side(1)} ${f(rx * 0.95)} ${f(foot)}Q0 ${f(low)} ${f(-rx * 0.95)} ${f(foot)}Q${side(-1)} ${-rx} ${f(top)}Z`;
};
export function circlet(
  p: BodyPaint,
  view: BodyView,
  band: Band,
  settings: readonly Setting[],
) {
  const { rx, y, tip, thick, color } = band;
  const at = spotOn(view, { x: 0, y, rx, ry: 0, tip });
  const placed = settings
    .map((s) => ({ ...s, spot: at(s.lon) }))
    .sort((a, b) => a.spot.z - b.spot.z);
  const stand = ({ spot, svg, size = 1 }: (typeof placed)[number]) =>
    put(svg, spot.x, spot.y - thick / 2 + 0.6, {
      turn: (spot.x / rx) * 16,
      sx: size * (0.6 + 0.4 * spot.wide),
      sy: size * (0.86 + 0.14 * spot.wide),
    });
  const up = placed.filter((s) => !s.flat);
  return (
    up
      .filter((s) => s.spot.z < 0)
      .map(stand)
      .join("") +
    up
      .filter((s) => s.spot.z >= 0)
      .map(stand)
      .join("") +
    form(
      p,
      `circlet-${view}`,
      arc(band),
      color,
      stroke(
        `M${f(-rx * 0.9)} ${f(y + thick * 0.42)}Q0 ${f(y + tip)} ${f(rx * 0.9)} ${f(y + thick * 0.42)}`,
        lit(color, 0.8),
        1.2,
        0.85,
      ),
      { w: 1.6 },
    ) +
    placed
      .filter((s) => s.flat && s.spot.z > 0.35)
      .map((s) =>
        put(s.svg, s.spot.x, s.spot.y, {
          sx: (s.size ?? 1) * s.spot.wide,
          sy: s.size ?? 1,
        }),
      )
      .join("")
  );
}
/** The same setting at each of these places round it. */
export const all = (
  lons: readonly number[],
  svg: string,
  rest: Omit<Setting, "lon" | "svg"> = {},
): Setting[] => lons.map((lon) => ({ lon, svg, ...rest }));
