import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  creatureLayers,
  creatureSvg,
} from "../../apps/client/src/creature-design";
import { PYRANDA_SWEAT_SKINS } from "../../apps/client/src/skins/pyranda-sweat";
import { pyrandaMarks } from "../../apps/client/src/champion-markings";
import { creaturePalette } from "../../apps/client/src/creature-palette";
import { withoutMarks } from "../../scripts/skins/head-shape-measure";
import { drawClassic, drawInUse } from "./classic-cast";

// Owner, 8 Dec: the sweat drop was hidden by the ear, the side view needed
// one too, and each skin turns it into something of its own, finished by
// its rarity.
const SKINS = CHAMPION_SKINS.filter((s) => s.champion === "pyranda");
const look = (skin: string) => ({ skin }) as never;

describe.each([
  ["2.0", drawInUse, 'fill="#c4ecff"'],
  ["version 1", drawClassic, 'fill="#bfeaff"'],
] as const)("Pyranda's sweat drop, %s", (_, draw, DROP_FILL) => {
  beforeAll(() => draw());
  afterAll(drawInUse);

  it("draws over the ears in front, so the ear never covers it", () => {
    // The ears tuck behind the head (the far ears' layer, drawn first); the
    // drop rides the head (owner, 9 Dec: in the ears' layer it swung off the
    // temple with them), left out of the outline headwear is fitted to.
    const { layers } = creatureLayers("pyranda", "down");
    expect(layers.head).toContain(DROP_FILL);
    expect(layers.earFar).not.toContain(DROP_FILL);
    expect(layers.ears).not.toContain(DROP_FILL);
    expect(withoutMarks(layers.head)).not.toContain(DROP_FILL);
    expect(withoutMarks(layers.head)).toMatch(/<(ellipse|path)/);
  });

  it("shows on its left temple: in the left view, not the right", () => {
    expect(creatureLayers("pyranda", "left").layers.head).toContain(DROP_FILL);
    const right = creatureLayers("pyranda", "right").layers;
    expect(Object.values(right).join("")).not.toContain(DROP_FILL);
    const back = creatureLayers("pyranda", "up").layers;
    expect(Object.values(back).join("")).not.toContain(DROP_FILL);
  });

  it("gives every Pyranda skin its own glyph", () => {
    expect([...PYRANDA_SWEAT_SKINS].sort()).toEqual(
      SKINS.map((s) => s.id).sort(),
    );
    for (const s of SKINS) {
      const front = creatureLayers("pyranda", "down", "normal", look(s.id));
      expect(front.layers.head, s.id).not.toContain(DROP_FILL);
    }
  });

  it("draws every skin's picture as valid SVG (no attribute twice on a tag)", () => {
    // A repeated attribute makes the browser refuse the whole picture
    // ("The source image cannot be decoded").
    const tag = /<[a-zA-Z]+((?:\s+[a-zA-Z:-]+="[^"]*")*)\s*\/?>/g;
    for (const s of [null, ...SKINS.map((x) => x.id)])
      for (const dir of ["down", "left", "right", "up"] as const) {
        const svg = creatureSvg(
          "pyranda",
          dir,
          undefined,
          undefined,
          "normal",
          s ? look(s) : null,
        );
        for (const m of svg.matchAll(tag)) {
          const names = [...m[1].matchAll(/([a-zA-Z:-]+)="/g)].map((x) => x[1]);
          expect(new Set(names).size, `${s} ${dir}: ${m[0].slice(0, 80)}`).toBe(
            names.length,
          );
        }
      }
  });

  it("finishes the glyph by rarity: a halo from Epic, but for the one lit by its tail", () => {
    const halo = 'opacity=".28"';
    const head = (skin: string) =>
      creatureLayers("pyranda", "down", "normal", look(skin)).layers.head;
    for (const s of SKINS) {
      const has = head(s.id).includes(halo);
      expect(has, s.id).toBe(
        (s.rarity === "epic" && s.id !== "pyranda-fireside-knit") ||
          s.rarity === "legendary" ||
          s.rarity === "mythical",
      );
    }
  });
});

describe("Pyranda's limbs", () => {
  it("are never filled with the outline's colour", () => {
    const own = creaturePalette.pyranda;
    expect(pyrandaMarks(own).limb).not.toBe(own.dark);
    const { layers } = creatureLayers("pyranda", "down");
    expect(layers.legL).not.toContain(`fill="${own.dark}"`);
  });
});
