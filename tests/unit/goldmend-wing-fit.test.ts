import { describe, expect, it } from "vitest";
import { FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { stageKit } from "../../apps/client/src/skins/goldmend-kit";
import {
  wingEdge,
  wingLayout,
} from "../../apps/client/src/skins/goldmend-wings";
import {
  WING_STYLES,
  WING_STYLE_IDS,
} from "../../apps/client/src/skins/goldmend-wing-styles";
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
// from behind they fanned out of the skull. Every champion, every view,
// the fledgling wings of Stage II and the mature ones of Stage III, in every
// wing style the owner is choosing from (goldmend-wing-styles.ts).
const VIEWS = ["down", "left", "right", "up"] as const;
/** Every way a back takes wings (goldmend-backs.ts), on every champion. */
const BACKS = [
  ["angel", "gild"],
  ["shell", "gild"],
  ["shell", "tucked"],
  ["own", "gild"],
] as const;
const kitFor = (id: CharacterId, dir: (typeof VIEWS)[number]) =>
  stageKit(id, dir, HEAD[id][dir], []);

describe("Goldmend wings grow from the back", () => {
  it("root every visible wing on the upper back, below the head", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const k = kitFor(id, dir);
        const bottom = headBottom(k);
        for (const style of WING_STYLE_IDS)
          for (const stage of [2, 3])
            for (const back of BACKS)
              for (const pl of wingLayout(
                k,
                stage,
                WING_STYLES[style],
                ...back,
              )) {
                if (pl.which === "far") continue;
                const where = `${style} ${id} ${dir} ${pl.which} root y ${pl.y} (span ${pl.pose.span})`;
                expect(
                  pl.y,
                  `${where}: below the head (${bottom})`,
                ).toBeGreaterThan(bottom);
                expect(
                  pl.y,
                  `${where}: on the upper torso`,
                ).toBeLessThanOrEqual((k.T + k.B) / 2);
              }
      }
  });

  it("from behind, keep the head clear: no wing edge crosses it", () => {
    for (const id of FIGHTER_IDS) {
      const k = kitFor(id, "up");
      const o = headOutline(k),
        bottom = headBottom(k);
      for (const style of WING_STYLE_IDS)
        for (const stage of [2, 3])
          for (const back of BACKS)
            for (const pl of wingLayout(k, stage, WING_STYLES[style], ...back))
              for (const [x, y] of wingEdge(pl)) {
                if (y < o.top || y > bottom) continue;
                const [l, r] = headSpan(k, y);
                expect(
                  x < l || x > r,
                  `${style} ${id} up (span ${pl.pose.span}): wing edge at ${x.toFixed(1)},${y.toFixed(1)} inside the head (${l}..${r})`,
                ).toBe(true);
              }
    }
  });

  // Stage II's wings are young, Stage III's grown (owner, 14 Dec: "stage2 ...
  // cánh non"), but Stage II's not too small ("Stage2 cánh đừng làm nhỏ quá").
  it("give Stage II young wings, a little smaller than Stage III's", () => {
    const reach = (
      k: ReturnType<typeof kitFor>,
      stage: number,
      style: (typeof WING_STYLE_IDS)[number],
    ) =>
      Math.max(
        ...wingLayout(k, stage, WING_STYLES[style], "angel")
          .filter((pl) => pl.which !== "far")
          .flatMap((pl) => wingEdge(pl).map(([x]) => Math.abs(x - pl.x))),
      );
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const k = kitFor(id, dir);
        for (const style of WING_STYLE_IDS.filter(
          (st) => WING_STYLES[st].youngAtII,
        )) {
          const young = reach(k, 2, style),
            grown = reach(k, 3, style);
          const where = `${style} ${id} ${dir}: ${young.toFixed(1)} of ${grown.toFixed(1)}`;
          expect(young, `${where}, smaller`).toBeLessThan(grown * 0.97);
          // The chosen style's young pair still reads at battle size.
          if (style === "AF")
            expect(young, `${where}, not too small`).toBeGreaterThan(
              grown * 0.75,
            );
        }
      }
  });

  // The owner's pick (14 Dec: "Kết hợp C và double ... stage2 sẽ có 1 cánh và
  // stage3 sẽ có 2 cánh"; then A's feathers): one pair at Stage II, two at
  // Stage III.
  it("give the chosen style one pair at Stage II and two at Stage III", () => {
    const visible = (
      id: CharacterId,
      dir: (typeof VIEWS)[number],
      stage: number,
    ) =>
      wingLayout(kitFor(id, dir), stage, WING_STYLES.AF, "angel").filter(
        (pl) => pl.which !== "far",
      ).length;
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const perPair = dir === "left" || dir === "right" ? 1 : 2;
        expect(visible(id, dir, 2), `${id} ${dir} II`).toBe(perPair);
        expect(visible(id, dir, 3), `${id} ${dir} III`).toBe(2 * perPair);
      }
  });

  // A shell or wings of its own (owner, 14 Dec: angel wings bolted on don't
  // fit): no extra wings at Stage II but tucked ones under a shell, one
  // small pair at Stage III (floating light wings for a gilded shell).
  it("gives shells and own wings their own way of taking wings", () => {
    const count = (
      id: CharacterId,
      dir: (typeof VIEWS)[number],
      stage: number,
      back: (typeof BACKS)[number],
    ) =>
      wingLayout(kitFor(id, dir), stage, WING_STYLES.AF, ...back).filter(
        (pl) => pl.which !== "far",
      ).length;
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const pair = dir === "left" || dir === "right" ? 1 : 2;
        expect(count(id, dir, 2, ["own", "gild"]), `${id} ${dir}`).toBe(0);
        expect(count(id, dir, 3, ["own", "gild"]), `${id} ${dir}`).toBe(pair);
        expect(count(id, dir, 2, ["shell", "gild"]), `${id} ${dir}`).toBe(0);
        expect(count(id, dir, 3, ["shell", "gild"]), `${id} ${dir}`).toBe(pair);
        expect(count(id, dir, 2, ["shell", "tucked"]), `${id} ${dir}`).toBe(
          pair,
        );
      }
  });
});
