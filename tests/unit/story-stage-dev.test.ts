// The dev way into a story stage (story-stage-dev.ts, "PR E" of the story's
// step-4 handoff): it asks the server as the Lobby's bot match does, with a
// request the server's own schema accepts, and only development builds have it.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { storyStageRequestSchema } from "../../packages/shared/src/story/room-plan";

const live = { myId: "", connected: true };
const request = vi.fn(async (_event: string, _data?: unknown) => ({
  ok: true,
  id: "p1",
  token: "t",
  code: "c",
}));
const identity = vi.fn();
const toast = vi.fn();
const setStoryStage = vi.fn();
vi.mock("../../apps/client/src/app/app-state", () => ({
  setStoryStage,
  selected: "terradon",
  accountsUI: { account: { displayName: "Tester" } },
  get myId() {
    return live.myId;
  },
  get connected() {
    return live.connected;
  },
}));
vi.mock("../../apps/client/src/net/request", () => ({ request }));
vi.mock("../../apps/client/src/net/identity", () => ({ identity }));
vi.mock("../../apps/client/src/app/toast", () => ({ toast }));

const dev = () => import("../../apps/client/src/story/story-stage-dev");

beforeEach(() => {
  live.myId = "";
  live.connected = true;
  request.mockClear();
  identity.mockClear();
  toast.mockClear();
  setStoryStage.mockClear();
});

describe("startStoryStage", () => {
  it("sends story-stage with what the server's schema accepts, and takes the seat", async () => {
    const { startStoryStage } = await dev();
    const reply = await startStoryStage("c1-t1", true);
    expect(request).toHaveBeenCalledTimes(1);
    const [event, data] = request.mock.calls[0]!;
    expect(event).toBe("story-stage");
    expect(storyStageRequestSchema.safeParse(data).success).toBe(true);
    expect(data).toEqual({
      stageId: "c1-t1",
      encore: true,
      character: "terradon",
      name: "Tester",
      content: STORY_CONTENT,
    });
    expect(identity).toHaveBeenCalledWith(reply);
    // The battle reads the stage's rules while its room is on.
    expect(setStoryStage).toHaveBeenCalledWith({
      stageId: "c1-t1",
      encore: true,
      code: "c",
    });
  });

  it("asks nothing while you are in a room or the server is away", async () => {
    const { startStoryStage } = await dev();
    live.myId = "p0";
    expect((await startStoryStage("c1-t1")).ok).toBe(false);
    live.myId = "";
    live.connected = false;
    expect((await startStoryStage("c1-t1")).ok).toBe(false);
    expect(request).not.toHaveBeenCalled();
    expect(setStoryStage).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledTimes(2);
  });
});

describe("storyResultLine", () => {
  const base = { stageId: "c1-t2", encore: false, stars: 3, seconds: 41 };
  it("says lost, saved (with what was saved) and unsaved apart, stars counted from their bits", async () => {
    const { storyResultLine } = await dev();
    expect(storyResultLine({ ...base, status: "lost", stars: 0 })).toBe(
      "c1-t2: lost after 41s.",
    );
    expect(
      storyResultLine({
        ...base,
        encore: true,
        status: "saved",
        recorded: { stars: 7, added: 2, encore: true, paid: [] },
      }),
    ).toBe("c1-t2 (Encore): won in 41s (★★; saved ★★★).");
    expect(storyResultLine({ ...base, status: "unavailable" })).toBe(
      "c1-t2: won (★★), but it couldn't be saved.",
    );
  });
});

describe("the way in", () => {
  it("is opened by main.ts alone, in development builds", () => {
    const src = join(__dirname, "../../apps/client/src");
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (/\.ts$/.test(name)) files.push(path);
      }
    };
    walk(src);
    const opening = files.filter((f) =>
      /story\/story-stage-dev/.test(readFileSync(f, "utf8")),
    );
    expect(opening.map((f) => f.slice(src.length + 1))).toEqual(["main.ts"]);
    expect(readFileSync(join(src, "main.ts"), "utf8")).toMatch(
      /if \(import\.meta\.env\.DEV\)\s*void import\("\.\/story\/story-stage-dev"\)/,
    );
  });
});
