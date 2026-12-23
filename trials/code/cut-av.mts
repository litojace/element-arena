import { writeFileSync, mkdirSync } from "node:fs";
import { withPage, HARNESS } from "/home/user/element-arena/scripts/boss-redesign/browser.ts";
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const STORY = `/@fs/home/user/element-arena/apps/client/src/story/comic/`;
const M: any[] = [["idle",0.55],["idle",1.6],["idle",.55,"happy"],["victory",0.5],["victory",0.9],["victory",1.3]];
const orders = M.map(([pose, at, mood]) => ({ champion: "glacelle", skin: null, pose, at, facing: "down", shell: false, mood }));
await withPage({ width: 844, height: 390 }, async (page: any) => {
  await page.goto(HARNESS + "/", { waitUntil: "load" });
  const r = await page.evaluate(async ([story, orders]: any) => {
    const [{ ComicRigGame }, { poseKey }] = await Promise.all([import(story + "comic-rig-game.ts"), import(story + "comic-actors.ts")]);
    const g = await ComicRigGame.boot(orders, 6); const s = g.paintStills();
    return orders.map((o: any) => { const { canvas, box } = s.get(poseKey(o)); return { url: canvas.toDataURL(), box }; });
  }, [STORY, orders]);
  r.forEach((x: any, i: number) => { writeFileSync(out + "/g" + i + ".png", Buffer.from(x.url.split(",")[1], "base64")); console.log(i, JSON.stringify(x.box)); });
});
