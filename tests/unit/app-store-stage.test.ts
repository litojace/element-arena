import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CHARACTERS } from "../../packages/shared/src/index";
import { SPIRE_FLOORS } from "../../packages/shared/src/spire";
import { PETS } from "../../scripts/app-store/stage/pets";
import { OVER_THE_TOP, STILLS } from "../../scripts/app-store/stage/stills";
import places from "../../scripts/app-store/stage/places.json";
import shots from "../../scripts/app-store/stage/shots.json";

// The App Store pictures' data (scripts/app-store/stage/): what they say is
// what the game has, and everything they name is there.

type Figure = {
  cut: string;
  /** Only a boss brings its own: `size` and where they stand size the others. */
  tall?: number;
  x: number;
  /** None for who is on the device's frame, `low` of it under the edge. */
  foot?: number;
  on?: number | string;
  air?: number;
  hold?: "behind" | "sits";
  low?: number;
  high?: number;
};
type Layout = { size: number; figures: Figure[]; device: { foot: number } };
type Shot = Layout & {
  place: string;
  capture: string;
  headline: string;
  on: Record<string, Layout>;
};
const SHOTS = Object.entries(shots as unknown as Record<string, Shot>);
/** Cut from the boss's own poster, not drawn here. */
const BOSSES = ["cragmuff"];
/** Who a figure is, what it wears and what it does. */
const PLAYED = Object.fromEntries(
  Object.entries(STILLS).map(([cut, { id, skin, move, at, pose }]) => [
    cut,
    {
      id,
      look: skin?.skin ?? `${id}, plain`,
      act: JSON.stringify([id, move, at, pose]),
      head: ((pose?.headLean ?? 0) + (pose?.acting?.nod ?? 0)) as number,
      lean: pose?.acting?.lean ?? 0,
      hops: move === "victory",
    },
  ]),
);
/** Each picture on each device, its own layout first. */
const LAID = SHOTS.flatMap(([name, shot]) => [
  { at: `${name}, iPhone`, ...shot },
  { at: `${name}, iPad`, ...shot, ...shot.on["ipad-13"] },
]);

