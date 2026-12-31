/**
 * Plays a scene's lists a frame at a time, as the sticks and buttons a
 * player's phone would send: the others' straight to the Plaza's world, the
 * page's own player's through the client.
 */
import type { Page } from "@playwright/test";
import { viewAt } from "./camera";
import type { Actor, Deed, Place, Scene } from "./scene";
import { FPS } from "./view";

/** This near its goal somebody stands still; from SLOW on they slow down. */
const NEAR = 4;
const SLOW = 36;
type Spot = { x: number; y: number };
type Orders = {
  name: string;
  stick: Place;
  deeds: Deed[];
};

function toward(from: Spot, [x, y]: Place, pace: number): Place {
  const dx = x - from.x,
    dy = y - from.y,
    far = Math.hypot(dx, dy);
  if (far < NEAR) return [0, 0];
  const push = Math.min(pace, Math.max(0.12, far / SLOW)) / far;
  return [dx * push, dy * push];
}

/** The walk somebody is on at `t`, and what they start in this frame. */
function orders({ name, from, deeds }: Actor, at: Spot, t: number): Orders {
  const walk = deeds.findLast((d) => "walk" in d && d.at <= t);
  const [goal, pace] =
    walk && "walk" in walk ? [walk.walk, walk.pace ?? 1] : [from, 1];
  return {
    name,
    stick: toward(at, goal, pace),
    deeds: deeds.filter((d) => d.at > t - 1 / FPS + 1e-6 && d.at <= t + 1e-6),
  };
}

const spots = (page: Page, names: string[]): Promise<Spot[]> =>
  page.evaluate((names) => {
    const { bodyOf } = (window as any).__plazaWorld,
      world = (window as any).__plazaWorld;
    return ["local", ...names].map((key) => {
      const { x, y } = bodyOf.call(world, key);
      return { x, y };
    });
  }, names);

/** One frame of the scene, before it is stepped and drawn. */
export async function direct(page: Page, scene: Scene, t: number) {
  const [mine, ...theirs] = await spots(
    page,
    scene.others.map((a) => a.name),
  );
  const { middle, scale } = viewAt(scene.camera, t);
  const press = (when?: number) =>
    when !== undefined && when > t - 1 / FPS + 1e-6 && when <= t + 1e-6;
  await page.evaluate(
    ({ me, others, view, take, close }) => {
      const w = window as any,
        world = w.__plazaWorld,
        now = Date.now();
      w.__view = view;
      w.__stick = { x: me.stick[0], y: me.stick[1] };
      for (const d of me.deeds) if ("emote" in d) w.__myEmote(d.emote);
      for (const { name, stick, deeds } of others) {
        world.input(name, stick[0], stick[1]);
        for (const d of deeds) {
          if ("dash" in d) world.dash(name);
          if ("emote" in d) world.emote(name, d.emote, now);
        }
      }
      const button = (find: string) => {
        const b = document.querySelector<HTMLElement>(find);
        if (!b) throw new Error(`no ${find} to press`);
        b.click();
      };
      if (take) button("#pz-interact:not([hidden])");
      if (close) button('#pz-photo [data-ph="close"]');
    },
    {
      me: orders(scene.me, mine, t),
      others: scene.others.map((a, i) => orders(a, theirs[i], t)),
      // Canvas px are CSS px; the film's are twice as many.
      view: { x: middle[0], y: middle[1], z: scale / 2 },
      take: scene.photos?.some((p) => press(p.take)) ?? false,
      close: scene.photos?.some((p) => press(p.close)) ?? false,
    },
  );
}
