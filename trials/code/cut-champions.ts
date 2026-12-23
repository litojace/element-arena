import { writeFileSync, mkdirSync } from "node:fs";
import { withPage, openBlank, HARNESS } from "../boss-redesign/browser";
const [, , out] = process.argv; mkdirSync(out, { recursive: true });
const STORY = `/@fs${process.cwd()}/apps/client/src/story/comic/`;
const M: [string, number, string][] = [0.55,0.75,0.95,1.35,1.6,1.9].map((t) => ["idle", t, "down"]);
await withPage({ width: 844, height: 390 }, async (page) => {
  await page.goto(HARNESS + "/", { waitUntil: "load" });
  const orders = [["halcyra","halcyra-starfletch"],["auralynx","auralynx-celestial-sage"]].flatMap(([champion, skin]) => M.map(([pose, at, facing]) => ({ champion, skin: { skin }, pose, at, facing, shell: false })));
  const r = await page.evaluate(async ([story, orders]: any) => {
    const [{ ComicRigGame }, { poseKey }] = await Promise.all([import(`${story}comic-rig-game.ts`), import(`${story}comic-actors.ts`)]);
    const g = await ComicRigGame.boot(orders, 4); const s = g.paintStills();
    return orders.map((o: any) => { const { canvas, box } = s.get(poseKey(o)); return { url: canvas.toDataURL(), box }; });
  }, [STORY, orders] as any);
  r.forEach((x: any, i: number) => { const o = orders[i]; writeFileSync(`${out}/${o.champion}-${i % M.length}.png`, Buffer.from(x.url.split(",")[1], "base64")); console.log(o.champion, i % M.length, JSON.stringify(x.box)); });
});
