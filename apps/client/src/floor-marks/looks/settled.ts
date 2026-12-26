import { smoothstep } from "../../animation/fade-curves";
import type { MarkLook } from "../mark";
import { drawPatches, patchesOn } from "../patches";
import { WAYS, lay } from "../shapes";

/** What settles, and how much of it. */
interface Matter {
  name: string;
  life: number;
  pale: number;
  shade: number;
  /** Patches; on Low and with Reduce motion a third of them. */
  count: number;
}
/** Flecks to each patch, strewn between them. */
const FLECKS = 2;
/** The part of its life when its thin far patches go, and its near ones. */
const GOES = { far: { from: 0.3, to: 0.7 }, near: { from: 0.5, to: 1 } };

/** Matter lying on the floor in patches, gone from its far end inward. */
const settled = ({ name, life, count, ...tones }: Matter): MarkLook => ({
  life,
  paint(g, { x, y, r, angle, spread, seed, k, alpha, plain }) {
    const way = seed % WAYS,
      ground = { r, angle, spread },
      cut = `${name}:${Math.round(r)}:${angle.toFixed(2)}:${spread.toFixed(2)}:${way}`;
    const matter = () =>
      plain
        ? patchesOn(ground, way * 61, Math.ceil(count / 3))
        : [
            ...patchesOn(ground, way * 61, count),
            ...patchesOn(ground, way * 61 + 29, count * FLECKS, 0.3),
          ];
    for (const part of ["far", "near"] as const) {
      const left = plain
        ? 1
        : 1 - smoothstep(GOES[part].from, GOES[part].to, k);
      if (left <= 0.01) continue;
      lay(g, `${part}:${plain}:${cut}`, { x, y }, alpha * left, (g, a) =>
        drawPatches(
          g,
          matter().filter((p) => p.far > 0.5 === (part === "far")),
          tones,
          a,
        ),
      );
    }
  },
});

/** Rime where an icy breath went over the floor: it thaws from its far end. */
export const FROSTED = settled({
  name: "rime",
  life: 2.8,
  pale: 0xeef9ff,
  shade: 0x6fa3c4,
  count: 26,
});
/** Rice flour, knocked out of a mochi where a mallet came down. */
export const FLOURED = settled({
  name: "flour",
  life: 1.6,
  pale: 0xfff8ea,
  shade: 0xb59a80,
  count: 14,
});
