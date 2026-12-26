/**
 * How often the fighter you knocked out is on your phone's screen as a
 * duel's round ends (docs/knockout-finishes.md): bot duels on the courts
 * real rooms draw, with the game's own follow camera on the winner.
 *
 *   npx tsx scripts/finish-video/ko-in-view.ts <human|expert|hard> <games> <long|all> [shard] [shards]
 *
 * `long`: only champions whose basic reaches 600 or more, against each
 * other. Prints one JSON line: the rounds a knockout ended, in how many the
 * fallen was on screen, clear of the touch controls, and the distance.
 */
import {
  CHARACTERS,
  FIGHTER_IDS,
  type CharacterId,
} from "../../packages/shared/src/index.ts";
import { Arena } from "../../apps/server/src/simulation.ts";
import { BotBrain, type BotLevel } from "../../apps/server/src/bot.ts";
import { FollowCamera } from "../../apps/client/src/follow-camera.ts";
import { PHONE_PVP_ZOOM } from "../../apps/client/src/arena-viewport.ts";
import {
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
} from "../../apps/client/src/arena-courts.ts";

const [level, games, who] = [
  process.argv[2] as BotLevel,
  +process.argv[3],
  process.argv[4],
];
const shard = +(process.argv[5] ?? 0),
  shards = +(process.argv[6] ?? 1);
/** A phone in landscape, and its touch controls' sides as laid out on it. */
const VIEW = { width: 844, height: 390, sides: { left: 164, right: 234 } };
const STEP = 1000 / 30;

const ids = (FIGHTER_IDS as readonly CharacterId[]).filter(
  (id) => who === "all" || CHARACTERS[id].basic.range >= 600,
);
const out = { level, who, rounds: 0, onScreen: 0, clear: 0 };
const distances: number[] = [];

function duel(a: CharacterId, b: CharacterId, seed: number) {
  const arena = new Arena(`finish${seed}`);
  arena.rotateArenas = true;
  arena.add("A", "A", a);
  arena.add("B", "B", b);
  arena.bots.set("A", new BotBrain("A", level, seed));
  arena.bots.set("B", new BotBrain("B", level, seed * 7 + 3));
  arena.start();
  arena.acknowledgeInstructions("A");
  const cameras = { A: new FollowCamera(), B: new FollowCamera() };
  for (let t = 0; t < 30 * 60 * 12 && arena.phase !== "finished"; t++) {
    const fighting = arena.phase === "playing";
    arena.tick();
    if (!fighting) continue;
    const views = arena.players.map((p) => ({
      p,
      view: cameras[p.id as "A" | "B"].update(
        VIEW.width,
        VIEW.height,
        true,
        p,
        `${arena.round}`,
        STEP,
        false,
        STANDS,
        PHONE_PVP_ZOOM,
        COURT_APRON,
        0,
        COURT_BEYOND,
        VIEW.sides,
      ),
    }));
    if (arena.phase === ("playing" as string)) continue;
    const down = arena.players.find((p) => p.hp <= 0);
    const won = views.find((v) => v.p.hp > 0);
    if (!down || !won) continue;
    const { view } = won;
    const x = (down.x - view.x) * view.zoomX + VIEW.width / 2,
      y = (down.y - view.y) * view.zoomY + VIEW.height / 2;
    const seen = x > 0 && x < VIEW.width && y > 0 && y < VIEW.height;
    out.rounds++;
    if (seen) out.onScreen++;
    if (seen && x > VIEW.sides.left && x < VIEW.width - VIEW.sides.right)
      out.clear++;
    distances.push(Math.hypot(down.x - won.p.x, down.y - won.p.y));
  }
}

let k = 0;
for (let i = 0; i < ids.length; i++)
  for (let j = i + 1; j < ids.length; j++, k++)
    if (k % shards === shard)
      for (let g = 0; g < games; g++)
        duel(
          ...((g % 2 ? [ids[j], ids[i]] : [ids[i], ids[j]]) as [
            CharacterId,
            CharacterId,
          ]),
          5000 + k * 97 + g,
        );
distances.sort((a, b) => a - b);
console.log(
  JSON.stringify({
    ...out,
    medianDistance: Math.round(distances[distances.length >> 1] ?? 0),
  }),
);
