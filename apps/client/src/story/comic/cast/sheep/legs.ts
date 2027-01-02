/** Its four legs: a woolly cuff, a knee or a hock, and a split hoof. */
import { form, line, n, oval, path } from "./brush";
import { fleece } from "./fleece";
import type { SheepLook } from "./look";

interface Leg {
  id: string;
  x: number;
  /** A hind leg bends back at its hock, a fore leg has a knee. */
  hind: boolean;
  far: boolean;
}
/** (Chest to the right; the far pair stands a little further in.) */
const LEGS: Leg[] = [
  { id: "far-hind", x: -12.4, hind: true, far: true },
  { id: "far-fore", x: 19.2, hind: false, far: true },
  { id: "near-hind", x: -20.6, hind: true, far: false },
  { id: "near-fore", x: 10.6, hind: false, far: false },
];

function leg({ id, x, hind, far }: Leg, k: SheepLook, width: number) {
  const at = (dx: number) => n(x + dx);
  // (A far leg's ground is a little further up the picture.)
  const g = far ? -1.3 : 0;
  const shape = hind
    ? `M${at(-5)} -20C${at(-5.4)} -17 ${at(-5.4)} -14 ${at(-4.2)} -11.4C${at(-4)} -8.6 ${at(-3)} -7 ${at(-3.1)} ${n(-3.6 + g)}H${at(3.3)}C${at(3.1)} -8 ${at(2.4)} -9.4 ${at(2.6)} -12C${at(4)} -16 ${at(5)} -19 ${at(5)} -20Z`
    : `M${at(-4.4)} -20C${at(-4)} -18 ${at(-3.2)} -15 ${at(-3.6)} -12.4C${at(-4.1)} -10.8 ${at(-3)} -9 ${at(-2.9)} ${n(-3.6 + g)}H${at(3.3)}C${at(3)} -9 ${at(4.1)} -10.4 ${at(3.9)} -12.6C${at(3.3)} -15 ${at(4.4)} -18 ${at(4.4)} -20Z`;
  const joint = hind
    ? line(
        `M${at(-3)} -11.2Q${at(-1.2)} -10.2 ${at(0.4)} -11`,
        k.skin.dark,
        1.1,
      )
    : line(
        `M${at(-1.6)} -10.6Q${at(0.6)} -9.4 ${at(2.4)} -10.8`,
        k.skin.dark,
        1.1,
      ) + oval(x + 0.2, -13, 2, 1.7, k.skin.light, 'opacity=".55"');
  const skin = far ? k.skin.far : "url(#leg)";
  const shade = `<rect x="${at(-8)}" y="-24" width="16" height="11.5" fill="${k.skin.dark}" opacity=".45"/>${far ? "" : joint}`;
  // The hoof: two toes, the near one over the other, flat on the ground.
  const toe = (from: number, to: number) =>
    `M${at(from + 0.5)} ${n(-5 + g)}H${at(to - 0.4)}C${at(to + 0.3)} ${n(-3.4 + g)} ${at(to + 0.9)} ${n(-1.6 + g)} ${at(to + 0.9)} ${n(-0.6 + g)}Q${at(to + 0.9)} ${g} ${at(to + 0.2)} ${g}H${at(from + 0.2)}Q${at(from - 0.5)} ${g} ${at(from - 0.4)} ${n(-0.8 + g)}Z`;
  const hoof = (d: string) =>
    path(d, far ? k.hoof.dark : "url(#hoof)") + line(d, k.ink, width * 0.9);
  return (
    form(`leg-${id}`, shape, skin, shade, k.ink, width) +
    hoof(toe(0.3, 3.7)) +
    hoof(toe(-3.7, 0.7)) +
    (far
      ? ""
      : line(
          `M${at(-2.7)} -3.6L${at(-3)} -1.9`,
          k.skin.light,
          0.9,
          'opacity=".6"',
        )) +
    fleece(
      {
        id: `cuff-${id}`,
        cx: x + (hind ? -0.3 : 0),
        cy: -17.6,
        rx: hind ? 6 : 5.2,
        ry: 3.6,
        puffs: 8,
        phase: 0.3,
        locks: 0.5,
        dim: far ? 0.3 : 0,
        width,
      },
      k,
    )
  );
}
export const legs = (k: SheepLook, width: number) =>
  LEGS.map((one) => leg(one, k, width)).join("");
