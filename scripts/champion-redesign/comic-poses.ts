// The new bodies in the story comic's own pose painter (comic-rig-game.ts):
// a sheet of its poses for each champion, whole, as the panels cut them.
// Needs the visual harness running:
//   npx vite --config tests/visual/vite.config.ts
//   npx tsx scripts/champion-redesign/comic-poses.ts <outDir> [champion,champion,…]
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import { withPage } from "./browser";
import { saveSheet } from "./sheet";

const HARNESS = process.env.HARNESS ?? "http://localhost:4179/";
const STORY = `/@fs${process.cwd()}/apps/client/src/story/comic/`;
/**
 * Every kind of move a panel can ask for, at its fullest, and at a moment
 * every champion is in sight: Shadopus and Duskveil vanish as they celebrate.
 */
const MOVES: [PoseOrder["pose"], number, PoseOrder["facing"]][] = [
  ["idle", 0.3, "down"],
  ["wave", 0.9, "down"],
  ["victory", 1.9, "down"],
  ["hurt", 0.15, "down"],
  ["basic", 0.2, "right"],
  ["skill0", 0.3, "left"],
  ["skill3", 0.35, "down"],
  ["idle", 0.3, "up"],
  ["sit", 1, "down"],
  ["sit", 1, "right"],
  ["sit", 1, "up"],
];
const [, , out, only] = process.argv;
const ids = (only?.split(",") ?? Object.keys(POLISHED)) as CharacterId[];

await withPage({ width: 844, height: 390 }, async (page) => {
  await page.addInitScript(() => {
    (window as { __redesign?: string }).__redesign = "polished";
  });
  await page.goto(HARNESS, { waitUntil: "load" });
  for (const id of ids) {
    const orders: PoseOrder[] = MOVES.map(([pose, at, facing]) => ({
      who: id,
      skin: null,
      pose,
      at,
      facing,
      shell: false,
    }));
    if (id === "terradon") orders.push({ ...orders[0], shell: true });
    const poses = await page.evaluate(
      async ([story, orders]) => {
        const [{ ComicRigGame }, { poseKey }] = await Promise.all([
          import(/* @vite-ignore */ `${story}comic-rig-game.ts`),
          import(/* @vite-ignore */ `${story}comic-actors.ts`),
        ]);
        const game = await ComicRigGame.boot(orders, 3);
        const stills = game.paintStills();
        return orders.map(
          (order) => stills.get(poseKey(order)).canvas.toDataURL() as string,
        );
      },
      [STORY, orders] as const,
    );
    await saveSheet(
      `${out}/comic-${id}.png`,
      `<h1>${CHARACTERS[id].name} in the story comic's poses</h1><div class="row">${poses
        .map(
          (image, i) =>
            `<div><figure style="width:190px;height:230px"><img src="${image}"></figure>${orders[i].shell ? "shell" : `${orders[i].pose}, ${orders[i].facing}`}</div>`,
        )
        .join("")}</div>`,
      "img{width:100%;height:100%;object-fit:contain}",
    );
  }
});
