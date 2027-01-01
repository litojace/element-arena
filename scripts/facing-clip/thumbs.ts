import type { Page } from "@playwright/test";
import { FPS } from "./options";

type Point = { x: number; y: number };

/** Two thumbs on the touch controls: one walks, the other attacks. */
async function hands(page: Page) {
  const cdp = await page.context().newCDPSession(page),
    middle = async (selector: string): Promise<Point> => {
      const box = (await page.locator(selector).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    },
    stick = await middle(".touch-pad .joystick"),
    fire = await middle('.touch-buttons [data-action="attack"]');
  let walk = { x: 0, y: 0 },
    attacks = false;
  const thumb = () => ({ x: stick.x + walk.x, y: stick.y + walk.y, id: 1 }),
    finger = { ...fire, id: 2 },
    send = (type: string, touchPoints: unknown[]) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints } as never),
    down = () => [thumb(), ...(attacks ? [finger] : [])];
  await send("touchStart", down());
  return {
    /** Walks along `way` (radians, 0 to the right). */
    async walk(way: number) {
      walk = { x: 50 * Math.cos(way), y: 50 * Math.sin(way) };
      await send("touchMove", down());
    },
    /** A tap on skill `slot` (3: the ultimate), on for a call and off for one. */
    async cast(slot: number, on: boolean) {
      const button = {
        ...(await middle(`.touch-buttons [data-skill="${slot}"]`)),
        id: 3,
      };
      await (on
        ? send("touchStart", [thumb(), button])
        : send("touchEnd", [button]));
    },
    async attack(on: boolean) {
      attacks = on;
      // A "touchEnd" lists the points that lift.
      await (on ? send("touchStart", down()) : send("touchEnd", [finger]));
    },
  };
}

/** Walks right for 2 s, then left, and so on; holds the attack, which aims at
 *  the nearest foe by itself (or, `peaceful`, never attacks). */
export async function toAndFro(page: Page, peaceful = false) {
  const { walk, attack } = await hands(page),
    leg = 2 * FPS;
  if (!peaceful) await attack(true);
  return async (frame: number) => {
    if (frame % leg === 0) await walk((frame / leg) % 2 === 0 ? 0 : Math.PI);
  };
}

/** Runs left, and taps the attack every `tap` seconds, or holds it (0). */
export async function runAway(page: Page, tap: number) {
  const { walk, attack } = await hands(page),
    every = Math.round(tap * FPS);
  return async (frame: number) => {
    if (!frame) await walk(Math.PI);
    if (!every) {
      if (frame === 5) await attack(true);
      return;
    }
    if (frame % every === 5) await attack(true);
    if (frame % every === 8) await attack(false);
  };
}

/** Goes round a foe who stands to the right, `turn` radians a second, the
 *  attack held. */
export async function goRound(page: Page, turn: number) {
  const { walk, attack } = await hands(page);
  await attack(true);
  return async (frame: number) => walk(-Math.PI / 2 + (frame / FPS) * turn);
}

/** Runs left and casts the three skills and the ultimate in turn. */
export async function runAndCast(page: Page) {
  const { walk, cast } = await hands(page),
    every = Math.round(0.75 * FPS);
  return async (frame: number) => {
    if (!frame) await walk(Math.PI);
    const slot = Math.floor(frame / every);
    if (slot > 3) return;
    if (frame % every === 4) await cast(slot, true);
    if (frame % every === 7) await cast(slot, false);
  };
}
