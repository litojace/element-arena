/**
 * The storm as Coilworks' streets and roofs see it (chapter 7): the split
 * sky, the Conductor Ring on its rise far off, and the town's rooftops
 * against it. Every eye-level scene in town stands before this picture.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { bloom, type Ctx } from "./brush";
import { house, type House } from "./coilworks-houses";
import { ringFromAfar } from "./coilworks-machines";
import { COIL, powered, type Power } from "./coilworks-palette";
import { lightning, rainCurtains, skyDome, stormClouds } from "./coilworks-sky";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** The Ring in this sky: the middle of its deck's near edge, its width. */
export const SKY_RING = { x: W * 0.52, y: HY - 118, w: 330 } as const;

export function townSky(c: Ctx, power: Power) {
  skyDome(c, HY, "storm");
  stormClouds(c, HY, "storm");
  rainCurtains(c, HY * 0.5, HY + 20);
  lightning(c, 23, [2830, 90], [2960, HY - 40], {
    col: COIL.east,
    core: COIL.eastCore,
    w: 5,
  });
  lightning(c, 34, [690, 70], [590, HY - 40], {
    col: COIL.west,
    core: COIL.westCore,
    w: 5,
  });
  ringFromAfar(c, SKY_RING.x, SKY_RING.y, SKY_RING.w, 0.34);
  townRoofs(c, (h) => powered(power, h.side));
}

/** The town's rooftops along the horizon, `lit` where someone has power. */
export function townRoofs(c: Ctx, lit: (h: House) => boolean) {
  const roofs: House[] = [];
  for (let x = -20, k = 0; x < W + 60; x += 84 + (k % 3) * 9, k++)
    roofs.push({
      x,
      y: HY + 30 + (k % 2) * 14,
      s: 74 + (k % 4) * 7,
      floors: ([1, 2, 1, 2, 1] as const)[k % 5],
      roof: (["gable", "vault", "flat", "gable", "vault", "spool"] as const)[
        k % 6
      ],
      wall: (["slate", "plum", "teal", "rust"] as const)[k % 4],
      side: x < W / 2 ? "west" : "east",
      seed: 210 + k,
      far: 0.42,
    });
  for (const h of roofs) house(c, h, lit(h));
  bloom(c, W / 2, HY + 20, W * 0.7, 60, COIL.haze, 0.4);
  // Their feet go into wet air, so no scene's ground cuts them off straight.
  bloom(c, W / 2, HY + 46, W * 0.8, 44, COIL.haze, 0.95);
  c.fillStyle = `rgb(${COIL.cinder.join(",")})`;
  c.fillRect(0, HY + 40, W, H);
}
