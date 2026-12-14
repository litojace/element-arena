import { describe, expect, it } from "vitest";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { stageKit } from "../../apps/client/src/skins/goldmend-kit";
import {
  wingEdge,
  wingLayout,
} from "../../apps/client/src/skins/goldmend-wings";
import {
  headBottom,
  headOutline,
  headSpan,
} from "../../apps/client/src/skins/head-fit";
import { HEAD } from "../../apps/client/src/skins/skin-art";

// A Goldmend's wings grow from the back, never the head (owner, 14 Dec:
// "phải chắc chắn rằng đc mọc ra từ sau lưng chứ ko phải từ phần đầu").
// Draft 5 rooted them at the cut's top less a few units, which on the
// big-headed champions (Voltkit, Terradon, Duskveil) is inside the head:
// from behind they fanned out of the skull. Every champion, every view.
const VIEWS = ["down", "left", "right", "up"] as const;
const kitFor = (id: CharacterId, dir: (typeof VIEWS)[number]) =>
  stageKit(id, dir, HEAD[id][dir], []);

describe("Goldmend wings grow from the back", () => {
  it("root every visible wing on the upper back, below the head", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const k = kitFor(id, dir);
        const bottom = headBottom(k);
        for (const pl of wingLayout(k)) {
          if (pl.which === "far") continue;
          const where = `${id} ${dir} ${pl.which} root y ${pl.y}`;
          expect(pl.y, `${where}: below the head (${bottom})`).toBeGreaterThan(
            bottom,
          );
          expect(pl.y, `${where}: on the upper torso`).toBeLessThanOrEqual(
            (k.T + k.B) / 2,
          );
        }
      }
  });

  it("from behind, keep the head clear: no wing edge crosses it", () => {
    for (const id of FIGHTER_IDS) {
      const k = kitFor(id, "up");
      const o = headOutline(k),
        bottom = headBottom(k);
      for (const pl of wingLayout(k))
        for (const [x, y] of wingEdge(pl)) {
          if (y < o.top || y > bottom) continue;
          const [l, r] = headSpan(k, y);
          expect(
            x < l || x > r,
            `${id} up: wing edge at ${x.toFixed(1)},${y.toFixed(1)} inside the head (${l}..${r})`,
          ).toBe(true);
        }
    }
  });
});
