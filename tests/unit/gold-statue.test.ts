import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  goldStatue,
  statueTall,
} from "../../apps/client/src/skins/signature/gold-statue";
import { HALL_OF_FAME } from "../../apps/client/src/skins/signature/hall-of-fame";
import { mark } from "../../apps/client/src/skins/signature/statues/mark";
import { PATCHES } from "../../apps/client/src/skins/signature/statues/patches.data";
import { recorder } from "./fx-recorder";

type Graphics = Parameters<typeof goldStatue>[0];
const CAST = Object.keys(CHARACTERS) as CharacterId[];

// The Hall of Fame shows the very champion that won, cast from its own art.
describe("the gold statues", () => {
  it("has one of every champion", () => {
    expect(Object.keys(PATCHES).sort()).toEqual([...CAST].sort());
  });

  // Redrawn a champion? PW_CHROMIUM=… npx tsx scripts/statue-art/make.ts <id>
  it.each(CAST)("%s's is cast from the art it has today", (id) => {
    expect(PATCHES[id].art).toBe(mark(creatureSvg(id, "down")));
  });

  it("stands on its foot and is as tall as a champion", () => {
    for (const id of CAST) {
      const ups: number[] = [];
      goldStatue(
        recorder().g as unknown as Graphics,
        (x, up) => {
          ups.push(up);
          return { x, y: -up };
        },
        id,
      );
      expect(Math.min(...ups), id).toBeGreaterThan(-4);
      expect(Math.max(...ups), id).toBeCloseTo(statueTall(id), 0);
      expect(statueTall(id), id).toBeGreaterThan(110);
    }
  });

  it("the scene stands another for another winner", () => {
    const drawn = (who: CharacterId) => {
      const r = recorder();
      HALL_OF_FAME.draw(
        r.g as unknown as Graphics,
        0,
        0,
        1,
        HALL_OF_FAME.still,
        0.65,
        false,
        false,
        who,
      );
      return r.calls.length;
    };
    expect(new Set(CAST.map(drawn)).size).toBeGreaterThan(12);
  });
});
