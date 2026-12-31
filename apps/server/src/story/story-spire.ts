/**
 * A wave or elite stage: the zone's Spire room, its one floor the stage's
 * (story-room.ts, SpireRules.playOwnFloor), and whoever the stage asks the
 * player to keep alive (escort.ts). One class per zone, made once.
 */
import type {
  Ability,
  Fighter,
  Input,
  Vec,
} from "../../../../packages/shared/src/index.js";
import type { spireEchoSpawnCandidate } from "../../../../packages/shared/src/spire-court.js";
import { STORY_ESCORT_NAMES } from "../../../../packages/shared/src/story/names.js";
import { SPIRE_ROOMS, type SpireArena } from "../spire.js";
import { StoryEscort } from "./escort.js";
import { storyRoom } from "./story-arena.js";
import { underTheBar, waveSpotFault } from "./wave-spots.js";

const storySpireRooms = new Map<number, ReturnType<typeof storySpireClass>>();
/** A zone's room, as every one of them is: the Spire's rules (SpireRules) on its raid. */
const zoneRoom = (zone: number) =>
  (SPIRE_ROOMS[zone] ?? SPIRE_ROOMS[1]) as typeof SpireArena;
const storySpireClass = (zone: number) =>
  class StorySpireArena extends storyRoom(zoneRoom(zone)) {
    private escort?: StoryEscort;
    /** When the escort last moved; not before the bell. */
    private steppedAt?: number;

    override start() {
      super.start();
      const { plan, playerId } = this.story.start;
      if (!plan.escort) return;
      // Seated once the raid has begun: its start keeps only its raiders.
      const name = STORY_ESCORT_NAMES[plan.escort];
      const escort = new StoryEscort(this, plan.escort, name, playerId);
      this.escort = escort;
      this.steppedAt = undefined;
      this.story.view = () => escort.snapshot();
      // Nobody waits for it to read the briefing.
      this.instructionsReady.push(escort.fighter.id);
    }

    /** The floor is won: nothing hurts the escort any more. */
    private get won() {
      return this.spire.state.clearedAt !== undefined;
    }
    override damageLimit(target: Fighter) {
      return target.body && this.won ? 0 : super.damageLimit(target);
    }
    override damage(
      target: Fighter,
      amount: number,
      owner: string,
      ability?: Ability,
    ) {
      // Nothing pushes a body: only its escort's own rules move it.
      const still =
        ability && target.body ? { ...ability, knockback: 0 } : ability;
      super.damage(target, amount, owner, still);
    }
    override heal(p: Fighter, amount: number, abilityId?: string) {
      if (p.body) this.escort?.heal(amount);
      else super.heal(p, amount, abilityId);
    }

    override botTargetWeight(p: Fighter, by?: Fighter) {
      return this.escort?.weight(p, by) ?? super.botTargetWeight(p, by);
    }
    override botInput(bot: Fighter, input: Input) {
      const played = super.botInput(bot, input);
      return this.escort?.guardInput(bot, played) ?? played;
    }

    /** No wave before the escort's own opening is done. */
    protected override floorWaits() {
      return !!this.escort?.opens;
    }

    private get player() {
      return this.players.find((p) => p.id === this.story.start.playerId);
    }
    /** In the player's view, clear of the wave bar, of each other's names and of the touch buttons (wave-spots.ts). */
    protected override echoSpot(
      ...tried: Parameters<typeof spireEchoSpawnCandidate>
    ) {
      const spot = super.echoSpot(...tried);
      return this.player ? underTheBar(spot, this.player.y) : spot;
    }
    protected override spotFault(spot: Vec, others: readonly Vec[]) {
      return waveSpotFault(spot, others, this.player);
    }

    /** The stage is lost with its escort, whatever the floor says. */
    protected override stepOutcome() {
      if (this.escort) {
        this.escort.step(this.time - (this.steppedAt ?? this.time));
        this.steppedAt = this.time;
        this.story.facts.escortLowest = this.escort.lowest;
        if (this.escort.fighter.hp <= 0) return this.finish(false);
      }
      super.stepOutcome();
    }
    protected override finishMessage(won: boolean) {
      const lost = !won && this.escort?.fighter.hp === 0;
      return (lost && this.escort?.row.lost) || super.finishMessage(won);
    }
  };

export function storySpireRoom(zone: number) {
  let room = storySpireRooms.get(zone);
  if (!room) storySpireRooms.set(zone, (room = storySpireClass(zone)));
  return room;
}
