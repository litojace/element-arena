import { describe, expect, it } from "vitest";
import {
  FOLK_REPLIES,
  FOLK_SOCIAL,
  PlazaWorld,
} from "../../apps/server/src/plaza";
import {
  PLAZA,
  PLAZA_EMOTES,
  PLAZA_FLAG,
  PLAZA_PAIR,
  PLAZA_SQUARE,
} from "../../packages/shared/src/plaza";

// The townsfolk behave like friendly players (owner, 1 Dec): they notice
// who comes near, answer emotes after a moment, walk over to say hi, and
// take a high five when asked.
const profile = (name: string) => ({
  name,
  title: null,
  titleColor: null,
  level: null,
  character: "voltkit",
  skin: null,
});
const DT = 1 / PLAZA.tick;
const QUIET = Date.parse("2026-11-02T21:16:00.000Z");

function plaza(random: () => number = () => 0.5) {
  const world = new PlazaWorld(random);
  world.join("me", "acc-me", profile("Ann"), QUIET);
  const copy = () => (world as any).copies.get(1);
  const folk = (name: string) =>
    copy().folk.find((f: any) => f.profile.name === name);
  let now = QUIET;
  const run = (seconds: number, each?: () => void) => {
    const events = [];
    for (let t = 0; t < seconds - 1e-9; t += DT) {
      now += DT * 1000;
      events.push(...world.step(DT, now));
      each?.();
    }
    return events;
  };
  const me = () => world.bodyOf("me")!;
  /** Stand you `dx` px from a townsperson (to their right). */
  const beside = (f: any, dx: number) => {
    me().x = f.body.x + dx;
    me().y = f.body.y;
  };
  const said = (f: any) => (f.emote ? PLAZA_EMOTES[f.emote - 1] : null);
  return { world, folk, run, me, beside, said, at: () => now, copy };
}

describe("the townsfolk", () => {
  it("notice you coming near: they stop, turn to you and wave", () => {
    const p = plaza();
    p.run(2);
    const s = p.folk("Stroller");
    // Out of the way of everything, so only you are near.
    s.body.x = PLAZA_SQUARE.x - 250;
    s.body.y = PLAZA_SQUARE.y + 120;
    p.beside(s, 110);
    const seen: (string | null)[] = [];
    p.run(2.5, () => seen.push(p.said(s)));
    expect(seen).toContain("👋");
    expect(s.body.face).toBe(1);
    // Once is enough: standing there, no second hello (the first may still
    // be showing as this starts).
    const again: (string | null)[] = [seen.at(-1)!];
    p.run(6, () => again.push(p.said(s)));
    expect(
      again.filter((e, i) => i > 0 && e === "👋" && again[i - 1] !== "👋"),
    ).toEqual([]);
  });

  it("answer your emote after a moment, not in the same step", () => {
    const p = plaza();
    p.run(2);
    const s = p.folk("Stroller");
    s.body.x = PLAZA_SQUARE.x - 250;
    s.body.y = PLAZA_SQUARE.y + 120;
    // Met already (no hello in the way), then you say GG.
    s.met.set("me", p.at());
    s.reply = null;
    s.emote = 0;
    s.replied = -Infinity;
    p.beside(s, 120);
    expect(p.world.emote("me", "GG", p.at())).toBe(true);
    p.run(0.3);
    expect(p.said(s)).toBeNull();
    const seen: (string | null)[] = [];
    p.run(1.5, () => seen.push(p.said(s)));
    const answer = seen.find((e) => e !== null);
    expect(FOLK_REPLIES.GG).toContain(answer);
  });

  it("don't parrot a stream of emotes", () => {
    const p = plaza();
    p.run(2);
    const s = p.folk("Stroller");
    s.body.x = PLAZA_SQUARE.x - 250;
    s.body.y = PLAZA_SQUARE.y + 120;
    s.met.set("me", p.at());
    s.reply = null;
    s.emote = 0;
    s.replied = -Infinity;
    p.beside(s, 120);
    let answers = 0,
      was = 0;
    for (let i = 0; i < 6; i++) {
      p.world.emote("me", i % 2 ? "🔥" : "😂", p.at());
      p.run(1.05, () => {
        if (s.emote && s.emote !== was) answers++;
        was = s.emote;
      });
    }
    // Six emotes in about six seconds: at most one answer per replyEvery.
    expect(answers).toBeGreaterThan(0);
    expect(answers).toBeLessThanOrEqual(
      Math.ceil(6300 / FOLK_SOCIAL.replyEvery),
    );
  });

  it("take a high five when you ask, and both of you play it", () => {
    const p = plaza();
    p.run(2);
    const s = p.folk("Stroller");
    p.beside(s, 100);
    const r = p.world.pairAsk("me", s.profile.id, "highfive", p.at());
    expect(r).toMatchObject({ ok: true, to: null });
    // A moment to get ready (they stop for it), then it starts.
    const events = p.run(1.5);
    const start = events.find((e) => e.type === "pair");
    expect(start).toMatchObject({
      key: "me",
      start: { kind: "highfive", b: s.profile.id },
    });
    // Everyone sees it as a pair emote on both (PLAZA_FLAG.pair).
    const walkers = p.world.view("me")!.state.walkers;
    const row = (id: number) => walkers.find((w) => w[0] === id)!;
    expect(row(s.profile.id)[5] & PLAZA_FLAG.pair).toBeTruthy();
    expect(row(p.world.view("me")!.state.me)[5] & PLAZA_FLAG.pair).toBeTruthy();
    expect(p.said(s)).toBe("👏");
    // Asked again at once: the usual wait between requests.
    expect(
      p.world.pairAsk("me", s.profile.id, "hug", p.at() + 100),
    ).toMatchObject({ ok: false });
  });

  it("need you near to be asked, and the pitch bots are busy playing", () => {
    const p = plaza();
    p.run(2);
    const s = p.folk("Stroller");
    p.beside(s, PLAZA_PAIR.reach + 80);
    expect(p.world.pairAsk("me", s.profile.id, "hug", p.at())).toMatchObject({
      ok: false,
      error: "Walk a little closer first.",
    });
    const bot = p.copy().pitch.match.bots[0];
    p.me().x = bot.body.x + 40;
    p.me().y = bot.body.y;
    expect(
      p.world.pairAsk("me", bot.profile.id, "hug", p.at() + 5000),
    ).toMatchObject({ ok: false, error: "They're busy with the match." });
  });

  it("walk over to say hi to someone standing about", () => {
    // A low roll: the stroller picks you (FOLK_SOCIAL.visitPlayer).
    const p = plaza(() => 0.1);
    p.run(1);
    const s = p.folk("Stroller");
    s.wait = 0;
    s.tx = null;
    s.body.x = PLAZA_SQUARE.x - 300;
    s.body.y = PLAZA_SQUARE.y + 100;
    p.me().x = PLAZA_SQUARE.x + 250;
    p.me().y = PLAZA_SQUARE.y + 150;
    const far = () => Math.hypot(s.body.x - p.me().x, s.body.y - p.me().y);
    const from = far();
    let closest = from;
    p.run(8, () => (closest = Math.min(closest, far())));
    expect(from).toBeGreaterThan(400);
    expect(closest).toBeLessThan(FOLK_SOCIAL.notice);
  });
});
