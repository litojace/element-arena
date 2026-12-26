// What a redesign costs a battle against today's drawing: the area its rig
// textures cover (art units², all parts, four views) and the size of the
// SVG behind them.
//   npx tsx scripts/champion-redesign/cost.ts [champion...]
// COST_PARTS=1 also prints which parts take the area.
// COST_SKIN=goldmend measures them in that skin, at its last stage, with both
// raised arms from the front: a worn arm shares its drawing with no other.
// COST_UNTAILORED=1 measures a tailored skin as it was drawn before.
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  partsFor,
  raisedKey,
  rigAssets,
  rigKey,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import {
  raisedDrawingsOf,
  useRedesign,
  type Redesign,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored/index";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";
import { withPage } from "./browser";
import { candidates } from "./candidates";

// What a costume will cost is asked before it is on (waiting.ts).
offerWaiting();

const [X, Y, W, H] = [-20, -40, 240, 250];
const DIRS: Facing[] = ["down", "left", "right", "up"];
const SKIN = process.env.COST_SKIN,
  UNTAILORED = process.env.COST_UNTAILORED;
const lookOf = (id: CharacterId) =>
  SKIN ? { skin: `${id}-${SKIN}`, stage: 3 } : null;

function drawings(id: CharacterId, design: Redesign | null) {
  useRedesign(id, design);
  if (UNTAILORED) previewUntailored(`${id}-${SKIN}`, true);
  // Only what the rig makes: some views show another's picture, mirrored.
  // (A set of its own: the shared ones outlive the design they were drawn in.)
  const suffix = skinSuffix(id, lookOf(id)),
    made = new Set(rigAssets(id, lookOf(id), [...DIRS]).map(({ key }) => key));
  const drawn = DIRS.flatMap((dir) => {
    const render = creatureSvgRenderer(id, dir, "normal", lookOf(id));
    const raised = creatureSvgRenderer(
      id,
      dir,
      "normal",
      lookOf(id),
      false,
      "raised",
    );
    const view = `${X} ${Y} ${W} ${H}`;
    return [
      ...partsFor(id)
        .filter((part) => made.has(rigKey(id, dir, part, suffix)))
        .map((part) => ({
          name: `${dir}.${part}`,
          svg: render(part, view),
        })),
      ...raisedDrawingsOf(id, dir)
        .filter((arm) => made.has(raisedKey(id, dir, arm, suffix)))
        .map((arm) => ({
          name: `${dir}.${arm} raised`,
          svg: raised(arm, view),
        })),
    ];
  });
  useRedesign(id, null);
  return drawn;
}

await withPage({ width: 400, height: 300, scale: 1 }, async (page) => {
  /** The box each drawing's ink fills, as areas. */
  const areas = (svgs: string[]) =>
    page.evaluate(
      async ([svgs, W, H]) => {
        const canvas = new OffscreenCanvas(W, H),
          g = canvas.getContext("2d", { willReadFrequently: true })!;
        const boxes: number[] = [];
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
          boxes.push(x1 > x0 ? (x1 - x0) * (y1 - y0) : 0);
        }
        return boxes;
      },
      [svgs, W, H] as const,
    );
  for (const id of (process.argv.length > 2
    ? process.argv.slice(2)
    : Object.keys(CHARACTERS)) as CharacterId[]) {
    for (const [label, d] of candidates(id)) {
      const drawn = drawings(id, d);
      const svgs = drawn.map(({ svg }) => svg);
      const nodes = svgs.reduce(
        (n, s) => n + (s.match(/<[a-z]/g)?.length ?? 0),
        0,
      );
      const kb = svgs.reduce((n, s) => n + s.length, 0) / 1024;
      const boxes = await areas(svgs);
      const total = boxes.reduce((a, b) => a + b, 0);
      console.log(
        id,
        label,
        total,
        `${kb.toFixed(0)} KB of SVG`,
        `${nodes} nodes`,
      );
      if (process.env.COST_PARTS)
        console.log(
          "  " +
            drawn
              .map(({ name }, i) => [name, boxes[i]] as const)
              .filter(([, box]) => box > +(process.env.MINBOX ?? 2500))
              .map((entry) => entry.join(" "))
              .join(", "),
        );
    }
  }
});
