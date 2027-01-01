/** An angler to draw in the tests of the paws' work: a rig with the
 * champions' joints, and a canvas that notes what is drawn where. */
import type { CharacterId } from "@arena/shared";
import { risingArms } from "../../apps/client/src/animation/assets";
import { plazaDesign, type Arm } from "../../apps/client/src/plaza/plaza-arms";
import { restPose } from "../../apps/client/src/plaza/plaza-emote-moves";
import type { FigureLook } from "../../apps/client/src/plaza/plaza-figure";
import type { PlazaRig } from "../../apps/client/src/plaza/plaza-rig";
import { holdRod } from "../../apps/client/src/plaza/plaza-rod-hand";
import { hasPaw } from "../../apps/client/src/skins/tailored/hand-size";

// Node has none; what is drawn with it is not looked at here.
globalThis.Path2D ??= class {} as unknown as typeof Path2D;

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

/** The arms' joints on the art, and a paw hanging below each; a fin, a
 *  tentacle or a wing reaches out from there instead. */
const JOINT = { armL: 69.9, armR: 130.1 } as const,
  PAW_Y = 153,
  REACH = { out: 26, y: 143 };

/** A rig of a few parts with the arms' joints where the champions have them,
 *  its paws painted (plaza-hands-paint.ts). `oneWay`: a robe that is never
 *  mirrored (plaza-one-way.ts). */
export function lookOf(
  id: CharacterId,
  face: number,
  { oneWay = false, hands = true } = {},
): FigureLook {
  const whole = { ix: 0, iy: 0, iw: 200, ih: 202 },
    part = (name: string, jx: number = JOINT.armL) => ({
      ...whole,
      part: name,
      arm: name in JOINT ? name : undefined,
      image: { name },
      bx: 0,
      by: 0,
      bw: 200,
      bh: 202,
      jx,
      jy: 129,
    }),
    hand = (arm: Arm) => ({
      ...whole,
      image: { name: `${arm} empty` },
      // (Its own drawing, or the other arm's turned round.)
      raised: risingArms(id, "down").length > 0,
      paw: hasPaw(id)
        ? { x: JOINT[arm], y: PAW_Y }
        : {
            x: JOINT[arm] + (arm === "armR" ? REACH.out : -REACH.out),
            y: REACH.y,
          },
      bare: { x: 0, y: 0 },
      mitt: hasPaw(id)
        ? {
            image: { name: `${arm} mitt` },
            half: 11,
            size: 1,
            join: null,
            colours: { ink: "#000" },
          }
        : null,
    }),
    rig = {
      id,
      suffix: "",
      view: "down",
      ready: true,
      oneWay,
      redesign: plazaDesign(id),
      parts: [
        part("wings"),
        part("body"),
        part("armL"),
        part("armR", JOINT.armR),
      ],
      raisedDrawn: { armL: false, armR: false },
      mirrorArms: false,
      hands: hands ? { armL: hand("armL"), armR: hand("armR") } : undefined,
    } as unknown as PlazaRig,
    pose = restPose();
  holdRod(rig, pose, 0);
  return {
    time: 0,
    sprite: {} as CanvasImageSource,
    rig: { rig, pose },
    x: 300,
    feet: 500,
    face,
    rot: 0,
    sq: 0,
    seen: 1,
  };
}
/** The picture a call drew; "" for an arc. */
export const nameOf = (call: { args: any[] }): string =>
  call.args[0].name ?? "";
