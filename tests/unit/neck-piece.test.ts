import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { stackedRig, VIEWS } from "./stacked-rig";

/**
 * What a champion itself wears round its neck: a ruff, a towel, a kerchief, a
 * mantle. On a run and in a dash it turned like a plank and left one side of
 * the neck bare, and on a champion knocked out it lay across the eyes.
 */

vi.mock("phaser", () => ({ default: {} }));

const WEARERS: CharacterId[] = [
  "auralynx",
  "lumoth",
  "sunbara",
  "voltkit",
  "duskveil",
];
/** How far a piece that fits the neck may turn on it (radians). */
const MOST = 0.08;
const DASH_SPEED = 680;
const FRAMES = 40;

/** The furthest its neck piece turns while it moves at a speed. */
function furthestTurn(id: CharacterId, angle: number, speed: number) {
  const { rig } = stackedRig(id),
    dash = speed === DASH_SPEED,
    pose = { hp: 100, speed, angle, dash, jump: false };
  return Math.max(
    ...Array.from({ length: FRAMES }, (_, frame) => {
      const seconds = frame / 60,
        x = 200 + Math.cos(angle) * speed * seconds,
        y = 174 + Math.sin(angle) * speed * seconds;
      rig.render(pose, x, y, seconds * 1000, 1, false);
      // But from the front, all it has on leans with the body: no turn of it.
      const lean = angle === VIEWS.front ? 0 : rig.picture("body")!.rotation;
      return Math.abs(rig.picture("scarf")!.rotation - lean);
    }),
  );
}

/** Whether its neck piece is drawn over its head. */
function coversFace(id: CharacterId, angle: number, hp: number) {
  const r = stackedRig(id);
  r.draw({ angle, hp });
  const at = (part: "scarf" | "head") => r.list.indexOf(r.rig.picture(part));
  return at("scarf") > at("head");
}

describe.each(WEARERS)("what %s wears round its neck", (id) => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.5));

  it.each(Object.entries(VIEWS))("stays on it at any speed, %s", (_, angle) => {
    for (const speed of [CHARACTERS[id].speed, DASH_SPEED])
      expect(furthestTurn(id, angle, speed), `at ${speed}`).toBeLessThan(MOST);
  });

  it("goes under the head of one knocked out, except from behind", () => {
    for (const [view, angle] of Object.entries(VIEWS)) {
      expect(coversFace(id, angle, 100), `standing, ${view}`).toBe(true);
      expect(coversFace(id, angle, 0), `down, ${view}`).toBe(view === "back");
    }
  });
});
