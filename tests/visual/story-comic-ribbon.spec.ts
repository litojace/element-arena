import { expect, test } from "@playwright/test";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { openEmptyPage } from "./empty-page";

// The Storm Twins' ribbon is tied to the wires at their hems
// (chapters/chapter-7-twins.ts). A comic fits what a figure draws to its
// spot, so where its ends are can only be told from the pictures: the ribbon
// stopped short of Crackle in the air when the two became umbrellas.
const SRC = new URL("../../apps/client/src/", import.meta.url).pathname;
/** Panels as wide as a tablet's and a long phone's, over their height. */
const SHAPES = [1.9, 3.2];
/** How far off its wire an end may be, in the twin's heights: under its knob. */
const OFF = 0.035;

const ribbonOf = (actors: readonly ComicActor[]) =>
  actors.find((a) => a.who === "ribbon" && a.tied);
const tied = COMICS.filter((comic) =>
  comic.pages.some((page) => page.panels.some((p) => ribbonOf(p.actors))),
);

test("the comics with a tied ribbon are found", () => {
  expect(tied.length).toBeGreaterThan(3);
});

for (const comic of tied)
  test(`the ribbon of ${comic.id} ends at the twins' wires`, async ({
    page,
  }) => {
    await openEmptyPage(page);
    const ends = await page.evaluate(
      async ({ src, comic, shapes }) => {
        const [stage, rigGame, actors, width, ribbon, pose, twins] =
          await Promise.all(
            [
              "story/comic/comic-stage.ts",
              "story/comic/comic-rig-game.ts",
              "story/comic/comic-actors.ts",
              "story/comic/spot-width.ts",
              "story/comic/cast/storm-ribbon-rig.ts",
              "story/comic/cast/storm-twins-pose.ts",
              "boss-vector-twins.ts",
            ].map((file) => import(/* @vite-ignore */ `/@fs${src}${file}`)),
          );
        const you = { champion: "halcyra", skin: null };
        const game = await rigGame.ComicRigGame.boot(
          stage.ordersOf(comic, you),
          3,
        );
        const stills = await game.paintStills();
        const found: { where: string; off: number }[] = [];
        for (const { id, panels } of comic.pages)
          for (const panel of panels) {
            const of = (who: string) =>
              panel.actors.find((a: ComicActor) => a.who === who);
            if (!of("ribbon")?.tied) continue;
            for (const shape of shapes) {
              /** Where a point of a figure's own drawing is in the panel, in
               *  shares of its height; `wide` its width there, if its own. */
              const inPanel = (
                actor: ComicActor,
                order: unknown,
                point: { x: number; y: number },
              ) => {
                const { figure } = stills.get(actors.poseKey(order))!;
                const { spot } = actor;
                const scale = spot.height / (figure.bottom - figure.top);
                return {
                  x:
                    spot.x * shape +
                    (spot.aside ?? 0) * spot.height +
                    scale * (point.x - (figure.left + figure.right) / 2),
                  y: spot.bottom + scale * (figure.bottom - point.y),
                };
              };
              const orders = stage.ordersOf(
                { ...comic, pages: [{ id, panels: [panel] }] },
                you,
              );
              const orderOf = (who: string) =>
                orders.find((o: { who: string }) => o.who === who);
              const held = of("ribbon")!;
              const order = orderOf("ribbon");
              const time = actors.stillAt(order.at) / 1000;
              const line = ribbon.ribbonLine(
                held.mood === "happy" ? 1 : 0,
                time,
                1,
                ribbon.tiedEnds(order, time),
              );
              const long = width.spotWidth(held.spot, {
                width: 100 * shape,
                height: 100,
              })!;
              for (const [twin, who] of ["fizz", "crackle"].entries()) {
                const actor = of(who);
                // In the other's close-up, this one is past the picture.
                if (!actor) continue;
                const own = orderOf(who);
                const { yaw } = twins.twinTurn(
                  actors.ANGLE[own.facing],
                  undefined,
                  0,
                  0,
                  true,
                );
                const flat = pose.hemEnd(twin, time, { yaw });
                const tilt = ((own.tilt ?? 0) * Math.PI) / 180;
                const wire = inPanel(actor, own, {
                  x: flat.x * Math.cos(tilt) - flat.y * Math.sin(tilt),
                  y: flat.x * Math.sin(tilt) + flat.y * Math.cos(tilt),
                });
                const middle = inPanel(held, order, {
                  x: 0,
                  y: line[twin ? line.length - 1 : 0].y,
                });
                const x = middle.x + ((twin ? 1 : -1) * long) / 2;
                found.push({
                  where: `${id}, ${who}, ${shape} wide`,
                  off:
                    Math.hypot(x - wire.x, middle.y - wire.y) /
                    actor.spot.height,
                });
              }
            }
          }
        return found;
      },
      { src: SRC, comic, shapes: SHAPES },
    );
    expect(ends.length).toBeGreaterThan(0);
    expect(ends.filter(({ off }) => off > OFF)).toEqual([]);
  });
