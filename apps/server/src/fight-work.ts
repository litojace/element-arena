import type { RaidContribution } from "../../../packages/shared/src/raid.js";
import type { RaiderWork } from "../../../packages/shared/src/party-wins.js";

type Scores = Record<string, RaidContribution>;

const NOTHING: RaiderWork = { damage: 0, revives: 0, pillars: 0 };
const minus = (a: RaiderWork, b: RaiderWork): RaiderWork => ({
  damage: a.damage - b.damage,
  revives: a.revives - b.revives,
  pillars: a.pillars - b.pillars,
});
const copy = ({ damage, revives, pillars }: RaiderWork): RaiderWork => ({
  damage,
  revives,
  pillars,
});

/**
 * One fight's work, read off the raid's scores (`raid.contributions`), which
 * run on through a whole Spire climb and count what a stand-in bot does as
 * its raider's. This tells the two apart: it remembers the scores at the
 * fight's start and while a bot plays.
 */
export class FightWork {
  private start: Record<string, RaiderWork> = {};
  /** The scores when a bot took over, for raiders it plays now. */
  private handedOver = new Map<string, RaiderWork>();
  /** What bots have done for raiders who came back. */
  private byBot = new Map<string, RaiderWork>();

  /** A new fight (a raid, or one Spire floor): count from these scores. */
  begin(scores: Scores = {}) {
    this.start = Object.fromEntries(
      Object.entries(scores).map(([id, c]) => [id, copy(c)]),
    );
    this.byBot.clear();
    // A bot already playing carries on into the next floor.
    for (const id of this.handedOver.keys())
      this.handedOver.set(id, this.start[id] ?? NOTHING);
  }
  /** A bot starts playing for this raider. */
  botTakesOver(id: string, scores: Scores = {}) {
    this.handedOver.set(id, copy(scores[id] ?? NOTHING));
  }
  /** The raider is back at the controls. */
  raiderReturns(id: string, scores: Scores = {}) {
    const from = this.handedOver.get(id);
    if (!from) return;
    this.handedOver.delete(id);
    const bot = minus(scores[id] ?? NOTHING, from);
    const before = this.byBot.get(id) ?? NOTHING;
    this.byBot.set(id, minus(before, minus(NOTHING, bot)));
  }
  /** What the raider did this fight by their own hand. */
  own(id: string, scores: Scores = {}): RaiderWork {
    const now = this.handedOver.get(id) ?? scores[id] ?? NOTHING;
    const all = minus(now, this.start[id] ?? NOTHING);
    return minus(all, this.byBot.get(id) ?? NOTHING);
  }
  /** What the whole party dealt this fight, bots included. */
  partyDamage(scores: Scores = {}) {
    return Object.entries(scores).reduce(
      (sum, [id, c]) => sum + c.damage - (this.start[id]?.damage ?? 0),
      0,
    );
  }
}
