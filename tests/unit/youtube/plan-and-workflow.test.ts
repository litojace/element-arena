import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COMMANDS } from "../../../scripts/youtube/commands.mjs";
import { filmSeconds } from "../../../scripts/youtube/film-length.mjs";
import { refusals } from "../../../scripts/youtube/rules.mjs";

const ROOT = path.resolve(__dirname, "../../..");
const read = (file: string) => readFileSync(path.join(ROOT, file), "utf8");
const plan = JSON.parse(read("scripts/youtube/plan.json"));

describe("the YouTube plan", () => {
  it("has each video once, with its file", () => {
    const ids = plan.videos.map((v: any) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const v of plan.videos)
      expect(existsSync(path.join(ROOT, plan.mediaDir, v.file)), v.id).toBe(
        true,
      );
  });

  it("can read how long each film is, as its container says", () => {
    for (const v of plan.videos) {
      const bytes = readFileSync(path.join(ROOT, plan.mediaDir, v.file));
      expect(filmSeconds(bytes), v.id).toBeGreaterThan(1);
    }
    const reel = readFileSync(
      path.join(ROOT, plan.mediaDir, "27-teams-reel.mp4"),
    );
    expect(filmSeconds(reel)).toBeCloseTo(108.567, 1);
  });

  it("lacks nothing but the owner's own answers", () => {
    for (const v of plan.videos) {
      // One already on YouTube keeps a time that has passed.
      if (v.videoId) continue;
      // Judged at the owner's yes, so a publish time that passes later on
      // doesn't turn the tests red.
      const now = Date.parse(v.approved?.at) || Date.now();
      const why = refusals(v, plan, { now, action: "upload" });
      const slips = why.filter(
        (w) => !/^(approved|publicApproved|madeForKids) is missing/.test(w),
      );
      expect(slips, v.id).toEqual([]);
    }
  });

  it("follows the owner's answer about kids, unless they said otherwise", () => {
    expect(plan.madeForKidsAnswer.words).toBeTruthy();
    for (const v of plan.videos.filter((v: any) => "madeForKids" in v))
      expect(v.madeForKids, v.id).toBe(plan.madeForKidsAnswer.value);
  });

  it("names no price, coin amount or other game", () => {
    for (const v of plan.videos)
      expect(`${v.title}\n${v.description}\n${v.tags}`, v.id).not.toMatch(
        /[$€£]\s?\d|\d[\d,.]*\s*(coins?|void shards?|usd)\b|pok[eé]mon|nintendo/i,
      );
  });
});

describe("the YouTube workflow", () => {
  const code = read(".github/workflows/youtube.yml")
    .split("\n")
    .filter((line) => !line.trim().startsWith("#"));
  const text = code.join("\n");
  /** The lines under a key, down to the next one as shallow. */
  const under = (key: string) => {
    const start = code.findIndex((l) => l.trim() === `${key}:`);
    expect(start, key).toBeGreaterThanOrEqual(0);
    const depth = code[start].search(/\S/);
    const rest = code.slice(start + 1);
    const end = rest.findIndex((l) => l.trim() && l.search(/\S/) <= depth);
    return rest.slice(0, end < 0 ? undefined : end);
  };
  const keys = (lines: string[]) => {
    const depth = lines[0].search(/\S/);
    return lines.filter((l) => l.search(/\S/) === depth).map((l) => l.trim());
  };

  it("starts by hand only", () => {
    expect(keys(under("on"))).toEqual(["workflow_dispatch:"]);
  });

  it("offers every command the script has, and no other", () => {
    const list = /options:\s*\[([^\]]+)\]/.exec(text)![1];
    const offered = list
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    expect(offered).toEqual(Object.keys(COMMANDS));
  });

  it("refuses any ref but main before anything else", () => {
    const steps = text.slice(text.indexOf("steps:"));
    const [, first, second] = steps.split(/\n {6}- /);
    expect(first).toContain("if: github.ref != 'refs/heads/main'");
    expect(first).toContain("exit 1");
    expect(second).toContain("actions/checkout");
  });

  it("may only read the repository, one run at a time", () => {
    expect(under("permissions").map((l) => l.trim())).toEqual([
      "contents: read",
    ]);
    expect(text.match(/permissions:/g)).toHaveLength(1);
    expect(under("concurrency").map((l) => l.trim())).toEqual([
      "group: youtube",
      "cancel-in-progress: false",
    ]);
  });

  it("is the only one that uses the codes", () => {
    const users = readdirSync(path.join(ROOT, ".github/workflows")).filter(
      (f) => /YOUTUBE_/.test(read(`.github/workflows/${f}`)),
    );
    expect(users).toEqual(["youtube.yml"]);
  });

  it("gives the codes to one step, and inputs only through env", () => {
    const steps = text.split(/\n {6}- /);
    const withCodes = steps.filter((s) => s.includes("secrets."));
    expect(withCodes).toHaveLength(1);
    expect(withCodes[0].match(/secrets\.\w+/g)).toHaveLength(3);
    for (const line of code.filter((l) => l.includes("${{")))
      expect(line).toMatch(/^ {10}[A-Z_]+: \$\{\{ (secrets|inputs)\.\w+ \}\}$/);
  });
});
