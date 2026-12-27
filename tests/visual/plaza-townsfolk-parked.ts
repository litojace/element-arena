import { expect, type Page } from "@playwright/test";

/** Where the Plaza's townsfolk wait: a corner no test looks at. */
const CORNER = { x: 600, y: 1400 };

/**
 * Sends the Plaza's townsfolk to a corner, to stay there: they wander, and one
 * who happens by stands in front of what a test looks at. Resolves once nobody
 * but you is drawn within `room` px of `at`.
 */
export async function parkTownsfolk(
  page: Page,
  at: { x: number; y: number },
  room = 200,
) {
  await expect
    .poll(
      () =>
        page.evaluate(
          ({ corner, at, room }) => {
            const w = window as any,
              folk = w.__plazaWorld.copies.get(1)?.folk ?? [];
            for (const f of folk) {
              f.body.x = f.tx = corner.x;
              f.body.y = f.ty = corner.y;
              f.wait = 600;
            }
            return (
              folk.length > 0 &&
              ![...w.__plaza.others.values()].some(
                (o: any) => Math.hypot(o.x - at.x, o.y - at.y) < room,
              )
            );
          },
          { corner: CORNER, at, room },
        ),
      { message: "the townsfolk out of the way" },
    )
    .toBe(true);
}
