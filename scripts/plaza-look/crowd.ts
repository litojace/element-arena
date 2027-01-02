// Other players in the harness's Plaza, for pictures of it: they join its
// server as real visitors and walk their beats by the stick, so they collide,
// pass behind things and sort by depth as players do.
import type { Page } from "@playwright/test";

export interface Walker {
  character: string;
  name: string;
  /** Where they walk to and fro; one point alone: they stand there. */
  beat: readonly (readonly [number, number])[];
  /** They walk it once and stay at its end. */
  once?: boolean;
}

export async function bringCrowd(page: Page, crowd: readonly Walker[]) {
  await page.evaluate((crowd) => {
    const w = window as any,
      world = w.__plazaWorld;
    clearInterval(w.__crowdSteering);
    const walkers = crowd.map((c, i) => {
      const key = `crowd-${i}`;
      if (!world.bodyOf(key))
        world.join(key, `acct-${key}`, {
          name: c.name,
          title: null,
          titleColor: null,
          level: 9 + i * 4,
          character: c.character,
          skin: null,
        });
      const [x, y] = c.beat[0];
      Object.assign(world.bodyOf(key), { x, y, vx: 0, vy: 0 });
      return {
        key,
        beat: c.beat,
        once: c.once,
        next: Math.min(1, c.beat.length - 1),
      };
    });
    w.__crowdSteering = setInterval(() => {
      for (const k of walkers) {
        const b = world.bodyOf(k.key),
          [x, y] = k.beat[k.next],
          far = Math.hypot(x - b.x, y - b.y);
        if (far < 18) {
          k.next = k.once
            ? Math.min(k.next + 1, k.beat.length - 1)
            : (k.next + 1) % k.beat.length;
          world.input(k.key, 0, 0);
        } else world.input(k.key, (x - b.x) / far, (y - b.y) / far);
      }
    }, 100);
  }, crowd);
}
