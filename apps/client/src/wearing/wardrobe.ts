import type { Account } from "../../../../packages/shared/src/accounts";
import type { DenState } from "../../../../packages/shared/src/lobby-dens";
import { denStateOf } from "../../../../packages/shared/src/lobby-dens";
import {
  petStateOf,
  type PetState,
} from "../../../../packages/shared/src/pets";
import type {
  RaidLoadout,
  RaidProgress,
} from "../../../../packages/shared/src/raid";
import type { Economy } from "../../../../packages/shared/src/shop";
import {
  WEAR_MOST,
  type WearPiece,
} from "../../../../packages/shared/src/wearing";
import { t } from "../i18n";
import { problemLine } from "../net/api-problem";
import { Outbox, type Refused } from "./outbox";
import { pieceSender, type WornAnswer } from "./send-pieces";
import {
  accountWith,
  avatarWith,
  densWith,
  economyWith,
  lookWith,
  petsWith,
  Worn,
} from "./worn";

/** A player waits no longer than this at a match's door for a choice that is
 *  still being saved; the match shows it as soon as it is. */
const DOOR_MS = 2500;

export interface WardrobeDeps {
  /** Ask the server as this player. */
  ask(path: string, body: unknown, leaving: boolean): Promise<unknown>;
  /** What the player wears looks different now. */
  changed(): void;
  /** The appearance slots as the server has them (and the raids' records). */
  progress(progress: RaidProgress): void;
  /** Something was saved, whatever screens keep of it is old. */
  saved(): void;
  /** Tell the player a piece didn't go on. */
  say(line: string): void;
}

/**
 * Everything this player wears: what the server has, what they see, and
 * their choices on the way (outbox.ts). The one way to put something on.
 */
export class Wardrobe {
  private readonly outbox: Outbox;
  readonly account: Worn<Account | null>;
  readonly economy: Worn<Economy | undefined>;
  readonly look: Worn<RaidLoadout | undefined>;
  readonly avatar: Worn<string | null>;
  readonly pets: Worn<PetState | null>;
  readonly dens: Worn<DenState | undefined>;
  private telling = false;

  constructor(private readonly deps: WardrobeDeps) {
    this.outbox = new Outbox({
      most: WEAR_MOST,
      send: pieceSender({
        ask: deps.ask,
        saved: (pieces, answer) => this.take(pieces, answer),
      }),
      changed: () => this.tell(),
    });
    this.account = new Worn(null as Account | null, accountWith, this.outbox);
    this.economy = new Worn(
      undefined as Economy | undefined,
      economyWith,
      this.outbox,
    );
    this.look = new Worn(
      undefined as RaidLoadout | undefined,
      lookWith,
      this.outbox,
    );
    this.avatar = new Worn(null as string | null, avatarWith, this.outbox);
    this.pets = new Worn(null as PetState | null, petsWith, this.outbox);
    this.dens = new Worn(
      undefined as DenState | undefined,
      densWith,
      this.outbox,
    );
  }

  /**
   * Put these on: they show within the tap itself, and the server hears of
   * them a moment later (`now`: at once). Resolves with the ones it refused.
   */
  wear(pieces: readonly WearPiece[], how?: { now?: boolean }) {
    const refused = this.outbox.choose(pieces, how);
    this.show();
    return refused;
  }
  /** The same for a tap whose screen may be gone by then: a refusal is told
   *  here, once, however many pieces it was. */
  async tap(pieces: readonly WearPiece[]): Promise<Refused[]> {
    const refused = await this.wear(pieces);
    const lines = new Set(refused.map((r) => wearLine(r.error)));
    for (const line of [...lines].slice(0, 1)) this.deps.say(line);
    return refused;
  }
  /** Choices still on their way? */
  get busy() {
    return this.outbox.busy;
  }
  /**
   * Before a match, a room or the Plaza: what waits is saved first, so
   * others see what was just picked. Nothing to wait for: undefined.
   */
  settle(): Promise<void> | undefined {
    if (!this.busy) return undefined;
    return Promise.race([
      this.outbox.flush(),
      new Promise<void>((r) => setTimeout(r, DOOR_MS)),
    ]);
  }
  /** The app goes to the background: send what waits with it. */
  leave() {
    if (this.busy) void this.outbox.flush({ leaving: true });
  }
  /** Set another way than by choosing: a photo, a den just bought. */
  release(place: "avatar" | "den") {
    this.outbox.release(place);
  }
  /** Another player signs in, or none. */
  forget() {
    this.outbox.clear();
  }

  /** Saved: the pieces are what the server has, and its answer says more. */
  private take(pieces: readonly WearPiece[], answer: WornAnswer) {
    this.outbox.landed(pieces);
    for (const piece of pieces) {
      this.account.saved = accountWith(this.account.saved, piece);
      this.economy.saved = economyWith(this.economy.saved, piece);
      this.look.saved = lookWith(this.look.saved, piece);
      this.avatar.saved = avatarWith(this.avatar.saved, piece);
      this.pets.saved = petsWith(this.pets.saved, piece);
      this.dens.saved = densWith(this.dens.saved, piece);
    }
    // Only what is worn: coins may have changed since this was asked.
    const { economy, progress, pets, dens } = answer;
    if (economy)
      this.economy.saved = this.economy.saved
        ? { ...this.economy.saved, looks: economy.looks }
        : economy;
    if (pets) {
      const { active, wearing } = petStateOf(pets);
      if (this.pets.saved)
        this.pets.saved = { ...this.pets.saved, active, wearing };
    }
    if (dens) this.dens.saved = denStateOf(dens);
    this.deps.saved();
    if (progress) this.deps.progress(progress);
  }
  /** Something looks different: told once, when what changed it is done. */
  private tell() {
    if (this.telling) return;
    this.telling = true;
    queueMicrotask(() => this.show());
  }
  /** Tells it now, if it wasn't yet. */
  private show() {
    if (!this.telling) return;
    this.telling = false;
    this.deps.changed();
  }
}

/** Why a piece didn't go on, for the player. */
const wearLine = (error: unknown) =>
  problemLine(error, "wearing", t("fighters.toast.failed"));
