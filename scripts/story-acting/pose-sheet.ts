/**
 * Champions doing the story's gestures (story/comic/acting/gestures.ts), each
 * painted as a comic paints its still, on one sheet: a row a champion, a
 * column a gesture. The harness must be running
 * (`npx vite --config tests/visual/vite.config.ts`).
 *
 *   npx tsx scripts/story-acting/pose-sheet.ts out.png left tidefin,voltkit:moonlit-tea \
 *     rest,explain,offer
 *
 * Each as its still holds it, eased; PEAK=1 at its biggest moment.
 * ZOOM=4 px a rig unit; HAS=1 with a scroll under the near arm; SITS=1.
 */
import { writeFileSync } from "node:fs";
import { withPage } from "../champion-redesign/browser";

const [out, facing, who, does] = process.argv.slice(2);
if (!out || !facing || !who || !does)
  throw new Error("pose-sheet: <out.png> <facing> <who,…> <gesture,…>");
const client = `${process.cwd()}/apps/client/src/`;

const url = await withPage({ width: 900, height: 600 }, async (page) => {
  // (tsx names functions through a helper the page doesn't have.)
  await page.addInitScript("globalThis.__name = (f) => f");
  await page.goto("http://localhost:4179/", { waitUntil: "load" });
  return page.evaluate(
    async ({ client, facing, who, does, zoom, has, sits, peak }) => {
      const load = (path: string) =>
        import(/* @vite-ignore */ `/@fs${client}${path}`);
      const { ComicRigGame } = await load("story/comic/comic-rig-game.ts"),
        { poseKey } = await load("story/comic/comic-actors.ts"),
        { moodAt, toldFaces } = await load("story/comic/comic-timing.ts"),
        { ORDER_UNDER_ARM } = await load("story/comic/chapters/chapter-2.ts");
      if (peak) {
        // Nothing has eased yet: the page's own copy of the data says so.
        const { GESTURES } = await load("story/comic/acting/gestures.ts"),
          { BODY_LEFT } = await load("story/comic/acting/rest.ts");
        for (const gesture of Object.values<{
          eases?: number;
          body: Record<string, number>;
        }>(GESTURES)) {
          delete gesture.eases;
          for (const key in gesture.body) gesture.body[key] /= BODY_LEFT;
        }
      }
      // With the gesture's own face, as the comic's timing gives it.
      const asActed = (acts: object[]) => ({
        acts,
        mood: moodAt({ acts }, 1),
        faces: toldFaces({ acts }),
      });
      const rows = who.map((name: string) =>
        does.map((gesture: string) => {
          const [id, skin] = name.split(":");
          const [act, paw] = gesture.split("@");
          return {
            who: id,
            skin: skin ? { skin: `${id}-${skin}`, stage: 3 } : null,
            pose: sits ? "sit" : "idle",
            at: 1,
            facing,
            shell: false,
            ...(has ? { has: ORDER_UNDER_ARM } : {}),
            ...(act === "rest" ? {} : asActed([{ does: act, paw }])),
          };
        }),
      );
      const rigs = await ComicRigGame.boot(rows.flat(), zoom);
      const stills = await rigs.paintStills();
      const cell = { width: 110 * zoom, height: 118 * zoom },
        sheet = document.createElement("canvas");
      sheet.width = cell.width * does.length;
      sheet.height = cell.height * who.length;
      const c = sheet.getContext("2d")!;
      c.fillStyle = "#a9bacb";
      c.fillRect(0, 0, sheet.width, sheet.height);
      c.font = `${7 * zoom}px sans-serif`;
      rows.forEach((row: object[], y: number) =>
        row.forEach((order, x) => {
          const { canvas, picture } = stills.get(poseKey(order))!;
          c.save();
          c.translate(x * cell.width, y * cell.height);
          c.beginPath();
          c.rect(0, 0, cell.width, cell.height);
          c.clip();
          c.drawImage(
            canvas,
            cell.width / 2 + picture.left * zoom,
            cell.height * 0.75 + picture.top * zoom,
            (picture.right - picture.left) * zoom,
            (picture.bottom - picture.top) * zoom,
          );
          c.fillStyle = "#101014";
          c.fillText(`${who[y]} ${does[x]}`, 3 * zoom, 8 * zoom);
          c.restore();
        }),
      );
      rigs.destroy();
      return sheet.toDataURL("image/png");
    },
    {
      client,
      facing,
      who: who.split(","),
      does: does.split(","),
      zoom: Number(process.env.ZOOM ?? 3),
      has: process.env.HAS === "1",
      sits: process.env.SITS === "1",
      peak: process.env.PEAK === "1",
    },
  );
});
writeFileSync(out, Buffer.from(url.slice(url.indexOf(",") + 1), "base64"));
