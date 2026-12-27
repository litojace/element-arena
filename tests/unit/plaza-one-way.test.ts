import type { CharacterId } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  gestureWithOtherPaw,
  rodRaise,
  standsTurned,
} from "../../apps/client/src/plaza/plaza-arms";
import {
  EMOTE_MOVES,
  emotePose,
  restPose,
} from "../../apps/client/src/plaza/plaza-emote-moves";
import {
  artSide,
  oneWayViews,
} from "../../apps/client/src/plaza/plaza-one-way";
import {
  holdRod,
  rodHand,
  rodPaw,
} from "../../apps/client/src/plaza/plaza-rod-hand";
import { facingLeft } from "../../apps/client/src/plaza/plaza-sprite";
import { drawnFace } from "../../apps/client/src/plaza/plaza-view";
import "../../apps/client/src/skins/tailored/index";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import { offerWaiting } from "../../apps/client/src/skins/tailored/waiting";

// The Plaza turned a fighter to the right by mirroring its picture, and a
// kimono then crossed right over left: how the dead are dressed.
const IDS = Object.keys(POLISHED) as CharacterId[];
const NOTHING_UP = { armL: false, armR: false };
const look = (skin: string) => ({ skin, stage: 1 });

describe("a robe that crosses left over right, in the Plaza", () => {
  beforeEach(() => {
    offerWaiting();
    for (const id of IDS) useRedesign(id, POLISHED[id]!);
  });
  afterEach(() => {
    for (const id of IDS) useRedesign(id, null);
  });
  const robes = () => tailoredSkins().filter((s) => tailoredFor(s)?.ownRight);

  it("faces you and turns its back the same way round, either way", () => {
    // Fifteen of Wa no Kokoro, six of Hua Yun, fifteen of Arirang, all of
    // Moonlit Tea, two of the festival Rares and one of the winter ones.
    expect(robes()).toHaveLength(57);
    for (const skin of robes())
      for (const view of ["down", "up"] as const)
        for (const face of [-1, 1])
          expect(drawnFace(view, face, oneWayViews(look(skin))), skin).toBe(-1);
  });

  it("turns from the side, with the right side's own picture", () => {
    for (const skin of robes()) {
      expect(drawnFace("left", 1, oneWayViews(look(skin))), skin).toBe(1);
      expect(artSide(look(skin), "left", 1), skin).toBe("right");
      expect(artSide(look(skin), "left", -1), skin).toBe("left");
      expect(artSide(look(skin), "down", 1), skin).toBe("down");
    }
  });

  it("leaves every other look as it was", () => {
    for (const skin of tailoredSkins().filter((s) => !robes().includes(s))) {
      expect(oneWayViews(look(skin)), skin).toEqual([]);
      expect(artSide(look(skin), "left", 1), skin).toBe("left");
    }
    expect(oneWayViews(null)).toEqual([]);
    const kit = { ...look("voltkit"), kit: {} } as never;
    expect(oneWayViews(kit)).toEqual(["up"]);
  });

  it("meets a partner on its right with the paw on that side", () => {
    const robe = { low: NOTHING_UP, oneWay: true };
    for (const kind of ["highfive", "hug", "dance"]) {
      const move = EMOTE_MOVES[kind],
        own = emotePose(move, 0.7, 1.3);
      expect(standsTurned(move, robe, -1), kind).toBe(false);
      expect(standsTurned(move, robe, 1), kind).toBe(true);
      const pose = gestureWithOtherPaw(
        move,
        emotePose(move, 0.7, 1.3),
        { id: "glacelle", low: NOTHING_UP },
        true,
      );
      expect(pose.armR, kind).toBeCloseTo(-own.armL);
      expect(pose.armL, kind).toBeCloseTo(-own.armR);
      expect(pose.tilt, kind).toBeCloseTo(-own.tilt);
    }
    // Alone, it has nobody to turn to.
    expect(standsTurned(EMOTE_MOVES["👋"], robe, 1)).toBe(false);
  });

  it("holds the fishing rod in the paw nearer the water", () => {
    expect(rodPaw({ oneWay: false }, 1)).toBe("armL");
    expect(rodPaw({ oneWay: true }, -1)).toBe("armL");
    expect(rodPaw({ oneWay: true }, 1)).toBe("armR");
    const pose = restPose();
    holdRod("glacelle", pose, "armR");
    expect(pose.armL).toBe(0);
    expect(pose.armR).toBeCloseTo(-rodRaise("glacelle"));
    // Either paw holds it as far out over the water.
    const left = rodHand("coilemur")!,
      right = rodHand("coilemur", undefined, "armR")!;
    expect(right.x).toBeCloseTo(left.x);
    expect(right.y).toBeCloseTo(left.y);
  });
});

it("turns a right side's picture to face left, whole, and no other", () => {
  const url =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent('<svg viewBox="0 -12 200 202"><path d="M1 2"/></svg>');
  expect(decodeURIComponent(facingLeft(url, "right"))).toContain(
    '<svg viewBox="0 -12 200 202"><g transform="translate(200 0) scale(-1 1)"><path d="M1 2"/></g></svg>',
  );
  for (const side of ["left", "down", "up"] as const)
    expect(facingLeft(url, side)).toBe(url);
});
