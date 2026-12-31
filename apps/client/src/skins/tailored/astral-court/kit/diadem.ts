import type { CharacterId } from "@arena/shared";
import {
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { shard } from "../../nova-vanguard/kit/crystal";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { CRYSTAL, EDGE, INK } from "./cloth";

/**
 * The court's diadem: a slim silver-gold band that sits round the skull, with
 * a few clear crystals set on it over the brow. It is one ring, cut from the
 * champion's measured head: a crystal is placed by how far round it is, and
 * every view shows it where that brings it. The nape has the plain band.
 */
export type CrystalCut = "point" | "drop" | "block" | "leaf" | "round" | "moon";
export interface Crystal {
  /** Degrees round the head from the middle of the brow, to the viewer's right. */
  round: number;
  tall: number;
  wide: number;
  cut?: CrystalCut;
  /** How far it leans out, in degrees. */
  lean?: number;
  /** Hung under the band instead of standing on it. */
  hung?: boolean;
}
export interface Diadem {
  head: CharacterId;
  /** The band's lower edge, over the brow and at the nape. */
  brow: number;
  nape: number;
  tall?: number;
  /** How far the band dips (below 0: arches) in the middle of the brow. */
  dip?: number;
  crystals: readonly Crystal[];
  /** Moves the front of it in profile, where a muzzle or crest asks for it. */
  sideBrow?: number;
}

const faceted = (outline: string, lit: string, deep: string, glint: string) =>
  path(
    outline,
    CRYSTAL.mid,
    ` stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"`,
  ) +
  flat(lit, CRYSTAL.lit, 0.92) +
  flat(deep, CRYSTAL.deep, 0.6) +
  line(glint, "#ffffff", 1.2);
/** Each cut stands on (0, 0). */
const CUTS: Record<CrystalCut, (k: Kit, w: number, t: number) => string> = {
  point: (k, w, t) => shard(k, w, t, CRYSTAL),
  drop: (_, w, t) =>
    faceted(
      `M0 ${-t}Q${w * 0.3} ${-t * 0.72} ${w} ${-t * 0.4}Q${w} 0 0 0Q${-w} 0 ${-w} ${-t * 0.4}Q${-w * 0.3} ${-t * 0.72} 0 ${-t}Z`,
      `M0 ${-t + 1}Q${-w * 0.3} ${-t * 0.7} ${-w * 0.86} ${-t * 0.4}Q${-w * 0.6} ${-t * 0.16} ${-w * 0.1} ${-t * 0.3}Z`,
      `M${w * 0.9} ${-t * 0.38}Q${w * 0.9} -1 0 -1Q${w * 0.5} ${-t * 0.2} ${w * 0.3} ${-t * 0.5}Z`,
      `M${-w * 0.5} ${-t * 0.36}L${-w * 0.2} ${-t * 0.62}`,
    ),
  block: (_, w, t) =>
    faceted(
      `M${-w} 0V${-t * 0.8}L${-w * 0.6} ${-t}H${w * 0.6}L${w} ${-t * 0.8}V0Z`,
      `M${-w * 0.9} 0V${-t * 0.78}L${-w * 0.55} ${-t * 0.95}H${w * 0.1}L${-w * 0.2} 0Z`,
      `M${w * 0.5} 0V${-t * 0.76}L${w * 0.6} ${-t * 0.95}L${w * 0.94} ${-t * 0.78}V0Z`,
      `M${-w * 0.62} ${-t * 0.4}V${-t * 0.72}`,
    ),
  leaf: (_, w, t) =>
    faceted(
      `M0 0Q${-w * 1.5} ${-t * 0.45} 0 ${-t}Q${w * 1.5} ${-t * 0.45} 0 0Z`,
      `M0 -1Q${-w * 1.2} ${-t * 0.45} 0 ${-t + 1.4}Z`,
      `M0 -1Q${w * 1.2} ${-t * 0.45} 0 ${-t + 1.4}Q${w * 0.5} ${-t * 0.45} 0 -1Z`,
      `M${-w * 0.4} ${-t * 0.4}L${-w * 0.16} ${-t * 0.72}`,
    ),
  round: (_, w, t) =>
    faceted(
      `M${-w} ${-t * 0.4}Q${-w} ${-t} 0 ${-t}Q${w} ${-t} ${w} ${-t * 0.4}Q${w} 0 0 0Q${-w} 0 ${-w} ${-t * 0.4}Z`,
      `M${-w * 0.86} ${-t * 0.42}Q${-w * 0.86} ${-t * 0.92} 0 ${-t * 0.92}L${-w * 0.2} ${-t * 0.4}Z`,
      `M${w * 0.86} ${-t * 0.4}Q${w * 0.8} -1 0 -1L${w * 0.24} ${-t * 0.4}Z`,
      `M${-w * 0.54} ${-t * 0.5}L${-w * 0.24} ${-t * 0.74}`,
    ),
  // A young moon standing on its curve, open to the viewer's right.
  moon: (_, w, t) => {
    const r = t / 2,
      [x, up, low] = [w * 0.5, -r - r * 0.866, -r + r * 0.866];
    return faceted(
      `M${x} ${up}A${w} ${r} 0 1 0 ${x} ${low}A${w * 0.88} ${r * 0.88} 0 0 1 ${x} ${up}Z`,
      `M${w * 0.2} ${up + 0.6}A${w * 0.9} ${r * 0.9} 0 0 0 ${-w * 0.9} ${-r}L${-w * 0.4} ${-r}Q${-w * 0.3} ${-r * 1.5} ${w * 0.2} ${up + 0.6}Z`,
      `M${x} ${low}A${w * 0.9} ${r * 0.9} 0 0 1 ${-w * 0.7} ${-r * 0.44}L${-w * 0.24} ${-r * 0.74}Q0 ${-r * 0.3} ${x} ${low}Z`,
      `M${-w * 0.66} ${-r * 1.06}Q${-w * 0.6} ${-r * 1.46} ${-w * 0.3} ${-r * 1.66}`,
    );
  },
};
/** Drawn in to the skull, so no end of it stands out past the head. */
const CLOSE: Record<RedesignView, number> = {
  down: 0.985,
  up: 0.985,
  left: 0.95,
};

export const diadem = (
  k: Kit,
  dir: RedesignView,
  { head, brow, nape, tall = 5, dip = 0, crystals, sideBrow = brow }: Diadem,
) => {
  const ring: TiltedRing = {
    head,
    // In profile the dip is at the front end itself, on the head as wide there.
    brow: dir === "left" ? sideBrow + dip : brow,
    nape,
    tall,
    thick: 0.6,
  };
  const edges = ringEdges(ring, dir);
  /** How much of the dip a place along the ring has: all in the middle of the brow. */
  const dipped = (along: number) => {
    if (dir !== "down") return 0;
    const off = Math.abs(along - 0.5) * 2;
    return dip * Math.exp(-((off / 0.3) ** 2));
  };
  const at = (t: number) =>
    edges(t).map(([x, y], i, all): Pt => [
      100 + (x - 100) * (dir === "left" && x > 100 ? 0.93 : CLOSE[dir]),
      y + dipped(i / (all.length - 1)),
    ]);
  const middle = at(0.35);
  const place = (along: number): Pt => {
    const i = along * (middle.length - 1),
      j = Math.min(middle.length - 2, Math.floor(i)),
      s = i - j;
    return [
      middle[j]![0] + (middle[j + 1]![0] - middle[j]![0]) * s,
      middle[j]![1] + (middle[j + 1]![1] - middle[j]![1]) * s,
    ];
  };
  const set = ({
    round,
    tall: t,
    wide,
    cut = "point",
    lean = 0,
    hung,
  }: Crystal) => {
    const a = (round * Math.PI) / 180;
    // In profile the far half of the ring is behind the head.
    if (dir === "up" || (dir === "left" && round < 0)) return "";
    const [along, seen, tilt] =
      dir === "left"
        ? [(1 - Math.cos(a)) / 2, Math.max(0.62, Math.sin(a)), -10 + lean * 0.4]
        : [(1 + Math.sin(a)) / 2, Math.max(0.6, Math.cos(a)), lean];
    const [x, y] = place(Math.max(0.045, along));
    return group(
      CUTS[cut](k, (wide / 2) * seen, t),
      hung
        ? cut === "drop"
          ? `translate(${x.toFixed(1)} ${(y + t + 0.6).toFixed(1)})`
          : `translate(${x.toFixed(1)} ${(y + 0.6).toFixed(1)}) scale(1 -1)`
        : `translate(${x.toFixed(1)} ${(y + 1.6).toFixed(1)}) rotate(${tilt.toFixed(1)})`,
    );
  };
  const drawn = (hung: boolean) =>
    // The outer ones first: each lies behind the next one in.
    [...crystals]
      .filter((c) => !!c.hung === hung)
      .sort((a, b) => Math.abs(b.round) - Math.abs(a.round))
      .map(set)
      .join("");
  const band = `${smooth(at(0), false)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`;
  return (
    // The shade it throws on the brow.
    line(smooth(at(1.18), false), INK, 2.6, 0.28) +
    drawn(false) +
    drawn(true) +
    k.form(
      band,
      clothFill(k, "band", EDGE, [58, 62, 142, 70]),
      line(smooth(at(0.9), false), EDGE.deep, 1.5, 0.75) +
        line(smooth(at(0.22), false), EDGE.light, 1.2, 0.9),
    )
  );
};
