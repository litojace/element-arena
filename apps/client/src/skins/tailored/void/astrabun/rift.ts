import { group, line } from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import { plate } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { cloak } from "./cloak";
import { beyond, INK, STEEL } from "./steel";

/**
 * Stage III: the door it came in by, still open behind it. The air is torn in
 * a ring, its edges broken like glass, and one sees the night on the other
 * side in the tear.
 */
const n = (v: number) => +v.toFixed(1);
const at = (turn: number, r: number) => {
  const a = (turn * Math.PI) / 180;
  return `${n(100 + r * Math.sin(a))} ${n(84 - r * Math.cos(a))}`;
};
/** The tear: from one angle to another, wide in the middle, sharp at its ends. */
const TEARS = [
  { from: -152, to: -58, wide: 13 },
  { from: -44, to: 38, wide: 15 },
  { from: 52, to: 150, wide: 13 },
] as const;
const RADIUS = 76;
const tear = ({ from, to, wide }: (typeof TEARS)[number]) => {
  const steps = 8,
    turn = (i: number) => from + ((to - from) * i) / steps,
    out = (i: number, way: number) =>
      RADIUS +
      way * wide * Math.sin((Math.PI * i) / steps) * (i % 2 ? 1 : 0.62);
  const edge = (way: number) =>
    Array.from({ length: steps + 1 }, (_, i) => at(turn(i), out(i, way)));
  return `M${[...edge(1), ...edge(-1).reverse().slice(1, -1)].join("L")}Z`;
};
/** Splinters of the air that was there: turn, how far out, size, own turn. */
const SHARDS = [
  [-50, 88, 1.1, -30],
  [45, 90, 1.2, 24],
  [-100, 97, 0.8, 70],
  [98, 97, 0.85, -60],
  [-20, 98, 0.7, 10],
  [14, 99, 0.8, -14],
] as const;
const shard = (k: Kit, i: number) => {
  const [turn, r, size, own] = SHARDS[i]!;
  return group(
    plate(k, `sh${i}`, "M0 -12L6 -1L2 11L-6 3Z", STEEL, {
      span: [-5, -8, 5, 8],
      rim: 1.2,
    }) + line("M0 -8L4 -1L1 7", STEEL.rune, 1.6, 0.9),
    `translate(${at(turn, r)}) rotate(${turn + own}) scale(${size})`,
  );
};
/** Far stars in the tear. */
const stars = [-118, -90, -20, 6, 24, 84, 118]
  .map((turn, i) => {
    const [x, y] = at(turn, RADIUS + (i % 2 ? 4 : -3)).split(" ");
    return `M${x} ${y}v.1`;
  })
  .join("");
const ring = (k: Kit) =>
  TEARS.map((each, i) => {
    const d = tear(each);
    return line(d, INK, 6) + beyond(k, `tear${i}`, d, [100, 84, 96]);
  }).join("") +
  line(stars, "#ffffff", 3) +
  SHARDS.map((_, i) => shard(k, i)).join("");
export const back =
  (view: TailorView): Piece =>
  (k) => {
    const { dir, stage } = view,
      door =
        stage < 3
          ? ""
          : dir === "left"
            ? group(ring(k), "translate(143 0) scale(.36 1) translate(-100 0)")
            : fromBehindToo(dir, ring(k));
    // From behind the cloak is on the garment, and from the front behind it, so
    // that the door is one drawing for both views.
    return door + (dir === "left" ? cloak(k, view) : "");
  };
