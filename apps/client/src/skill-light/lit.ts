import type { FxKit } from "../fx-kits";
import type { LastingFx } from "../skill-fx/move";
import { beamFlash, flash } from "./flashes";
import { withLamp } from "./lamp";
import type { MoveLight } from "./move-light";
import { MOVE_LIGHTS } from "./move-lights";
import { channel, flight, lasting, zone } from "./steady";

/**
 * Moves with their light (move-lights.ts) laid under and behind what they
 * draw. The drawings themselves know nothing of it.
 */
export function lit(kit: Required<FxKit>): Required<FxKit> {
  return {
    ...kit,
    projectile: each(kit.projectile, (draw, light) => (g, pr, now) => {
      draw(g, pr, now);
      withLamp(
        g.scene,
        light.source,
        pr.color,
        (lamp) => flight(g.scene, lamp, light, pr),
        pr.owner,
      );
    }),
    zone: each(kit.zone, (draw, light) => (g, z, progress, now) => {
      draw(g, z, progress, now);
      withLamp(
        g.scene,
        light.source,
        z.color,
        (lamp) => zone(g.scene, lamp, light, z, progress),
        z.owner,
      );
    }),
    channel: each(
      kit.channel,
      (draw, light) => (g, a, x, y, way, c, now, at) => {
        draw(g, a, x, y, way, c, now, at);
        withLamp(
          g.scene,
          light.source,
          c,
          (lamp) =>
            channel(g.scene, lamp, light, a, { x, y }, way, at?.id ?? ""),
          at?.id,
        );
      },
    ),
    cast: each(
      kit.cast,
      (draw, light) => (scene, a, x, y, way, c, shot, at) => {
        draw(scene, a, x, y, way, c, shot, at);
        withLamp(
          scene,
          light.source,
          c,
          (lamp) =>
            flash(
              lamp,
              light.cast,
              shot,
              a.radius,
              way,
              // What runs out stays where it began; the rest goes with its caster.
              () => (light.cast?.runs ? { x, y } : (at?.() ?? { x, y })),
              true,
            ),
          at?.id,
        );
      },
    ),
    impact: each(kit.impact, (draw, light) => (scene, a, x, y, c, shot, at) => {
      draw(scene, a, x, y, c, shot, at);
      withLamp(
        scene,
        light.source,
        c,
        (lamp) =>
          flash(lamp, light.impact, shot, a.radius, 0, () => ({ x, y })),
        at?.id,
      );
    }),
    beam: each(
      kit.beam,
      (draw, light) => (scene, a, x, y, tx, ty, c, shot, at) => {
        draw(scene, a, x, y, tx, ty, c, shot, at);
        withLamp(
          scene,
          light.source,
          c,
          (lamp) =>
            beamFlash(lamp, light.beam, shot, { x, y }, { x: tx, y: ty }),
          at?.id,
        );
      },
    ),
  };
}

/** The same for what lasts on its caster, by ability id. */
export const litLasting = (draws: Readonly<Record<string, LastingFx>>) =>
  each<LastingFx>(draws, (draw, light) => (scene, on) => {
    draw(scene, on);
    withLamp(
      scene,
      light.source,
      on.color,
      (lamp) => lasting(scene, lamp, light, on),
      on.id,
    );
  });

/** Each move that has a light, wrapped; the others as they are. */
const each = <Draw>(
  draws: Readonly<Record<string, Draw>>,
  wrap: (draw: Draw, light: MoveLight) => Draw,
): Record<string, Draw> =>
  Object.fromEntries(
    Object.entries(draws).map(([id, draw]) => {
      const light = MOVE_LIGHTS[id];
      return [id, light ? wrap(draw, light) : draw];
    }),
  );
