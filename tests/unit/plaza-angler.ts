/** An angler to draw in the tests of the paws' work: a rig with the
 * champions' joints, and a canvas that notes what is drawn where. */
import type { CharacterId } from "@arena/shared";
import { restPose } from "../../apps/client/src/plaza/plaza-emote-moves";
import type { FigureLook } from "../../apps/client/src/plaza/plaza-figure";
import type { PlazaRig } from "../../apps/client/src/plaza/plaza-rig";
import { holdRod } from "../../apps/client/src/plaza/plaza-rod-hand";

type M = [number, number, number, number, number, number];
/** A canvas context that notes its transform at each picture and fill. */
export function recorder() {
  let m: M = [1, 0, 0, 1, 0, 0];
  const kept: M[] = [],
    calls: { what: string; m: M; args: any[] }[] = [];
  const by = ([a, b, c, d, e, f]: M) => {
    const [A, B, C, D, E, F] = m;
    m = [
      A * a + C * b,
      B * a + D * b,
      A * c + C * d,
      B * c + D * d,
      A * e + C * f + E,
      B * e + D * f + F,
    ];
  };
  const own: Record<string, any> = {
    save: () => kept.push(m),
    restore: () => (m = kept.pop()!),
    translate: (x: number, y: number) => by([1, 0, 0, 1, x, y]),
    scale: (x: number, y: number) => by([x, 0, 0, y, 0, 0]),
    rotate: (t: number) =>
      by([Math.cos(t), Math.sin(t), -Math.sin(t), Math.cos(t), 0, 0]),
    drawImage: (...args: any[]) => calls.push({ what: "image", m, args }),
    arc: (...args: any[]) => calls.push({ what: "arc", m, args }),
  };
  const g = new Proxy(own, {
    get: (o, k: string) => o[k] ?? (() => {}),
    set: () => true,
  }) as unknown as CanvasRenderingContext2D;
  return { g, calls };
}
export const on = ([a, b, c, d, e, f]: M, x: number, y: number) => ({
  x: a * x + c * y + e,
  y: b * x + d * y + f,
});

/** A rig of a few parts with the arm's joint where the champions have it. */
export function lookOf(id: CharacterId, face: number): FigureLook {
  const box = { ix: 0, iy: 0, bx: 0, by: 0, bw: 200, bh: 202 },
    part = (name: string, jx = 69.9) => ({
      ...box,
      part: name,
      image: { name },
      iw: 200,
      ih: 202,
      jx,
      jy: 129,
    }),
    pose = restPose();
  holdRod(id, pose, 0);
  return {
    time: 0,
    sprite: {} as CanvasImageSource,
    rig: {
      rig: {
        id,
        view: "down",
        ready: true,
        parts: [part("wings"), part("body"), part("armL"), part("armR", 130.1)],
        shadow: { cx: 100, cy: 176, rx: 40, ry: 8 },
        mirrorArms: false,
      } as unknown as PlazaRig,
      pose,
    },
    x: 300,
    feet: 500,
    face,
    rot: 0,
    sq: 0,
    seen: 1,
  };
}
