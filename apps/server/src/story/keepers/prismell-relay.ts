/**
 * What Lumoth and Halcyra do about the light while Prismell's shield is up
 * and nothing is about to land. The raid's own stand-in rule
 * (raid-prismatail.ts, botHint) parks every stand-in in the beam and leaves
 * the mirrors to the first seat, which in the story is yours. So, in this
 * order:
 *
 * 1. you are down: help you up;
 * 2. one ally takes the light for you, as a link when you are out of the
 *    skylight's reach, or in your place once you are hurt;
 * 3. one turns a mirror you aren't at, from its far side;
 * 4. whoever has nothing to do waits, out of the skylight's reach.
 *
 * The allies carry the light "Polished", the raid's own blessing: it
 * doesn't burn them. Without it they went down about five times a fight
 * (nobody could win the "nobody goes down" star), and with the allies kept
 * out of the beam the player burned twice as much and lost more (Normal
 * bots, 22 Dec 2026; docs/balance-runs/story-c5.md).
 */
import {
  CHARACTERS,
  normalize,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import {
  PRISMATAIL,
  mirrorReaches,
} from "../../../../../packages/shared/src/raid-prismatail.js";
import { RAID } from "../../../../../packages/shared/src/raid.js";
import type { Point } from "../../court-route.js";
import type { RaidStoryContext } from "../../raid-story.js";
import { walkRound } from "./ally-moves.js";
import type { KeeperSeats } from "./keeper.js";

/** How far from the skylight, and from you, a link still carries the light. */
const REACH = PRISMATAIL.range - 20;
/** Under this share of your health an ally takes the light from you. */
const SPARES_YOU = 0.7;
/** Where it stands then: this near the skylight, so the light picks it. */
const IN_YOUR_PLACE = 60;
/** A mirror this near you is yours to turn. */
const YOURS = 200;
/** An ally turns a mirror from this far past it. */
const PAST_MIRROR = 95;
/**
 * Where an ally with nothing to do waits, by seat: out of reach of the
 * skylight, of you beside it and of the heart, or the light would run
 * through it and open the shield without you or without a mirror.
 */
const WAITS: readonly Point[] = [
  { x: 660, y: 180 },
  { x: 660, y: 720 },
];
/** Below this line you are on the lower pair of mirrors. */
const LOWER_ROW = 520;

/** A link follows you in steps of this, so it isn't sent a new way each tick. */
const STEP = 20;

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const onGrid = (p: Point): Point => ({
  x: Math.round(p.x / STEP) * STEP,
  y: Math.round(p.y / STEP) * STEP,
});

/** The light doesn't burn an ally (the raid's "Polished"). */
export function polish({ arena }: RaidStoryContext, ally: Fighter) {
  arena.raid.rites[ally.id] ??= ["polished"];
}

/**
 * The allies' part in the relay, for one fight: each tick one ally's input,
 * or undefined to leave it to the raid's own rules (something is about
 * to land, the heart is open, or it carries the second beam).
 */
export function relayHelp({ allies }: KeeperSeats) {
  const stepTo = walkRound();
  /** Walk to a spot, round the pillars, then stand. */
  const walk = (bot: Fighter, calm: Input, to: Point): Input => {
    if (apart(bot, to) < 14) return { ...calm, dx: 0, dy: 0 };
    const d = stepTo(bot, to);
    return { ...calm, dx: d.x, dy: d.y };
  };
  return (
    ctx: RaidStoryContext,
    bot: Fighter,
    input: Input,
    you: Fighter,
  ): Input | undefined => {
    const { arena } = ctx;
    const { raid } = arena;
    if (raid.exposedUntil > arena.time || raid.warnings.length)
      return undefined;
    const calm = { ...input, basic: false, skill: -1, dash: false };
    if (you.hp <= 0)
      return apart(bot, you) <= RAID.reviveRange * 0.6
        ? { ...calm, dx: 0, dy: 0 }
        : walk(bot, calm, onGrid(you));

    const standing = arena
      .heroes()
      .filter((p) => allies.includes(p.id) && p.hp > 0);
    const seat = standing.indexOf(bot);
    const waits = () => walk(bot, calm, WAITS[seat % WAITS.length]);
    // Two people, two beams (the Encore's last chapter): one ally carries the
    // second beam, by the raid's own rule.
    if (raid.phase === 3 && raid.partySize > 1)
      return seat === 0 ? undefined : waits();

    const { source } = PRISMATAIL;
    const far = apart(you, source);
    const hurt = you.hp < CHARACTERS[you.character].health * SPARES_YOU;
    // Halcyra carries, whoever else stands turns the mirrors.
    const link =
      far > REACH || hurt
        ? (standing.find((p) => p.character === "halcyra") ?? standing[0])
        : undefined;
    if (link === bot) {
      const d = normalize(you.x - source.x, you.y - source.y);
      const at = Math.min(far > REACH ? REACH : IN_YOUR_PLACE, far / 2);
      return walk(
        bot,
        calm,
        onGrid({ x: source.x + d.x * at, y: source.y + d.y * at }),
      );
    }
    // One pair of hands on the mirrors, so no arrow is turned past its mark.
    const turns = standing.find((p) => p !== link) === bot;
    return (turns && turnMirror(ctx, bot, calm, you, walk)) || waits();
  };
}

/** Turn the first mirror of your row that points the wrong way and isn't yours. */
function turnMirror(
  { arena: { raid }, boss }: RaidStoryContext,
  bot: Fighter,
  calm: Input,
  you: Fighter,
  walk: (bot: Fighter, calm: Input, to: Point) => Input,
): Input | undefined {
  const row = you.y > LOWER_ROW ? [2, 3] : [0, 1];
  for (const [i, index] of row.entries()) {
    const mirror = raid.mirrors?.[index],
      onto = i === 0 ? raid.mirrors?.[row[1]] : boss;
    if (
      !mirror ||
      !onto ||
      mirrorReaches(mirror, onto) ||
      apart(you, mirror) < YOURS
    )
      continue;
    const spot = { x: mirror.x + PAST_MIRROR, y: mirror.y };
    if (apart(bot, spot) > 15) return walk(bot, calm, spot);
    return {
      ...calm,
      dx: 0,
      dy: 0,
      aimX: mirror.x,
      aimY: mirror.y,
      basic: true,
    };
  }
  return undefined;
}
