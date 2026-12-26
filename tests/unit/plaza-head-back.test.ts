import { afterEach, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { headBack } from "../../apps/client/src/skins/head-seat";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { drawClassic, drawInUse } from "./classic-cast";

// What turns behind a fighter's back (a Goldmend's wheel, a Void Knight's
// seal) stands as far behind a redesigned head in the Plaza as in a match
// (animation/rig.ts): without headBack the bigger skull covers half of it.
const seen: FxContext[] = [];
vi.mock("../../apps/client/src/skins/skin-fx", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../../apps/client/src/skins/skin-fx")
  >()),
  drawSkinFx: (ctx: FxContext) => void seen.push(ctx),
}));
const { drawWornBehind } =
  await import("../../apps/client/src/plaza/plaza-cosmetics");

/** A canvas that ignores every call. */
const canvas = new Proxy({} as Record<string, unknown>, {
  get: (t, k: string) => (k in t ? t[k] : () => {}),
  set: (t, k: string, v) => ((t[k] = v), true),
}) as unknown as CanvasRenderingContext2D;

/** How far back the Plaza tells a skin's effects this champion's head reaches. */
function plazaHeadBack(id: CharacterId) {
  seen.length = 0;
  drawWornBehind(
    canvas,
    {
      x: 500,
      y: 600,
      z: 0,
      character: id,
      skin: { skin: `${id}-goldmend`, stage: 3 },
      view: "left",
    },
    { now: 1000, reduced: false, low: false, full: true },
  );
  expect(seen, id).toHaveLength(1);
  return seen[0].headBack;
}

const IDS = Object.keys(POLISHED) as CharacterId[];
afterEach(drawInUse);

describe("Plaza: what turns behind the back clears a redesigned head", () => {
  it.each(IDS)("stands back from %s's head as far as in a match", (id) => {
    drawClassic([id]);
    expect(plazaHeadBack(id)).toBe(0);
    useRedesign(id, POLISHED[id]!);
    expect(plazaHeadBack(id)).toBe(headBack(id));
  });

  it("moves for a head that grew", () => {
    useRedesign("lumoth", POLISHED.lumoth!);
    expect(plazaHeadBack("lumoth")).toBeGreaterThan(3);
  });
});
