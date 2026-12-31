// The owner renamed a boss for 2.0 only (boss-shown-names.ts). Apps 1.x and
// 2.0 share one server, so what the server can send keeps the old name, and
// nothing 2.0 shows may still have it.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { titleName } from "../../apps/client/src/cosmetic-names";
import { missionFeatExamples } from "../../apps/client/src/mission-help";
import {
  bossName,
  raidBossTitle,
  raidChapterLines,
  raidPerk,
  rewardGoal,
} from "../../apps/client/src/raid-words";
import {
  spireAscendantName,
  spireBossLead,
  spireFinishTip,
  spireFloorName,
  spireGuideTitle,
  spireMechanicBorrowed,
} from "../../apps/client/src/spire-words";
import { storyLine } from "../../apps/client/src/story/story-lines";
import {
  BOSS_RENAMES,
  shownBossWords,
} from "../../packages/shared/src/boss-shown-names";
import { MISSIONS } from "../../packages/shared/src/shop";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { RAID_BOSSES } from "../../packages/shared/src/raid-roster";
import {
  SPIRE_ELITE_MECHANICS,
  SPIRE_FLOORS,
  SPIRE_ZONES,
} from "../../packages/shared/src/spire";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { KEEPER_TITLES } from "../../packages/shared/src/story/keeper-titles";
import { renamed, renamedSource } from "../../scripts/rename-boss/rules";
import { ROOT, shownFiles } from "../../scripts/rename-boss/shown-files";

const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const WAS = BOSS_RENAMES.map((r) => r.was);
const NOW = BOSS_RENAMES.map((r) => r.now);
const has = (names: string[], line: string) =>
  names.some((name) => line.includes(name));
const sources = (folder: string) =>
  readdirSync(join(ROOT, folder), { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".ts"))
    .map((f) => join(folder, f));

describe("the server and 1.x keep a renamed boss's old name", () => {
  it("never writes the new name in the server or the shared data", () => {
    const home = join("packages/shared/src", "boss-shown-names.ts");
    const wrong = [
      ...sources("apps/server/src"),
      ...sources("packages/shared/src"),
    ]
      .filter((f) => f !== home)
      .filter((f) => has([...NOW, "boss-shown-names"], codeOf(read(f))));
    expect(wrong).toEqual([]);
  });

  it("leaves the shared names a room sends as they were", () => {
    expect(RAID_BOSSES.tidewyrm.name).toBe("Tidelotl");
    expect(SPIRE_ZONES[2].ascendant).toBe("Ascendant Tidelotl");
    // 1.x looks this one up word for word.
    expect(STORY_LINES.c2TideBack).toBe("Tidelotl lets the tide come back.");
    expect(KEEPER_TITLES.c2.title).toBe("Tidelotl's Bestie");
  });
});

describe("2.0 shows a renamed boss's new name", () => {
  it("in every line of every language", () => {
    const old = Object.entries(MESSAGES).flatMap(([locale, lines]) =>
      Object.entries(lines)
        .filter(([, line]) => has(WAS, line))
        .map(([key]) => `${locale} ${key}`),
    );
    expect(old, "run scripts/rename-boss/apply.ts").toEqual([]);
  });

  it("on the website", () => {
    const pages = execFileSync("git", ["ls-files", "apps/site/*.html"], {
      cwd: ROOT,
      encoding: "utf8",
    })
      .trim()
      .split("\n");
    expect(pages.length).toBeGreaterThan(5);
    expect(pages.filter((f) => has(WAS, read(f)))).toEqual([]);
    // Nothing left for the script to do, in the files it changes.
    const left = shownFiles().filter((f) => renamedSource(read(f)) !== read(f));
    expect(left, "run scripts/rename-boss/apply.ts").toEqual([]);
  });

  it("wherever the shared data or a server line is shown", () => {
    const boss = "tidewyrm";
    const zone = SPIRE_ZONES[2];
    const said = [
      bossName(boss),
      raidBossTitle({ boss, name: "Tidelotl" }),
      raidBossTitle({ boss, name: "Ascendant Tidelotl", variant: "ascendant" }),
      titleName("Tidelotl's Bestie"),
      spireAscendantName(zone),
      spireBossLead(zone),
      spireGuideTitle(zone),
      spireFloorName(SPIRE_FLOORS[20], zone),
      spireFinishTip(
        "Ascendant Tidelotl stands unbroken. Climb again from floor 11.",
      ),
      storyLine(STORY_LINES.c2TideBack),
      storyLine("STRANDED! Tidelotl is flopping on dry land. Hit it now!"),
      ...Object.keys(SPIRE_ELITE_MECHANICS).map((id) =>
        spireMechanicBorrowed(id as keyof typeof SPIRE_ELITE_MECHANICS),
      ),
      ...raidChapterLines(boss).flatMap((c) => [c.objective, c.detail]),
      ...(["voltkit", "mossloth"] as const).map(
        (c) => raidPerk(boss, c)?.text ?? "",
      ),
      ...RAID_REWARDS.map(rewardGoal),
      ...MISSIONS.flatMap((m) => missionFeatExamples(m.id)),
    ];
    expect(said.filter((line) => has(WAS, line))).toEqual([]);
    expect(said[0]).toBe("Crabalot");
    expect(said[2]).toBe("Ascendant Crabalot");
    expect(said[3]).toBe("Crabalot's Bestie");
    expect(said.filter((line) => has(NOW, line)).length).toBeGreaterThan(12);
  });

  it("in every word written in the app's own code", () => {
    const old = sources("apps/client/src").filter((f) =>
      codeOf(read(f))
        .split("\n")
        // A soundscape's note on why a page is quiet: nobody reads it.
        .filter((line) => !/^\s*silent:/.test(line))
        .some((line) =>
          WAS.some((was) => new RegExp(`\\b${was}\\b`).test(line)),
        ),
    );
    expect(old).toEqual([]);
  });

  it("never reads a boss's name past bossName()", () => {
    const past = sources("apps/client/src")
      .filter((f) => !f.endsWith("/raid-words.ts"))
      .filter((f) => /RAID_BOSSES\[[^;\n]*?\]!?\.name\b/.test(codeOf(read(f))))
      // Inside shownBossWords(…).
      .filter((f) => !f.endsWith("/mission-help.ts"));
    expect(past).toEqual([]);
  });
});

describe("the rename's rules", () => {
  it("make Korean particles agree with the new last sound", () => {
    expect(renamed("Tidelotl로 가요")).toBe("Crabalot으로 가요");
    expect(renamed("Tidelotl로는 안 돼요")).toBe("Crabalot으로는 안 돼요");
    expect(renamed("Tidelotl이 Tidelotl을 봐요")).toBe(
      "Crabalot이 Crabalot을 봐요",
    );
  });
  it("change nothing the second time, and leave comments and other words", () => {
    const once = renamedSource('// Tidelotl\n"a.tidelotl-s": "Tidelotl, hi",');
    expect(once).toBe('// Tidelotl\n"a.tidelotl-s": "Crabalot, hi",');
    expect(renamedSource(once)).toBe(once);
    expect(shownBossWords("Tidefin")).toBe("Tidefin");
  });
  it("cover the lines that come with main's next join", () => {
    expect(renamed("Tidelotl은 바다 때문이 아니랬어요.")).toBe(
      "Crabalot은 바다 때문이 아니랬어요.",
    );
  });
});

/** The file without its comments. */
function codeOf(source: string) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
}
