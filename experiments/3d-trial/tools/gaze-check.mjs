// Fails when his face points at the sky: measures how far the muzzle is above
// level, standing, running and throwing, in the played game.
//   node tools/gaze-check.mjs [a|b]
import { launch, serve } from "./stills.mjs";

/** Degrees above level that each may average, and reach for a moment. */
const LIMITS = {
  standing: [2, 5],
  running: [2, 7],
  throwing: [4, 14],
  "running and throwing": [4, 14],
};
const web = await serve(),
  browser = await launch();
let bad = 0;
for (const hero of process.argv[2] ? [process.argv[2]] : ["a", "b"]) {
  const page = await browser.newPage({ viewport: { width: 320, height: 160 } });
  await page.goto(`${web.url}/index.html?by-hand&hero=${hero}`);
  await page.waitForFunction("window.trial?.ready", null, { timeout: 90000 });
  const seen = await page.evaluate(() => {
    const { game, step, push } = window.trial;
    const bone = game.hero.model.bones.get("head");
    let skin;
    game.hero.model.root.traverse((o) => (skin ??= o.isSkinnedMesh ? o : undefined));
    const rest = skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(bone)];
    // At rest he faces +z: where that direction has gone, as degrees above level.
    const pitch = () => {
      const e = bone.matrixWorld.clone().multiply(rest).elements;
      return (Math.atan2(e[9], Math.hypot(e[8], e[10])) * 180) / Math.PI;
    };
    const watch = (seconds, before = () => {}) => {
      const all = [];
      before();
      for (let t = 0; t < seconds; t += 1 / 60) {
        step(1 / 60);
        all.push(pitch());
      }
      return { mean: all.reduce((a, b) => a + b) / all.length, top: Math.max(...all), low: Math.min(...all) };
    };
    const out = {};
    watch(1);
    out.standing = watch(3);
    out.throwing = watch(0.6, () => game.use("dart"));
    push.y = 1;
    watch(0.5);
    out.running = watch(1.2);
    push.y = -1;
    watch(0.5);
    out["running and throwing"] = watch(0.6, () => game.use("dart"));
    return out;
  });
  for (const [what, m] of Object.entries(seen)) {
    const [mean, top] = LIMITS[what],
      ok = m.mean <= mean && m.top <= top && m.mean > -14;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${hero} ${what}: ${m.mean.toFixed(1)}° above level on average, ${m.low.toFixed(1)}° to ${m.top.toFixed(1)}°`);
  }
  await page.close();
}
await browser.close();
web.close();
process.exitCode = bad ? 1 : 0;
