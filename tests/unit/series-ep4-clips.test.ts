/** Episode 4's clips against its cut: a shot that is missing, or a line that
 *  runs over, shows only when the film is joined. */
import { expect, test, vi } from "vitest";
import { lastFew } from "../../scripts/series/engine/last-few";
import { CLIPS } from "../../scripts/series/episodes/ep4/clips/all";
import { lineIn } from "../../scripts/series/episodes/ep4/clips/lines";
import { CUT_SHOTS } from "../../scripts/series/episodes/ep4/plan/cut";
import { onFront } from "../../scripts/series/episodes/ep4/shots/good-morning";
import { CORNER } from "../../scripts/series/episodes/ep4/shots/scared-together";
import { spotOnBox } from "../../scripts/series/episodes/ep3/cast/the-box";
import { BOX } from "../../scripts/series/props/box-size";
import SOUNDS from "../../scripts/series/episodes/ep4/takes/sounds.json";

/** (The studio itself needs a browser: only names and times are asked for.) */
vi.hoisted(() => {
  /** Takes every call and every setting, and is itself whatever is asked of
   *  it: a pen whose picture nobody looks at. */
  const anything: object = new Proxy(function () {}, {
    get: (_, name) => (name === Symbol.toPrimitive ? () => 1 : anything),
    set: () => true,
    apply: () => anything,
  });
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
  globalThis.document ??= {
    createElement: () => anything,
  } as unknown as Document;
});
vi.mock("../../scripts/series/engine/measure-tremble", () => ({}));
vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({
  ...{ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 },
  createStudio: undefined,
}));

const NAME_CARD = "2",
  /** One take over a cut: its first word is in the shot before. */
  OVER_THE_CUT = "ep4-pyranda-walking";

test("every shot of the cut has one clip, in the film's order or not", () => {
  expect([...CLIPS.map(({ shot }) => String(shot.shot))].sort()).toEqual(
    CUT_SHOTS.map(({ name }) => name)
      .filter((name) => name !== NAME_CARD)
      .sort(),
  );
});
test("every line's last sound is over before its shot is", () => {
  for (const { name, lasts, lines } of CUT_SHOTS)
    for (const id of Object.keys(lines) as (keyof typeof SOUNDS)[]) {
      if (id === OVER_THE_CUT && name === "7") continue;
      const [, , ends] = SOUNDS[id].sounds.at(-1)! as [string, number, number];
      expect(
        lineIn(Number(name), id).at + ends,
        `${id}, shot ${name}`,
      ).toBeLessThan(lasts);
    }
});
test("every recorded line is said in some shot", () => {
  const said = new Set(CUT_SHOTS.flatMap(({ lines }) => Object.keys(lines)));
  expect(Object.keys(SOUNDS).filter((id) => !said.has(id))).toEqual([]);
});
test("a camera on its way keeps only the last few grounds", () => {
  let painted = 0;
  const grounds = lastFew<number>(2),
    at = (key: string) => grounds(key, () => ++painted);
  expect([at("a"), at("a"), at("b"), at("c")]).toEqual([1, 1, 2, 3]);
  // (The oldest is gone, and is painted anew.)
  expect([at("c"), at("a")]).toEqual([3, 4]);
});

test("what is written on the box's front ends where that front does", () => {
  const edge = (x: number) =>
    spotOnBox({ view: CORNER }, [x, 0, -BOX.deep / 2])[0] / 100;
  expect(onFront(BOX.half, 0).x - onFront(-BOX.half, 0).x).toBeCloseTo(
    edge(BOX.half) - edge(-BOX.half),
  );
});