describe("the App Store pictures", () => {
  it("are ten, numbered in their order", () => {
    expect(SHOTS.map(([, shot]) => shot.capture)).toEqual(
      SHOTS.map(([name], i) => `${i + 1}-${name}.png`),
    );
    expect(SHOTS).toHaveLength(10);
  });

  it("count the champions, the elements and the floors the game has", () => {
    const all = Object.values(CHARACTERS);
    const elements = new Set(all.map((c) => c.element)).size;
    expect(shots.roster.headline).toBe(
      `${all.length} fighters.\n${elements} elements.`,
    );
    const top = Math.max(...Object.keys(SPIRE_FLOORS).map(Number));
    expect(shots.spire.headline.replace("\n", " ")).toBe(`Climb ${top} floors`);
  });

  it("say no price and no coins", () => {
    for (const [name, shot] of SHOTS)
      expect(shot.headline, name).not.toMatch(/[$€£]|coin|free/i);
  });

  it("show every champion once on the roster", () => {
    const everyone = Object.keys(CHARACTERS).sort();
    for (const { at, figures } of LAID.filter((l) => l.at.startsWith("roster")))
      expect(figures.map((f) => f.cut.replace(/^r-/, "")).sort(), at).toEqual(
        everyone,
      );
  });

  it("name only figures that are drawn and places that are painted", () => {
    const known = [...Object.keys(STILLS), ...Object.keys(PETS), ...BOSSES];
    const art = new URL("../../scripts/app-store/art/", import.meta.url);
    for (const { at, figures, place } of LAID) {
      for (const f of figures) expect(known, at).toContain(f.cut);
      const painted = (places.places as Record<string, { picture: string }>)[
        place
      ];
      expect(painted, `${at}: ${place}`).toBeDefined();
      expect(existsSync(new URL(painted!.picture, art)), painted!.picture).toBe(
        true,
      );
    }
  });

  // The owner, 1 Jan 2027: the same champions and skins in picture after
  // picture bore. The roster, which shows everybody, does not count.
  it("bring new champions, looks and acts to every picture", () => {
    for (const device of ["iPhone", "iPad"]) {
      const cast = LAID.filter(
        (l) => l.at.endsWith(device) && !l.at.startsWith("roster"),
      )
        .flatMap((l) => l.figures)
        .flatMap(({ cut }) => (PLAYED[cut] ? [{ cut, ...PLAYED[cut] }] : []));
      const repeats = (said: string[]) =>
        said.filter((s, i) => said.indexOf(s) !== i);
      for (const what of ["cut", "look", "act"] as const)
        expect(
          repeats(cast.map((c) => c[what])),
          `${device}: each ${what} once`,
        ).toEqual([]);
      const times = Object.keys(CHARACTERS).map((id) => ({
        id,
        shown: cast.filter((c) => c.id === id).length,
      }));
      expect(
        times.filter((c) => c.shown < 1 || c.shown > 2),
        `${device}: champions never shown, or in more than two pictures`,
      ).toEqual([]);
    }
  });

  it("give everyone in a picture an act of their own", () => {
    for (const { at, figures } of LAID) {
      const acts = figures
        .filter((f) => STILLS[f.cut])
        .map(({ cut }) => JSON.stringify({ ...STILLS[cut], id: 0, skin: 0 }));
      if (at.startsWith("roster")) continue;
      expect(new Set(acts).size, at).toBe(acts.length);
    }
  });

  // The owner, 1 Jan 2027: "đừng cho dàn tướng nghiêng đầu nhiều quá".
  it("hold heads and bodies upright", () => {
    const most = (degrees: number) => (degrees * Math.PI) / 180 + 1e-9;
    for (const [cut, { lean, head, hops }] of Object.entries(PLAYED)) {
      expect(Math.abs(lean), `${cut}'s body`).toBeLessThanOrEqual(most(10));
      // (A hop tips the whole body: the head leans back against it.)
      if (!hops)
        expect(Math.abs(lean + head), `${cut}'s head`).toBeLessThanOrEqual(
          most(6),
        );
    }
  });

  // The owner, 1 Jan 2027, of two drawn mid-leap: "m đang cho 2 tướng này bay
  // lơ lửng hả", then "đứng yên toàn bộ thì cũng chán": only who hops leaves
  // the ground. Glacelle has a tail's tip where the others have feet.
  it("keep everybody on the ground who does not hop", () => {
    for (const { at, figures } of LAID)
      for (const { cut, air = 0, low = 0 } of figures) {
        const one = PLAYED[cut];
        if (!one || one.hops || one.id === "glacelle") continue;
        expect(Math.max(air, -low), `${at}: ${cut}'s lift`).toBe(0);
      }
  });

  it("let one pet a picture hop, no more", () => {
    for (const { at, figures } of LAID)
      expect(
        figures.filter((f) => PETS[f.cut] && f.air).length,
        at,
      ).toBeLessThanOrEqual(1);
  });

  // The owner, 1 Jan 2027: "đo tỉ lệ body từng nhân vật trong ảnh hợp lý theo
  // perspective theo vị trí trong khung hình".
  it("have one size a picture: only a boss brings its own", () => {
    for (const { at, size, figures } of LAID) {
      expect(size, at).toBeGreaterThan(0);
      for (const { cut, tall } of figures)
        expect(tall !== undefined, `${at}: ${cut}`).toBe(BOSSES.includes(cut));
    }
  });

  // Measured with the film's puppets in Blender: from the front no arm reaches
  // round the side past its own head, only over the top.
  it("bring everybody over the top, never round a side", () => {
    for (const { at, figures } of LAID)
      for (const { cut, hold, low } of figures)
        if (hold) expect(low, `${at}: ${cut}`).toBeDefined();
  });

  it("draw nobody who is in no picture", () => {
    const shown = new Set(LAID.flatMap((l) => l.figures).map((f) => f.cut));
    expect(
      [...Object.keys(STILLS), ...Object.keys(PETS)].filter(
        (cut) => !shown.has(cut),
      ),
    ).toEqual([]);
  });

  it("stand nobody's feet off the picture", () => {
    for (const { at, figures } of LAID)
      for (const f of figures) {
        if (!f.hold || f.high !== undefined)
          expect(f.foot, `${at}: ${f.cut}`).toBeLessThan(0.995);
        expect(f.x, `${at}: ${f.cut}`).toBeGreaterThan(0.03);
        expect(f.x, `${at}: ${f.cut}`).toBeLessThan(0.97);
      }
  });

  // The owner, 1 Jan 2027: "m cho bọn nó tương tác với khung điện thoại/ipad
  // luôn càng tốt".
  it("hold on to the device from behind it with paws that are drawn", () => {
    for (const { at, figures } of LAID)
      for (const { cut, hold, low, high } of figures) {
        expect(OVER_THE_TOP.includes(cut), `${at}: ${cut}'s paws`).toBe(
          hold === "behind",
        );
        if (!hold) continue;
        expect(low ?? high, `${at}: ${cut}'s height on it`).toBeDefined();
      }
  });
});
