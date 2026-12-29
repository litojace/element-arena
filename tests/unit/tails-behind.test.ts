import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import "../../apps/client/src/skins/tailored";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { alongSpine } from "../../apps/client/src/champion-redesign/kit";
import { AURALYNX_TAIL_BEHIND } from "../../apps/client/src/champion-redesign/plush/auralynx";
import { COILEMUR_TAIL_BEHIND } from "../../apps/client/src/champion-redesign/plush/coilemur";
import { PANGROVE_TAIL_BEHIND } from "../../apps/client/src/champion-redesign/plush/pangrove";
import { PYRANDA_TAIL_BEHIND } from "../../apps/client/src/champion-redesign/plush/pyranda";
import { sameOnBehind } from "../../apps/client/src/champion-redesign/plush/tail-behind";
import {
  BARE,
  openingOf,
  TRIMS,
} from "../../apps/client/src/champion-redesign/plush/tail-openings";
import {
  VOLTKIT_TAIL,
  VOLTKIT_TAIL_BEHIND,
} from "../../apps/client/src/champion-redesign/plush/voltkit";

const SPINES = {
  voltkit: VOLTKIT_TAIL_BEHIND,
  pyranda: PYRANDA_TAIL_BEHIND,
  coilemur: COILEMUR_TAIL_BEHIND,
  pangrove: PANGROVE_TAIL_BEHIND,
  auralynx: AURALYNX_TAIL_BEHIND,
};
/** Where the soles are, in drawing units. */
const FLOOR = 177.4;
const skins = CHAMPION_SKINS.map(({ id }) => id as string);

describe("a tail seen from behind", () => {
  it.each(Object.entries(SPINES))(
    "%s: starts in the middle of the back and never touches the floor",
    (_, spine) => {
      expect(Math.abs(spine[0]![0] - 100)).toBeLessThanOrEqual(3);
      const lowest = Math.max(
        ...alongSpine(spine, 60).map(
          ({ y, half, dx }) => y + half * Math.abs(dx),
        ),
      );
      expect(lowest).toBeLessThan(FLOOR - 2);
    },
  );
  it("keeps what a costume puts past its root where it was", () => {
    const same = sameOnBehind(VOLTKIT_TAIL, VOLTKIT_TAIL_BEHIND);
    for (const at of [0.7, 0.85, 1]) {
      const [was] = alongSpine(VOLTKIT_TAIL, 1, [at, at]),
        [is] = alongSpine(VOLTKIT_TAIL_BEHIND, 1, [same(at), same(at)]);
      expect(Math.hypot(is!.x - was!.x, is!.y - was!.y)).toBeLessThan(2);
    }
  });
});

describe("the opening a tail comes out of", () => {
  it("names only costumes that exist", () => {
    const named = [
      ...Object.entries(BARE).flatMap(([id, looks]) =>
        looks.map((l) => `${id}-${l}`),
      ),
      ...Object.entries(TRIMS).flatMap(([id, looks]) =>
        Object.keys(looks).map((l) => `${id}-${l}`),
      ),
    ];
    expect(named.filter((id) => !skins.includes(id))).toEqual([]);
  });
  it.each(Object.keys(BARE))("%s: in cloth, never on bare fur", (id) => {
    const accent = "#123456";
    expect(openingOf(id, null, accent)).toBeNull();
    const own = skins.filter((skin) => skin.startsWith(`${id}-`));
    expect(own.length).toBeGreaterThan(0);
    for (const skin of own) {
      const look = skin.slice(id.length + 1),
        trim = openingOf(id, skin, accent);
      if (BARE[id]!.includes(look)) expect(trim, skin).toBeNull();
      else {
        expect(trim, skin).toBe(TRIMS[id]?.[look] ?? accent);
        const drawn = (dir: "up" | "down") =>
          creatureSvg(id as "voltkit", dir, undefined, undefined, "normal", {
            skin,
            stage: 1,
          });
        if (TRIMS[id]?.[look]) expect(drawn("up"), skin).toContain(trim!);
      }
    }
  });
});
