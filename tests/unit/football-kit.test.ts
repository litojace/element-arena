import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it } from "vitest";
import {
  creatureLayers,
  creatureSvg,
} from "../../apps/client/src/creature-design";
import { kitLook } from "../../apps/client/src/skins/football-kit";

/*
 * The pitch bots' football kits (skins/football-kit.ts): cut from each
 * champion's own body, so whoever plays is dressed whole from every side.
 */
describe("football kits", () => {
  const dressed = (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) =>
    ([0, 1] as const).flatMap((side) =>
      (["down", "left", "right", "up"] as const).map((view) => ({
        id,
        side,
        view,
        svg: creatureSvg(id, view, undefined, undefined, "normal", {
          skin: "",
          kit: { side, number: 7 },
        }),
        bare: creatureSvg(id, view),
      })),
    ),
  );

  it("dresses every champion in every view, with ids of its own", () => {
    for (const { id, side, view, svg, bare } of dressed) {
      const at = `${id} ${side} ${view}`;
      expect(svg.length, at).toBeGreaterThan(bare.length + 500);
      expect(svg, `${at}: a shirt`).toContain("-kit-shirt-cut");
      expect(svg, `${at}: shorts`).toContain("-kit-shorts-cut");
      const ids = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
      expect(new Set(ids).size, at).toBe(ids.length);
      // Everything it points at is there: a missing clip hides a shirt.
      for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g))
        expect(ids, `${at}: ${ref}`).toContain(ref);
    }
  });

  const worn = (id: CharacterId, side: 0 | 1 = 0) =>
    creatureLayers(id, "down", "normal", {
      skin: "",
      kit: { side, number: 7 },
    }).layers;
  it("cuts no sleeve across arms that curl up past it", () => {
    expect(worn("shadopus").armL).not.toContain("-kit-");
    expect(worn("voltkit").armL).toContain("-kit-");
  });
  it("empties the hands, and leaves the lantern on Duskveil's tail", () => {
    expect(worn("duskveil").tail).toContain("data-held");
    expect(worn("astrabun").armR).not.toContain("data-held");
  });

  it("uses no mask: Safari's flat fallback draws none", () => {
    for (const { svg, bare } of dressed)
      expect((svg.match(/<mask/g) ?? []).length).toBeLessThanOrEqual(
        (bare.match(/<mask/g) ?? []).length,
      );
  });

  it("tells every kit apart, so no two share a cached picture", () => {
    const looks = [
      kitLook({ side: 0, number: 7 }),
      kitLook({ side: 1, number: 7 }),
      kitLook({ side: 0, number: 9 }),
    ];
    expect(new Set(looks.map((l) => l.skin)).size).toBe(3);
  });
});
