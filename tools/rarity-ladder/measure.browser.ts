/** What each entrance and victory paints: how wide and tall, how much of it at
 *  once, how bright, and what it costs to draw. Runs in the harness's page. */
import { fighterMoveMs } from "../../apps/client/src/lobby/fighter-move";
import { drawCollectionEntrance, drawCollectionVictory, playCollectionEntrance } from "../../apps/client/src/skins/collection-fx";
import { canvasGraphics } from "../../apps/client/src/skins/fx-canvas";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { drawAnyParticle, stepParticle } from "../../apps/client/src/skins/skin-fx";

const W = 420, H = 300, FEET = 240, FRAME = 1 / 30;
const COURT = [70, 80, 104];
export function measure(slot: "entrance" | "victory", id: string, own: boolean) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const real = c.getContext("2d", { willReadFrequently: true })!;
  let fills = 0, points = 0;
  const ctx = new Proxy(real, {
    get(o: any, k) {
      const v = o[k];
      if (typeof v !== "function") return v;
      return (...a: any[]) => {
        if (/^(fill|stroke|fillRect|strokeRect|drawImage)$/.test(String(k))) fills++;
        if (/To$|^arc$|^ellipse$|^rect$/.test(String(k))) points++;
        return v.apply(o, a);
      };
    },
    set(o: any, k, v) { o[k] = v; return true; },
  });
  const g = canvasGraphics(ctx) as any;
  const scene = own ? ownScene(slot, id) : undefined;
  const seconds = scene ? scene.length : fighterMoveMs(slot === "entrance" ? "wave" : "victory", id) / 1000;
  let parts: any[] = [];
  const emit = (p: any) => void parts.push({ ...p, age: 0 });
  if (!scene && slot === "entrance") playCollectionEntrance(emit, id, 0, 0, 1);
  const frames: any[] = [];
  let ms = 0;
  for (let i = 0; i * FRAME < seconds + (scene ? 0 : 0.8); i++) {
    const t = i * FRAME;
    real.setTransform(1, 0, 0, 1, 0, 0); real.clearRect(0, 0, W, H); real.translate(W / 2, FEET);
    fills = points = 0;
    const began = performance.now();
    if (t < seconds) {
      if (scene) scene.draw(g, g, t, 0.375, false);
      else if (slot === "entrance") drawCollectionEntrance(g, id, 0, 0, 1, t, g);
      else drawCollectionVictory(g, g, emit, (r: number, dt: number) => Math.random() < r * dt, id, 0, 0, 1, t, FRAME, i === 0);
    }
    for (const p of parts) stepParticle(p, FRAME);
    parts = parts.filter((p) => p.age < p.life);
    for (const p of parts) drawAnyParticle(g, p, 1 - p.age / p.life);
    ms += performance.now() - began;
    const { data } = real.getImageData(0, 0, W, H);
    let ink = 0, light = 0, l = W, r = 0, top = H, bottom = 0;
    for (let k = 0; k < data.length; k += 4) {
      const a = data[k + 3] / 255;
      if (a < 0.12) continue;
      ink += a;
      light += (Math.abs(data[k] - COURT[0]) + Math.abs(data[k + 1] - COURT[1]) + Math.abs(data[k + 2] - COURT[2])) / 765 * a;
      const x = (k >> 2) % W, y = Math.floor((k >> 2) / W);
      if (x < l) l = x; if (x > r) r = x; if (y < top) top = y; if (y > bottom) bottom = y;
    }
    frames.push({ t, ink, light, w: Math.max(0, r - l), h: Math.max(0, FEET - top), fills, points });
  }
  const max = (k: string) => Math.max(...frames.map((f) => f[k]));
  const best = frames.reduce((a, b) => (b.ink > a.ink ? b : a));
  const sorted = frames.map((f) => f.ink).sort((a, b) => b - a);
  return { id, slot, seconds: +seconds.toFixed(2), w: max("w"), h: max("h"), ink: Math.round(best.ink), at: +best.t.toFixed(2),
    held: Math.round(sorted[Math.floor(sorted.length / 2)]), light: Math.round(max("light")), fills: max("fills"), points: max("points"), ms: +(ms / frames.length).toFixed(2) };
}
