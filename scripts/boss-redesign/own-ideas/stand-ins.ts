// The ideas in their raids before they have rigs: each one's painting from the
// front, on the piece that carries the body, whichever way it faces. The
// battle's own shadow stays; every other piece is left empty.
import { canvas2d } from "../../../apps/client/src/app/canvas2d";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import type { BossDesigns } from "../../../apps/client/src/boss-redesign/registry";
import { LUMIWICK_A } from "../../../apps/client/src/boss-redesign/lumiwick/design-a";
import { PRISMELL_A } from "../../../apps/client/src/boss-redesign/prismell/design-a";
import { TWINS_A } from "../../../apps/client/src/boss-redesign/twins/design-a";
import { OWN_IDEAS } from "./list";
import { MIDDLE } from "./twins/jelly";

const SHADOWS = /^(ground|shade)/;
interface Carrier {
  /** The piece that carries the painting. */
  piece: RegExp;
  idea: string;
  /** Where the boss's floor spot is from that piece's joint, in its units. */
  down: number;
  /** Of the size it is painted at. */
  size: number;
}
/** The painting, made once and copied: the same picture serves every view. */
function once({ idea, down, size }: Carrier) {
  let painted: HTMLCanvasElement | undefined;
  return (ctx: Ctx) => {
    const { width, height } = ctx.canvas;
    if (painted?.width !== width || painted.height !== height) {
      painted = document.createElement("canvas");
      painted.width = width;
      painted.height = height;
      const own = canvas2d(painted, `${idea}: its one picture`);
      own.setTransform(ctx.getTransform());
      own.translate(0, down);
      own.scale(size, size);
      OWN_IDEAS[idea].paint(own, false);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(painted, 0, 0);
    ctx.restore();
  };
}
/** A page refuses a piece with nothing on it: a speck nobody can see. */
const unseen = (ctx: Ctx) => {
  ctx.fillStyle = "rgba(128,128,128,0.02)";
  ctx.fillRect(1, 1, 2, 2);
};
function carried(pieces: PieceSpec[], carriers: Carrier[]): PieceSpec[] {
  const pictures = carriers.map((c) => ({ ...c, paint: once(c) }));
  return pieces.map((piece): PieceSpec => {
    if (SHADOWS.test(piece.name)) return piece;
    const { name } = piece,
      picture = pictures.find((c) => c.piece.test(name));
    return picture
      ? {
          name,
          box: [
            -190 * picture.size,
            picture.down - 300 * picture.size,
            190 * picture.size,
            picture.down + 50 * picture.size,
          ],
          q: 2,
          whole: true,
          paint: picture.paint,
        }
      : { name, box: [0, 0, 4, 4], q: 1, paint: unseen };
  });
}
/** One boss wearing an idea, on the piece its body is drawn on. */
const worn = <Boss extends { pieces(): PieceSpec[] }>(
  boss: Boss,
  id: keyof BossDesigns,
  ...carriers: Carrier[]
): Partial<BossDesigns> => ({
  [id]: {
    ...boss,
    name: carriers.map((c) => c.idea).join(" + "),
    picture: undefined,
    pieces: () => carried(boss.pieces(), carriers),
  },
});
const prismell = (idea: string, size: number) =>
  worn(PRISMELL_A, "prismatail", { piece: /^body_/, idea, down: 0, size });
const lumiwick = (idea: string, size: number) =>
  // Its lantern's middle floats this far over the floor.
  worn(LUMIWICK_A, "emberwing", { piece: /^body_/, idea, down: 70, size });
const twins = (idea: string, size: number) => {
  // Each bell's own middle is what its rig hangs from.
  const down = MIDDLE * size;
  return worn(
    TWINS_A,
    "storm-twins",
    { piece: /^fz_bell_/, idea: `${idea}-fizz`, down, size },
    { piece: /^ck_bell_/, idea: `${idea}-crackle`, down, size },
  );
};
/** By the look's name raid-shot.ts is asked for. */
export const OWN_LOOKS: Record<string, Partial<BossDesigns>> = {
  "prismell-a": prismell("prismell-a", 0.84),
  "prismell-b": prismell("prismell-b", 0.86),
  "lumiwick-a": lumiwick("lumiwick-a", 0.82),
  "lumiwick-b": lumiwick("lumiwick-b", 0.82),
  "twins-a": twins("twins-a", 0.72),
  "twins-b": twins("twins-b", 0.72),
};
