import { describe, expect, it } from "vitest";
import { lumeLayers, rigAssets } from "../../apps/client/src/animation/assets";
import { lumeStrength } from "../../apps/client/src/animation/rig";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  DESIGNS,
  modernReplaces,
} from "../../apps/client/src/skins/modern-designs";
import type { ModernTheme } from "../../apps/client/src/skins/modern-fashion";

describe("glowing costume pieces (lume)", () => {
  it("gives only costumes with glowing pieces light layers, one per way of glowing", () => {
    const plain = rigAssets("voltkit", null, ["down"]);
    expect(plain.some((a) => a.key.includes("~lume-"))).toBe(false);
    const skin = "voltkit-modern-campus";
    (SKIN_ART as any)[skin] = {
      palette: {},
      accessories: ["modern-campus"],
      replaces: modernReplaces("campus", "voltkit"),
    };
    try {
      const assets = rigAssets("voltkit", { skin, stage: 1 } as any, ["down"]);
      const lit = assets.filter((a) => a.key.includes("~lume-"));
      expect(lit.length).toBeGreaterThan(0);
      for (const a of lit) {
        const base = a.key.replace(/~lume-.*$/, "");
        expect(
          lumeLayers.get(base)?.some((l) => l.key === a.key),
          a.key,
        ).toBe(true);
        // Same crop as its part, so it lies exactly over it.
        const part = assets.find((b) => b.key === base)!;
        expect([a.width, a.height, a.originX, a.originY, a.x, a.y]).toEqual([
          part.width,
          part.height,
          part.originX,
          part.originY,
          part.x,
          part.y,
        ]);
        // Only the glowing pieces show: everything else is hidden.
        const svg = decodeURIComponent(escape(atob(a.url.split(",")[1])));
        expect(svg).toContain("*{visibility:hidden}");
        expect(svg).toContain("lume-on");
      }
      // The headset's LED ring pulses and its status light blinks: two layers on the head-top piece.
      expect(
        lumeLayers
          .get(`rig-voltkit-down-flame~${skin}`)!
          .map((l) => l.kind)
          .sort(),
      ).toEqual(["blink", "pulse"]);
    } finally {
      delete (SKIN_ART as any)[skin];
    }
  });

  it("lets a glow fall off fully: its region is the whole picture, not the piece's box", () => {
    // A head halo is a flat ring a few units tall: a region cut from its own
    // box left no room for the blur, which was cut flat top and bottom
    // (owner, 15 Dec). Every Goldmend skin, every view, Stages II and III.
    const pct = (v: string) => (v.endsWith("%") ? parseFloat(v) : NaN);
    const ids = Object.keys(SKIN_ART)
      .filter((k) => (SKIN_ART as any)[k].goldmend)
      .map((k) => k.split("-")[0] as "astrabun");
    expect(ids).toHaveLength(18);
    for (const id of ids)
      for (const stage of [2, 3])
        for (const a of rigAssets(
          id,
          { skin: `${id}-goldmend`, stage } as any,
          ["down", "left", "up"],
        ).filter((x) => x.key.includes("~lume-"))) {
          const svg = decodeURIComponent(escape(atob(a.url.split(",")[1])));
          const f = svg.match(/<filter id="lume-glow"([^>]*)>/)![1];
          const attr = (n: string) =>
            f.match(new RegExp(` ${n}="([^"]+)"`))?.[1] ?? "";
          expect(attr("filterUnits"), a.key).toBe("userSpaceOnUse");
          expect(pct(attr("x")), a.key).toBeLessThanOrEqual(0);
          expect(pct(attr("y")), a.key).toBeLessThanOrEqual(0);
          expect(
            pct(attr("x")) + pct(attr("width")),
            a.key,
          ).toBeGreaterThanOrEqual(100);
          expect(
            pct(attr("y")) + pct(attr("height")),
            a.key,
          ).toBeGreaterThanOrEqual(100);
        }
  });

  it("keeps every glow in range and blinks well under three flashes a second", () => {
    for (const kind of ["pulse", "blink", "chase", "twinkle"] as const)
      for (const phase of [0, 1]) {
        let flashes = 0,
          was = false;
        for (let t = 0; t < 10; t += 1 / 120) {
          const v = lumeStrength(kind, phase, t);
          expect(v).toBeGreaterThanOrEqual(0);
          expect(v).toBeLessThanOrEqual(1);
          const on = v > 0.6;
          if (on && !was) flashes++;
          was = on;
        }
        // Per light, at most one flash a second (two phases: two a second in all).
        expect(flashes / 10, `${kind}${phase}`).toBeLessThanOrEqual(1.01);
      }
  });

  it("eases every light on and off: no frame jumps it (blinks fade, owner 16 Dec)", () => {
    for (const kind of ["pulse", "blink", "chase", "twinkle"] as const)
      for (const phase of [0, 1]) {
        let most = 0;
        for (let t = 1 / 60; t < 4; t += 1 / 60)
          most = Math.max(
            most,
            Math.abs(
              lumeStrength(kind, phase, t) -
                lumeStrength(kind, phase, t - 1 / 60),
            ),
          );
        // A blink used to jump 0.9 in one frame; eased, about a fifth.
        expect(most, `${kind}${phase}`).toBeLessThan(0.25);
      }
  });

  it("gives each champion in a collection its own design", () => {
    for (const [theme, byChampion] of Object.entries(DESIGNS) as [
      ModernTheme,
      Record<string, unknown>,
    ][]) {
      const fns = Object.values(byChampion);
      expect(new Set(fns).size, theme).toBe(fns.length);
      expect(fns.length, theme).toBeGreaterThanOrEqual(5);
    }
  });
});
