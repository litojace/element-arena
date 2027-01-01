// The legs of one who sits, drawn from the legs it stands on
// (apps/client/src/animation/seated-leg-art.ts).
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { rigAssets } from "../../apps/client/src/animation/assets";
import {
  seatedAssets,
  seatedKey,
} from "../../apps/client/src/animation/seat-cloth";
import { svgOf } from "../helpers/ao-dai-panels";
import { showCast } from "../visual/harness/casts";

vi.mock("phaser", () => ({ default: {} }));

const TOES = "M-4.8 -14.6v7";
const GROOVES = "Q0 1.4 8 -.4";
const sole = (who: CharacterId, skin?: string, dir: "down" | "up" = "down") => {
  const look = skin ? { skin, stage: 3 as const } : null;
  const own = rigAssets(who, look).find(({ key }) =>
    key.startsWith(`rig-${who}-${dir}-legL`),
  )!;
  const copy = seatedAssets([own]).find((a) => a.key === seatedKey(own.key))!;
  return svgOf(copy.url);
};

describe("a sole turned toward the reader", () => {
  beforeEach(() => showCast("polished"));

  it("shows a bare foot's toes, in a costume's trousers too", () => {
    for (const drawn of [
      sole("wombolder"),
      sole("astrabun", "astrabun-stars-stripes"),
      sole("coilemur", "coilemur-hero-squad"),
    ]) {
      expect(drawn).toContain(TOES);
      expect(drawn).not.toContain(GROOVES);
    }
  });

  it("shows the grooves under a boot and a crawler track, and no toes", () => {
    for (const drawn of [
      sole("pyranda", "pyranda-sky-pirates"),
      sole("wombolder", "wombolder-bulldozer"),
    ]) {
      expect(drawn).toContain(GROOVES);
      expect(drawn).not.toContain(TOES);
    }
  });

  it("shows neither from behind", () => {
    expect(sole("wombolder", undefined, "up")).not.toContain(TOES);
    expect(sole("wombolder", "wombolder-bulldozer", "up")).not.toContain(
      GROOVES,
    );
  });
});
