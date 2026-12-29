/**
 * The room a floor game is played in: the Spire's open floor (zone 1's
 * court with no cover), with no waves, no orbs and no time limit, and the
 * game's own rules in their place (floor-games.ts). Your basic, dash and
 * jump work; skills and the ultimate rest. It can't be lost, only left.
 */
import {
  CHARACTERS,
  type CharacterId,
  type Fighter,
  type Input,
} from "../../../../../packages/shared/src/index.js";
import type { StoryLine } from "../../../../../packages/shared/src/story/lines.js";
import { storySpireFloor } from "../../../../../packages/shared/src/story/spire-floor.js";
import type { StoryFloorGameId } from "../../../../../packages/shared/src/story/types.js";
import { SpireArena } from "../../spire.js";
import { storyRoom } from "../story-arena.js";
import type { FloorGame } from "./floor-game.js";
import { FLOOR_GAMES } from "./floor-games.js";

/** The champion whose kit a body names and never uses: one with no passive. */
const BODY_KIT = "voltkit";

export class FloorRoom extends storyRoom(SpireArena) {
  private game?: FloorGame;
  /** When the game last stepped; unset until the bell. */
  private steppedAt?: number;
  /** What the stage's end reads, once its game has won it. */
  private endLine?: StoryLine;

  constructor(
    code: string,
    private readonly gameId: StoryFloorGameId,
  ) {
    super(code);
  }

  override start() {
    const { plan } = this.story.start;
    const { floor, def } = storySpireFloor(plan);
    this.playOwnFloor(floor, def);
    this.spire.state.open = true;
    super.start();
    this.raid.message = "";
    const player = this.story.player(this);
    if (!player)
      throw new Error(`Story stage ${plan.stageId}: the player isn't seated`);
    this.game = FLOOR_GAMES[this.gameId]({
      arena: this,
      run: this.story,
      player,
      seat: (id, name, body, side) => this.seat(id, name, body, side),
      stand: (champion) => this.stand(champion),
      leave: (who) => this.unseat(who),
      say: (line) => (this.raid.message = line),
      finish: (line) => {
        this.endLine = line;
        this.finish(true);
      },
    });
    this.story.view = () => this.game?.snapshot() ?? {};
  }

  /** A body joins a side; the fight doesn't wait for it to be ready. */
  private seat(
    id: string,
    name: string,
    body: NonNullable<Fighter["body"]>,
    side: "yours" | "theirs",
  ) {
    const p = this.join(id, name, BODY_KIT, side === "yours" ? 0 : 1);
    p.body = body;
    return p;
  }
  /** One of your party, who only watches. */
  private stand(champion: CharacterId) {
    return this.join(
      `stands-${champion}`,
      CHARACTERS[champion].name,
      champion,
      0,
    );
  }
  private join(id: string, name: string, champion: CharacterId, team: number) {
    const p = this.add(id, name, champion);
    Object.assign(p, { team, ready: true, locked: true });
    this.instructionsReady.push(id);
    return p;
  }
  private unseat(who: Fighter) {
    this.players = this.players.filter((p) => p !== who);
    this.instructionsReady = this.instructionsReady.filter(
      (id) => id !== who.id,
    );
  }

  override submit(p: Fighter, input: Input) {
    const allowed = this.game?.allow?.(input) ?? input;
    super.submit(p, { ...allowed, skill: -1, ex: false });
  }

  override damageLimit(target: Fighter) {
    return target.body && this.game?.damageLimit
      ? this.game.damageLimit(target)
      : super.damageLimit(target);
  }

  /** Nothing to collect on a floor game's floor. */
  override stepOrbs() {}

  /** The game's rules in place of the Spire's waves and its clock. */
  protected override stepOutcome() {
    if (!this.heroes().length) return this.finish(false);
    // The countdown before the bell is not the game's time.
    const dt = this.time - (this.steppedAt ?? this.time);
    this.steppedAt = this.time;
    this.game?.step(dt);
  }

  protected override finishMessage(won: boolean) {
    return (won && this.endLine) || "";
  }
}
