import type { CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { ARM_POSES } from "../../apps/client/src/champion-redesign/plush/arm-poses";
import type { ArmRest } from "../../apps/client/src/champion-redesign/plush/arm-rest";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { armsIn } from "../../apps/client/src/skins/tailored/arms-in";
import { dressedChest } from "../../apps/client/src/skins/tailored/chest";
import type {
  Piece,
  TailorView,
} from "../../apps/client/src/skins/tailored/types";

// Which layer a whole costume's pieces go on, and which arm has what it holds.
const view = (
  dir: TailorView["dir"],
  arms: TailorView["arms"] = "rest",
): TailorView => ({ dir, armsDir: dir, stage: 1, arms }) as TailorView;
const named =
  (name: string): Piece =>
  () =>
    `<${name}>`;
const PIECES = {
  garment: named("garment"),
  shoulders: named("shoulders"),
  neck: named("neck"),
  back: named("back"),
};
const drawn = (piece?: Piece) => piece?.(definitions("t")) ?? "";

describe("what is strapped on its back", () => {
  it("lies over the collar from behind, in the front's one picture turned round", () => {
    const { body, backpiece, scarf } = dressedChest(view("up"), {
      ...PIECES,
      strapped: true,
    });
    expect(drawn(body?.over)).toBe("<garment><shoulders><neck>");
    expect(drawn(backpiece?.over)).toBe("<back>");
    expect(scarf).toBeUndefined();
  });
  it("has the collar over it when it only hangs there", () => {
    const { backpiece } = dressedChest(view("up"), PIECES);
    expect(drawn(backpiece?.over)).toBe("<back><shoulders><neck>");
  });
});

describe("the arm that holds", () => {
  const poses = (id: CharacterId): ArmRest => ARM_POSES[id];
  it("is the weapon's own on a champion that comes with one, and stays as it is in a strike", () => {
    const { hold, holdSide } = poses("astrabun");
    for (const arms of ["rest", "raised"] as const) {
      for (const dir of ["down", "up"] as const) {
        const { free, holding } = armsIn(view(dir, arms), poses("astrabun"));
        expect(holding, `${dir} ${arms}`).toMatchObject({
          part: "armR",
          arm: hold,
        });
        expect(free?.part, `${dir} ${arms}`).toBe("armL");
      }
      const side = armsIn(view("left", arms), poses("astrabun"));
      expect(side.holding, arms).toMatchObject({ part: "armR", arm: holdSide });
      expect(side.free, arms).toBeUndefined();
    }
  });
  it("is the other one on everybody else: the far one in profile", () => {
    const part = (dir: TailorView["dir"]) =>
      armsIn(view(dir), poses("voltkit")).holding?.part;
    expect([part("down"), part("left"), part("up")]).toEqual([
      "armL",
      "armL",
      "armR",
    ]);
  });
});
