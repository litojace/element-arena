import { smooth, type Pt } from "../../champion-redesign/kit";
import { clothFill, type Fabric } from "./fabric";
import { fold } from "./folds";
import type { Kit } from "./types";

/**
 * A flat silk ribbon that flies from a knot: it widens along its run, turns
 * once, and is cut to a swallowtail.
 */
const NOTCH = 4.4;
export function flying(
  k: Kit,
  name: string,
  run: readonly Pt[],
  [from, to]: readonly [number, number],
  cloth: Fabric,
) {
  const last = run.length - 1;
  const across = run.map(([x, y], i) => {
    const [ax, ay] = run[Math.max(0, i - 1)],
      [bx, by] = run[Math.min(last, i + 1)],
      long = Math.hypot(bx - ax, by - ay) || 1,
      half = (from + ((to - from) * i) / last) / 2;
    return {
      x,
      y,
      nx: (-(by - ay) / long) * half,
      ny: ((bx - ax) / long) * half,
    };
  });
  const one = across.map(({ x, y, nx, ny }): Pt => [x + nx, y + ny]),
    other = across.map(({ x, y, nx, ny }): Pt => [x - nx, y - ny]).reverse();
  const end = across[last],
    // The notch, a little way back up the ribbon.
    notch: Pt = [
      end.x - (end.ny / to) * 2 * NOTCH,
      end.y + (end.nx / to) * 2 * NOTCH,
    ];
  const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  const shape = `${smooth(one, false)}L${p(notch)}${smooth(other, false).replace("M", "L")}Z`;
  const [a, b] = [across[1], across[last - 1]];
  return k.form(
    shape,
    clothFill(k, name, cloth, [
      +(a.x + a.nx).toFixed(1),
      +(a.y + a.ny).toFixed(1),
      +(b.x - b.nx).toFixed(1),
      +(b.y - b.ny).toFixed(1),
    ]),
    fold(k, `${name}f`, run, to * 0.45, cloth, { depth: 0.6, crease: 0.9 }),
  );
}
