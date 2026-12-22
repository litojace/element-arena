// What a redesign costs a battle against today's drawing: the area its rig
// textures cover (art units², all parts, four views) and the size of the
// SVG behind them.
//   npx tsx scripts/champion-redesign/cost.ts
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Facing } from "../../apps/client/src/animation/controller";
import { partsFor } from "../../apps/client/src/animation/assets";
import { REDESIGNS } from "../../apps/client/src/champion-redesign/index";
import {
  useRedesign,
  type Redesign,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { withPage } from "./browser";

const [X, Y, W, H] = [-20, -40, 240, 250];
const DIRS: Facing[] = ["down", "left", "right", "up"];

function drawings(id: CharacterId, design: Redesign | null) {
  useRedesign(id, design);
  const svgs = DIRS.flatMap((dir) => {
    const render = creatureSvgRenderer(id, dir, "normal", null);
    return partsFor(id).map((part) => render(part, `${X} ${Y} ${W} ${H}`));
  });
  useRedesign(id, null);
  return svgs;
}

await withPage({ width: 400, height: 300, scale: 1 }, async (page) => {
  /** The box each drawing's ink fills, as an area. */
  const area = (svgs: string[]) =>
    page.evaluate(
      async ([svgs, W, H]) => {
        const canvas = new OffscreenCanvas(W, H),
          g = canvas.getContext("2d", { willReadFrequently: true })!;
        let total = 0;
        for (const svg of svgs) {
          const image = new Image(W, H);
          image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
          await image.decode();
          g.clearRect(0, 0, W, H);
          g.drawImage(image, 0, 0, W, H);
          const { data } = g.getImageData(0, 0, W, H);
          let [x0, y0, x1, y1] = [W, H, 0, 0];
          for (let i = 3; i < data.length; i += 4)
            if (data[i]) {
              const x = ((i - 3) / 4) % W,
                y = Math.floor((i - 3) / 4 / W);
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x + 1);
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y + 1);
            }
          if (x1 > x0) total += (x1 - x0) * (y1 - y0);
        }
        return total;
      },
      [svgs, W, H] as const,
    );
  for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
    const design = REDESIGNS[id];
    for (const [label, d] of [
      ["today", null],
      ["new", design],
    ] as const) {
      if (d === undefined) continue;
      const svgs = drawings(id, d);
      const kb = svgs.reduce((n, s) => n + s.length, 0) / 1024;
      console.log(id, label, await area(svgs), `${kb.toFixed(0)} KB of SVG`);
    }
  }
});
