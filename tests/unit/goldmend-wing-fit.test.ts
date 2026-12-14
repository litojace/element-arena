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
const BACKS = [["angel"], ["shell"]] as const;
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
          if (style === "angel")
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
      wingLayout(kitFor(id, dir), stage, WING_STYLES.angel, "angel").filter(
        (pl) => pl.which !== "far",
      ).length;
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const perPair = dir === "left" || dir === "right" ? 1 : 2;
        expect(visible(id, dir, 2), `${id} ${dir} II`).toBe(perPair);
        expect(visible(id, dir, 3), `${id} ${dir} III`).toBe(2 * perPair);
      }
  });

  // A shell grows no angel wings (owner, 14 Dec: "gắn thêm cánh thiên thần
  // thì ko hợp"): none at Stage II, one pair of light floating clear of it
  // at Stage III, its roots off the body's side.
  it("gives a shell no wings at Stage II and floating light wings at III", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of VIEWS) {
        const k = kitFor(id, dir);
        const at = (stage: number) =>
          wingLayout(k, stage, WING_STYLES.angel, "shell").filter(
            (pl) => pl.which !== "far",
          );
        const pair = dir === "left" || dir === "right" ? 1 : 2;
        expect(at(2), `${id} ${dir} II`).toEqual([]);
        expect(at(3).length, `${id} ${dir} III`).toBe(pair);
        for (const pl of at(3)) {
          expect(pl.floating, `${id} ${dir}`).toBe(true);
          // Clear of the body: past the angel wing's root by a gap.
          const rooted = wingLayout(k, 3, WING_STYLES.angel, "angel").find(
            (a) => a.which === pl.which && a.s === pl.s,
          )!;
          expect((pl.x - rooted.x) * pl.s, `${id} ${dir} gap`).toBeGreaterThan(
            5,
          );
        }
      }
  });
});
