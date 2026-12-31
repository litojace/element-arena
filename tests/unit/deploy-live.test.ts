import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  COMPARE_LIMIT,
  SERVICES,
  deployDue,
  outcome,
  reachesPlayers,
} from "../../scripts/deploy-live.mjs";

const read = (file: string) =>
  readFileSync(join(__dirname, "../..", file), "utf8");
const ahead = (...files: string[]) => ({
  status: "ahead",
  files: files.map((filename) => ({ filename })),
});

describe("Deploy live (scripts/deploy-live.mjs)", () => {
  it("deploys only when a file that reaches players changed", () => {
    expect(deployDue(ahead("docs/a.md", "tests/unit/a.test.ts")).due).toBe(
      false,
    );
    expect(deployDue(ahead("docs/a.md", "apps/server/src/bot.ts")).due).toBe(
      true,
    );
    expect(deployDue({ status: "identical", files: [] }).due).toBe(false);
  });

  it("never goes back to an older commit", () => {
    const behind = { ...ahead("apps/server/src/bot.ts"), status: "behind" };
    expect(deployDue(behind).due).toBe(false);
  });

  it("deploys when a file left the game, or the list was cut short", () => {
    expect(
      deployDue({
        status: "ahead",
        files: [
          { filename: "docs/old.ts", previous_filename: "scripts/old.ts" },
        ],
      }).due,
    ).toBe(true);
    const many = Array.from({ length: COMPARE_LIMIT }, (_, i) => `docs/${i}`);
    expect(deployDue(ahead(...many)).due).toBe(true);
  });

  it("skips exactly what Render's build filter skips", () => {
    const ignored = read("render.yaml")
      .split("ignoredPaths:")[1]
      .split(/^\s*startCommand/m)[0]
      .match(/^\s+- .+$/gm)!
      .map((line) => line.replace(/^\s+- "?|"$/g, ""));
    for (const glob of ignored)
      expect(reachesPlayers(glob.replace(/\*\*/g, "x").replace("*", "y"))).toBe(
        false,
      );
    expect(ignored).toHaveLength(5);
    for (const file of ["render.yaml", "package.json", "scripts/a.mjs"])
      expect(reachesPlayers(file)).toBe(true);
  });

  it("knows a deploy that ended from one that goes on", () => {
    expect(outcome("live")).toBe("live");
    for (const s of ["build_failed", "update_failed", "pre_deploy_failed"])
      expect(outcome(s)).toBe("failed");
    expect(outcome("canceled")).toBe("failed");
    for (const s of ["created", "queued", "build_in_progress"])
      expect(outcome(s)).toBe("going");
  });

  it("the server goes first, and merges don't deploy by themselves", () => {
    expect(SERVICES.map((s) => s.name)).toEqual([
      "element-arena",
      "2D-POKEMON",
    ]);
    expect(read("render.yaml")).toMatch(/^\s+autoDeployTrigger: "off"$/m);
  });

  it("a push with a migration goes live at once", () => {
    const push = read(".github/workflows/deploy-live.yml").match(
      /push:[\s\S]*?schedule:/,
    )![0];
    expect(push).toContain("supabase/migrations/**");
  });
});
