/**
 * The real game server for the clip, on a clock the film moves: `live` runs it
 * as ever while the pages open, `pause` stops it, and each `step` is one frame.
 * One JSON command a line in, one answer a line out (clip.spec.ts).
 */
import { mock } from "node:test";
import { createInterface } from "node:readline";
import { createArenaServer } from "../../apps/server/src/server";
import type { StoryStore } from "../../apps/server/src/story/store";
import { PLAZA } from "../../packages/shared/src/plaza";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { fakeAccounts } from "../../tests/helpers/accounts";
import { CAST } from "./cast";
import { FPS, frameAt } from "./film-clock";

mock.timers.enable({ apis: ["Date"], now: Date.now() });

const accounts = fakeAccounts(),
  playing = CAST.filter((p) => p.party);
for (const p of CAST)
  accounts.users.set(p.token, {
    ...accounts.add(false).account,
    id: p.id,
    displayName: p.name,
  });
accounts.provider.rpc = async (token, name) => {
  const me = accounts.users.get(token)!;
  if (name === "arena_blocked_players") return [];
  if (name === "arena_friends")
    return {
      code: "ABCDEF12",
      friends: playing
        .filter((p) => p.id !== me.id && playing.some((q) => q.id === me.id))
        .map((p) => ({ id: p.id, name: p.name })),
      incoming: [],
      outgoing: [],
    };
  if (name === "arena_my_avatar")
    return CAST.find((p) => p.id === me.id)!.avatar;
  // (What the harness's account API says each page wears.)
  if (name === "arena_my_looks")
    return { voltkit: { skin: "voltkit-stormcrown", stage: 2 } };
  return {};
};
const store: StoryStore = {
  async progressOf(accountId) {
    const stages = playing.some((p) => p.id === accountId)
      ? STORY_CHAPTERS.map((c) => c.finale)
      : [];
    return {
      stages: stages.map((id) => ({
        id,
        stars: 3,
        bestSeconds: 60,
        clears: 1,
        encore: false,
      })),
      claims: [],
    };
  },
  async recordStage() {
    throw new Error("the clip wins no stage");
  },
  async claimed() {
    throw new Error("the clip opens no card");
  },
};
const server = createArenaServer({
  accounts: accounts.provider,
  autoTick: false,
  story: {
    enabled: true,
    releases: STORY_CHAPTERS.map((c) => ({ chapter: c.id, released: true })),
    store,
  },
});
/** Time on by one of the film's frames; the Plaza steps when it is due. */
let frames = 0;
const frame = () => {
  mock.timers.tick(frameAt(frames + 1) - frameAt(frames));
  frames++;
  if (
    Math.floor((frames * PLAZA.tick) / FPS) >
    Math.floor(((frames - 1) * PLAZA.tick) / FPS)
  )
    server.plazaStep();
};
let live: ReturnType<typeof setInterval> | undefined;
const COMMANDS: Record<string, () => unknown> = {
  live: () => (live = setInterval(frame, 1000 / FPS)) && true,
  pause: () => (clearInterval(live), true),
  step: () => (frame(), true),
};
server.http.listen(Number(process.env.CLIP_SERVER_PORT), "127.0.0.1", () =>
  console.log('"ready"'),
);
createInterface({ input: process.stdin }).on("line", (line) =>
  console.log(JSON.stringify(COMMANDS[line]!())),
);
