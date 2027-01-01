import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/**
 * Courts have no background sound (owner, 10 Dec: "bỏ hết mấy cái tiếng đó
 * đi. Xoá luôn đừng bao giờ thêm lại nếu có design sân mới"). The court
 * ambience (a crowd, sea, forge or wind bed under every duel, and a drum
 * on a knockout at the Bamboo Dojo) was removed, and it must not come back
 * for any court, new courts included: a match plays its recorded song and
 * the effects, nothing under them (docs/music.md, "Courts have no
 * background sound").
 */
const ROOT = resolve(__dirname, "../..");
const CLIENT = join(ROOT, "apps/client/src");

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|tsx|js|mjs)$/.test(name) ? [path] : [];
  });
}

describe("courts have no background sound", () => {
  it("has no court ambience module", () => {
    expect(existsSync(join(CLIENT, "court-ambience.ts"))).toBe(false);
  });
  it("plays nothing keyed to the court in the client or the Reel sound", () => {
    const files = [
      ...sources(CLIENT),
      join(ROOT, "scripts/pvp-video/audio.spec.ts"),
      join(ROOT, "scripts/pvp-video/game-sound.ts"),
    ].filter((f) => !f.includes("/i18n/"));
    const found: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const [n, line] of text.split("\n").entries())
        if (
          /\bCourtAmbience\b|\/court-ambience["'.]|\bsetAmbience\b|\bambienceLevel\b|\bcourtAmbience\b|\bplayAmbience\b|\bambienceBed\b|\bcrowdBed\b|\bcourtBed\b/.test(
            line,
          )
        )
          found.push(`${relative(ROOT, file)}:${n + 1}: ${line.trim()}`);
    }
    expect(found).toEqual([]);
  });
  it("gives the audio manager no ambience or knockout cheer", async () => {
    const { AudioManager } = await import("../../apps/client/src/audio");
    const proto = AudioManager.prototype as unknown as Record<string, unknown>;
    for (const name of ["setAmbience", "cheer", "ambienceLevel"])
      expect(proto[name], name).toBeUndefined();
  });
});
