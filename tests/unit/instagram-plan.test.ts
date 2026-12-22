import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PARTY_SIZE } from "../../apps/server/src/party";
import { CHARACTERS, EX, RULES } from "../../packages/shared/src/index";
import { RAID_BOSS_ORDER } from "../../packages/shared/src/raid-roster";
import { SPIRE_BUILT_TOP } from "../../packages/shared/src/spire";

// The Instagram plan (docs/instagram.md, "Running the account"):
// scripts/instagram/publish.mjs posts each item from apps/site/social/,
// which the website serves for Meta to fetch. These checks keep the plan
// postable and within the owner's rules before it goes out on its own.
const ROOT = path.resolve(__dirname, "../..");
const plan = JSON.parse(
  readFileSync(path.join(ROOT, "scripts/instagram/plan.json"), "utf8"),
);
const SOCIAL = path.join(ROOT, "apps/site/social");

describe("instagram plan", () => {
  it("serves every picture and video it posts from the website", () => {
    expect(plan.mediaBase).toBe("https://tussletails.com/social/");
    for (const p of plan.posts)
      for (const f of [p.image, p.video, p.cover, ...(p.images ?? [])].filter(
        Boolean,
      )) {
        const file = path.join(SOCIAL, f);
        expect(existsSync(file), f).toBe(true);
        // Meta takes JPEG pictures only, and fetches them over the web.
        if (f !== p.video) expect(f, f).toMatch(/\.jpg$/);
        // A Reel of a whole match runs 2 to 3 minutes (about 50 to 80 MB at
        // the 3.5 Mbps it is filmed at): under GitHub's 100 MB per file.
        expect(statSync(file).size, f).toBeLessThan(
          f === p.video ? 95_000_000 : 8_000_000,
        );
      }
  });

  it("gives each item one kind, a time in Pacific time and a unique id", () => {
    const ids = new Set();
    for (const p of plan.posts) {
      expect(["feed", "carousel", "reel", "story"], p.id).toContain(p.kind);
      // -08:00 in winter, -07:00 in summer: always US Pacific.
      expect(p.at, p.id).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:00-0[78]:00$/);
      expect(Number.isNaN(Date.parse(p.at)), p.id).toBe(false);
      expect(ids.has(p.id), p.id).toBe(false);
      ids.add(p.id);
      if (p.kind === "reel") expect(p.video && p.cover, p.id).toBeTruthy();
      // A carousel takes 2 to 10 pictures through the API, each once.
      else if (p.kind === "carousel") {
        expect(p.images.length, p.id).toBeGreaterThanOrEqual(2);
        expect(p.images.length, p.id).toBeLessThanOrEqual(10);
        expect(new Set(p.images).size, p.id).toBe(p.images.length);
      } else expect(p.image, p.id).toBeTruthy();
    }
  });

  it("keeps captions within Instagram's limits and the owner's rules", () => {
    const firstLines = new Set();
    for (const p of plan.posts.filter((p: any) => p.kind !== "story")) {
      expect(p.caption.length, p.id).toBeLessThanOrEqual(2200);
      // At most five hashtags (Instagram's cap since December 2025).
      expect((p.caption.match(/#\w+/g) ?? []).length, p.id).toBeLessThanOrEqual(
        5,
      );
      expect(p.caption, p.id).toContain("#TussleTails");
      // Only the game's own name: no other game, company or their tags.
      expect(p.caption, p.id).not.toMatch(/pok[eé]mon|nintendo/i);
      // publish.mjs knows a post is up by its first line: each is unique,
      // but for an archived original (replacedBy) and its repost.
      if (p.replacedBy) continue;
      const first = p.caption.split("\n")[0].trim();
      expect(firstLines.has(first), p.id).toBe(false);
      firstLines.add(first);
    }
  });

  it("pairs each repost with its archived original", () => {
    const byId = new Map(plan.posts.map((p: any) => [p.id, p]));
    const first = (p: any) => p.caption.split("\n")[0].trim();
    for (const p of plan.posts) {
      if (p.repostOf) {
        const original: any = byId.get(p.repostOf);
        expect(original?.replacedBy, p.id).toBe(p.id);
        expect(first(p), p.id).toBe(first(original));
        expect(Date.parse(p.at), p.id).toBeGreaterThan(Date.parse(original.at));
      }
      if (p.replacedBy)
        expect((byId.get(p.replacedBy) as any)?.repostOf, p.id).toBe(p.id);
    }
  });

  it("states How to play's numbers as the game has them now", () => {
    // Owner, 6 Dec: always the latest information (a match's first orb
    // moved from 12 s to 8 s in #979 and the caption still said 12).
    const pct = (n: number) => `${Math.round(n * 100)}%`;
    for (const p of plan.posts.filter(
      (p: any) =>
        p.id.startsWith("16-how-to-play") && p.caption && !p.replacedBy,
    )) {
      const c: string = p.caption;
      expect(c, p.id).toContain(`${RULES.orbFirstPvp} s into a round`);
      expect(c, p.id).toContain(`${RULES.orbFirst} s in raids`);
      expect(c, p.id).toContain(`every ${RULES.orbInterval} s`);
      expect(c, p.id).toContain(`green heals ${pct(RULES.orbHeal)}`);
      expect(c, p.id).toContain(`gold fills ${RULES.orbEnergy}%`);
      expect(c, p.id).toContain(`${RULES.roundSeconds / 60} minutes each`);
      expect(c, p.id).toContain(`first to ${RULES.roundsToWin} wins`);
      expect(c, p.id).toContain(
        `${pct(EX.damage - 1)} harder, ${pct(EX.radius - 1)} wider`,
      );
    }
  });

  it("states the App Store launch's numbers as the game has them now", () => {
    const { at, caption } = plan.posts.find(
      (p: any) => p.id === "30-app-store-reel",
    );
    // Once it is out, a new champion or boss must not turn this red.
    if (Date.parse(at) < Date.now()) return;
    const fighters = Object.values(CHARACTERS);
    const elements = new Set(fighters.map((c) => c.element));
    expect(caption).toContain(
      `${fighters.length} fighters, ${elements.size} elements`,
    );
    expect(caption).toContain(
      `${RAID_BOSS_ORDER.length} giant raid bosses, solo or with up to ${PARTY_SIZE - 1} friends`,
    );
    expect(caption).toContain(`The Spire: ${SPIRE_BUILT_TOP} floors`);
  });

  it("can be stopped and waits for the owner", () => {
    expect(typeof plan.paused).toBe("boolean");
    expect(Number.isNaN(Date.parse(plan.approval.sentAt))).toBe(false);
  });
});
