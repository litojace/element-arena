import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  PLATES,
  type Ability,
  type CharacterId,
  type Snapshot,
} from "@arena/shared";
import { CHAMPION_SOUNDS } from "../../apps/client/src/skill-audio/kits";
import { kitOf } from "../../apps/client/src/skill-audio/skill-audio";
import {
  SkillTracker,
  type SkillBed,
  type SkillCue,
} from "../../apps/client/src/skill-audio/skill-tracker";
import {
  CUT_AT,
  runSkill,
  type Cut,
  type Press,
  type Scene,
} from "../../scripts/skill-sfx/skill-timing";

/**
 * Every recorded skill sound against what the skill does in the real
 * simulation: a skill whose length or count changes fails here until its
 * sound follows (docs/audio/skill-timing.md has the same times as a table).
 */
const TICK = 1 / 30;
/** The owner's limits: a start within 50 ms, a bed's end within 100 ms. */
const START = 0.05,
  STOP = 0.1;
const PRESSES: Press[] = ["basic", 0, 1, 2, 3];
const CHAMPIONS = Object.keys(CHAMPION_SOUNDS) as CharacterId[];

/** What a bed can last as long as (skill-timing.ts's names). */
const LASTS = [
  ...["zone", "storm", "airborne", "breath", "link", "decoy", "clamp"],
  ...["hold", "brace", "stealth", "counter", "shield", "empower"],
  ...["shell", "giant", "underground", "blades"],
];
/** A rush lasts as long as its dash, a boomerang until it is home. */
const lasts = (a: Ability, what: string) =>
  LASTS.includes(what) ||
  (what === "dash" && a.kind === "rush") ||
  (what === "shot" && !!a.boomerang);
/** What ends with its caster, whatever the simulation still keeps of it. */
const ENDS_WITH_CASTER = [
  ...["storm", "brace", "stealth", "counter", "shield", "empower"],
  ...["shell", "giant", "underground", "blades"],
];
/**
 * Shorter than this (s: Magma Leap's hop), the cast's own sound covers it. A
 * rush never is: it stops short on whoever it meets.
 */
const BRIEF = 0.4;
/** A link, a clamp and a grab need somebody to hold on to. */
const sceneOf = (a: Ability): Scene =>
  a.tether || a.kind === "clamp" || a.kind === "throw" ? "hits" : "alone";

/** Run a skill and note each cue, and the bed as it comes and goes. */
function heard(
  id: CharacterId,
  press: Press,
  scene: Scene,
  cut?: Cut,
  change: (s: Snapshot, at: number) => Snapshot = (s) => s,
) {
  const tracker = new SkillTracker(kitOf);
  const cues: (SkillCue & { at: number })[] = [];
  const beds: { from: number; to: number; promised: number }[] = [];
  let bed: (typeof beds)[number] | undefined;
  let start: number | undefined;
  const run = runSkill(id, press, scene, cut, (snapshot, at) => {
    start ??= snapshot.time - at;
    const moment = tracker.observe(change(snapshot, at));
    cues.push(...moment.cues.map((c) => ({ ...c, at })));
    const own = moment.beds.find((b: SkillBed) => b.owner === "me");
    if (own && !bed) {
      bed = { from: at, to: at, promised: own.until - start };
      beds.push(bed);
    }
    if (own) bed!.promised = own.until - start;
    // Gone in the first snapshot without it.
    if (bed) bed.to = at;
    if (!own) bed = undefined;
  });
  return { run, cues: cues.filter((c) => c.owner === "me"), beds };
}
const times = (cues: { part: string; at: number }[], part: string) =>
  cues.filter((c) => c.part === part).map((c) => c.at);
const near = (found: number[], wanted: number[], within: number) => {
  expect(found).toHaveLength(wanted.length);
  found.forEach((t, i) =>
    expect(Math.abs(t - wanted[i])).toBeLessThanOrEqual(within + 1e-6),
  );
};

/** How many shots a press throws; blades come from plates too, all of them on. */
const shotsOf = (a: Ability) => (a.count ?? 1) + (a.perPlate ?? 0) * PLATES.max;

for (const id of CHAMPIONS)
  describe(`${CHARACTERS[id].name}'s recorded skills`, () => {
    const sounds = CHAMPION_SOUNDS[id];
    it("cover the whole kit, from clips the sheet has", () => {
      const c = CHARACTERS[id];
      expect(Object.keys(sounds.skills).sort()).toEqual(
        [c.basic, ...c.skills].map((a) => a.id).sort(),
      );
      for (const kit of Object.values(sounds.skills)) {
        const parts = [
          kit.cast,
          kit.windUp,
          kit.end,
          ...Object.values(kit.shots ?? {}),
        ];
        for (const part of parts)
          for (const clip of part?.clips ?? [])
            expect(sounds.sheet.clips[clip], clip).toBeDefined();
        if (kit.bed) expect(sounds.sheet.clips[kit.bed.clip].loop).toBe(true);
      }
    });

    for (const press of PRESSES) {
      const c = CHARACTERS[id];
      const ability = press === "basic" ? c.basic : c.skills[press];
      const kit = sounds.skills[ability.id];
      it(`${ability.name}: every part when it happens, as often as it does`, () => {
        const { run, cues, beds } = heard(id, press, sceneOf(ability));
        const casts = run.events
          .filter((e) => e.kind === "cast")
          .map((e) => e.at);
        const [cast] = casts;
        near(times(cues, "cast"), casts, START);
        // A chain's strikes each have their own sound, in order.
        expect(kit.cast.pick === "nth").toBe(!!ability.strikes);
        if (ability.strikes) {
          expect(kit.cast.clips).toHaveLength(ability.strikes.length);
          expect(
            cues.filter((c) => c.part === "cast").map((c) => c.nth),
          ).toEqual(ability.strikes.map((_, i) => i));
        }
        // A wind-up has its own sound, from the press.
        expect(!!kit.windUp).toBe(cast > 0);
        near(times(cues, "windUp"), cast > 0 ? [0] : [], START);

        const pulses = run.ticks
          .filter((t) => t.what === "pulse")
          .map((t) => t.at);
        if (kit.shots?.tick) {
          near(times(cues, "tick"), pulses, START);
          // Counted sounds: one for each strike, and any an upgrade adds
          // (Permafrost's two).
          if (kit.shots.tick.pick === "nth")
            expect(kit.shots.tick.clips.length).toBeGreaterThanOrEqual(
              pulses.length,
            );
        }

        // What lasts is held to its end; a trap waits in silence.
        const lasting = run.spans.filter((s) => lasts(ability, s.what));
        const end = Math.max(0, ...lasting.map((s) => s.to));
        const holds =
          !ability.seed &&
          pulses.length !== 1 &&
          (end > cast + BRIEF || ability.kind === "rush");
        const blasts = kit.shots?.tick?.pick === "nth" && !kit.bed;
        expect(!!kit.bed).toBe(holds && !blasts);
        if (kit.bed) {
          expect(beds).toHaveLength(1);
          near(
            [beds[0].from],
            [Math.min(...lasting.map((s) => s.from))],
            START,
          );
          near([beds[0].to], [end], STOP);
          // What it is told as it starts and what it does agree: the fade
          // out is scheduled for the real end.
          near([beds[0].promised], [end], STOP);
        }
        near(times(cues, "end"), kit.end ? [end] : [], STOP);
      });

      if (kit.shots?.hit)
        it(`${ability.name}: a sound for each hit`, () => {
          const { run, cues } = heard(id, press, "hits");
          const at = (kind: string) =>
            run.events
              .filter((e) => e.kind === kind && e.abilityId === ability.id)
              .map((e) => e.at);
          // Hurt by its going off: that is the burst's sound (Leaf Storm).
          const blasts = kit.shots?.burst ? at("burst") : [];
          const hits = at("hit").filter((t) => !blasts.includes(t));
          expect(hits.length).toBeGreaterThan(0);
          near(times(cues, "hit"), hits, START);
          // Counted hits step up from the first to the last.
          if (kit.shots!.hit!.pick === "nth") {
            expect(kit.shots!.hit!.clips).toHaveLength(hits.length);
            const nth = cues.filter((c) => c.part === "hit").map((c) => c.nth);
            expect(nth).toEqual(hits.map((_, i) => i));
          }
        });

      if (kit.shots?.burst && !ability.seed)
        it(`${ability.name}: a sound as it goes off`, () => {
          const { run, cues } = heard(id, press, "hits");
          const bursts = run.events
            .filter((e) => e.kind === "burst" && e.abilityId === ability.id)
            .map((e) => e.at);
          near(times(cues, "burst"), bursts, START);
        });

      if (kit.shots?.land)
        it.each(["alone", "hits"] as const)(
          `${ability.name}: a sound where it lands (%s)`,
          (scene) => {
            const { run, cues } = heard(id, press, scene);
            const lands = run.events
              .filter((e) => e.kind === "impact")
              .map((e) => e.at);
            expect(lands).toHaveLength(shotsOf(ability));
            near(times(cues, "land"), lands, START);
          },
        );

      if (kit.bed)
        it(`${ability.name}: cut short, its bed goes at once and quietly`, () => {
          const scene = sceneOf(ability);
          // Before a short one (Crest Flare) is over by itself.
          const bed = heard(id, press, scene).beds[0];
          const cutAt = Math.min(CUT_AT, (bed.from + bed.to) / 2);
          const roundEnd = heard(id, press, scene, undefined, (s, at) =>
            at >= cutAt ? { ...s, phase: "round-end" } : s,
          );
          near([roundEnd.beds[0].to], [cutAt], STOP);
          expect(times(roundEnd.cues, "end")).toEqual([]);
          // Knocked out: it lasts as long as the simulation keeps it.
          const { run, beds, cues } = heard(id, press, scene, "death");
          const pieces = run.spans.filter(
            (s) => lasts(ability, s.what) && !ENDS_WITH_CASTER.includes(s.what),
          );
          const over = Math.max(
            Math.min(CUT_AT, bed.to),
            ...pieces.map((s) => s.to),
          );
          near([beds.at(-1)!.to], [over], STOP);
          if (bed.to > CUT_AT + TICK && over <= CUT_AT + TICK)
            expect(times(cues, "end")).toEqual([]);
        });
    }
  });

describe("a skill's parts", () => {
  it("Seedling grows twice and springs at the stage it has reached", () => {
    const { run, cues } = heard("mossloth", 0, "trap");
    near(
      times(cues, "grow"),
      run.ticks.filter((t) => t.what === "grows").map((t) => t.at),
      START,
    );
    const sprung = cues.filter((c) => c.part === "burst");
    expect(sprung.map((c) => c.nth)).toEqual([2]);
  });
  it("Chestnut Mortar's whistle ends as the chestnut lands", () => {
    const { cues } = heard("pyranda", 0, "alone");
    const { clips } = CHAMPION_SOUNDS.pyranda.sheet;
    const flight = times(cues, "tick")[0] - times(cues, "cast")[0];
    expect(Math.abs(clips["mortar-launch"].length - flight)).toBeLessThan(0.1);
  });
  it("Frost Bloom's petals open until it freezes", () => {
    const { cues } = heard("glacelle", 1, "alone");
    const { clips } = CHAMPION_SOUNDS.glacelle.sheet;
    const opens = times(cues, "tick")[0] - times(cues, "cast")[0];
    expect(Math.abs(clips["bloom-open"].length - opens)).toBeLessThan(0.05);
  });
  it.each(["Burrow Rush", "Landslide"])(
    "%s: stops rolling on whoever it meets, with a bump",
    (name) => {
      const press = CHARACTERS.wombolder.skills.findIndex(
        (a) => a.name === name,
      ) as Press;
      const alone = heard("wombolder", press, "alone"),
        hits = heard("wombolder", press, "hits");
      expect(times(alone.cues, "burst")).toEqual([]);
      const [bump] = times(hits.cues, "burst");
      expect(hits.beds[0].to).toBeLessThan(alone.beds[0].to - 0.05);
      near([hits.beds[0].to], [bump], START);
    },
  );
  it("Bush Boomerang whooshes as it turns and is caught as it comes home", () => {
    const { run, cues, beds } = heard("wombolder", 1, "alone");
    // The simulation marks the turn with an impact.
    const turn = run.events.find((e) => e.kind === "impact")!.at;
    near(times(cues, "turn"), [turn], START);
    near(times(cues, "end"), [beds[0].to], START);
    // Its thrower down, nobody is there to catch it.
    const lost = heard("wombolder", 1, "alone", "death");
    expect(times(lost.cues, "end")).toEqual([]);
  });
  it("Full Moon and Kraken Grasp gather until they strike", () => {
    for (const [id, clip] of [
      ["astrabun", "moon-wind"],
      ["shadopus", "kraken-coil"],
    ] as const) {
      const { cues } = heard(id, 3, "hits");
      const gathers = times(cues, "cast")[0] - times(cues, "windUp")[0];
      const { length } = CHAMPION_SOUNDS[id].sheet.clips[clip];
      expect(Math.abs(length - gathers)).toBeLessThan(0.05);
    }
  });
  it("Facet Guard rings for each blow it takes, and only while it is up", () => {
    const blows = [0.5, 1, 2];
    const struck = (target: string) => {
      const left = [...blows];
      const { cues } = heard("auralynx", 2, "alone", undefined, (s, at) => {
        if (at < (left[0] ?? Infinity)) return s;
        const event = { id: 1e6 + left.length * -1, kind: "hit" as const };
        left.shift();
        const place = { x: 300, y: 450, color: 0 };
        return {
          ...s,
          events: [...s.events, { ...event, ...place, target, source: "foe" }],
        };
      });
      return times(cues, "guard");
    };
    near(struck("me"), [0.5, 1], START);
    expect(struck("ally")).toEqual([]);
  });
  it("Shell Ricochet knocks on every wall it bounces off", () => {
    const { cues } = heard("terradon", 0, "alone", undefined, (s, at) => ({
      ...s,
      players: s.players.map((p) =>
        p.ricochet
          ? { ...p, ricochet: { ...p.ricochet, left: at < 0.2 ? 2 : 1 } }
          : p,
      ),
    }));
    near(times(cues, "bounce"), [0.2], START);
  });
  it("Haunted Lantern sings for each wisp it shoots, and at nobody for none", () => {
    const hits = heard("duskveil", 2, "hits"),
      alone = heard("duskveil", 2, "alone");
    const wisps = hits.run.spans.filter((s) => s.what === "shot");
    expect(wisps.length).toBeGreaterThan(0);
    near(
      times(hits.cues, "fire"),
      wisps.map((w) => w.from),
      START,
    );
    expect(times(alone.cues, "fire")).toEqual([]);
  });
  it("Leaf Storm's last gust is one sound, whoever it throws out", () => {
    const { run, cues } = heard("pangrove", 3, "hits");
    const gust = run.events.find((e) => e.kind === "burst")!.at;
    near(times(cues, "burst"), [gust], START);
    expect(times(cues, "hit").some((t) => Math.abs(t - gust) < 0.02)).toBe(
      false,
    );
  });
  it.each([
    ["auralynx", 3, "cage-rise"],
    ["lumoth", 3, "flare-flutter"],
    ["mystowl", 3, "maze-breath"],
    ["duskveil", 3, "wraith-cold"],
    ["halcyra", 1, "focus-aim"],
    ["halcyra", 3, "lance-draw"],
  ] as const)(
    "%s's wind-up lasts until its cast (%s: %s)",
    (id, press, clip) => {
      const { cues } = heard(id, press, "alone");
      const waits = times(cues, "cast")[0] - times(cues, "windUp")[0];
      const { length } = CHAMPION_SOUNDS[id].sheet.clips[clip];
      expect(Math.abs(length - waits)).toBeLessThan(0.08);
    },
  );
  it("Mind Maze swirls until it snaps together", () => {
    const { cues } = heard("mystowl", 3, "alone");
    const swirls = times(cues, "tick")[0] - times(cues, "cast")[0];
    const { length } = CHAMPION_SOUNDS.mystowl.sheet.clips["maze-hoots"];
    expect(Math.abs(length - swirls)).toBeLessThan(0.05);
  });
  it("Lazy Swap with nobody in reach only reaches", () => {
    const alone = heard("mossloth", 2, "alone"),
      hits = heard("mossloth", 2, "hits");
    expect(times(alone.cues, "burst")).toEqual([]);
    expect(times(hits.cues, "burst").length).toBeGreaterThan(0);
  });
  it("tells a wind-up broken off before its cast", () => {
    const tracker = new SkillTracker(kitOf);
    const broken: string[] = [];
    let snapshots = 0;
    runSkill("voltkit", 3, "alone", undefined, (s) => {
      // Stunned on the fifth snapshot: no charge, and no cast ever came.
      const stunned = ++snapshots >= 5;
      const players = s.players.map((p) =>
        stunned ? { ...p, charge: undefined } : p,
      );
      const events = stunned
        ? s.events.filter((e) => e.kind !== "cast")
        : s.events;
      broken.push(...tracker.observe({ ...s, players, events }).brokenOff);
    });
    expect(broken).toEqual(["me"]);
  });
  it("a curtain eats a rival's shot, not a friend's", () => {
    const eaten = (team: number) => {
      const tracker = new SkillTracker(kitOf);
      let cues: SkillCue[] = [];
      let done = false;
      runSkill("pyranda", 2, "alone", undefined, (s) => {
        const curtain = s.zones[0];
        const events = [...s.events];
        if (curtain && !done) {
          done = true;
          events.push({
            id: 1e6,
            kind: "impact",
            x: curtain.x,
            y: curtain.y,
            color: 0,
            owner: "foe",
            abilityId: "sunseed",
          });
        }
        const players = s.players.map((p) =>
          p.id === "foe" ? { ...p, team: team as 0 | 1 } : p,
        );
        cues = cues.concat(tracker.observe({ ...s, players, events }).cues);
      });
      return cues.filter((c) => c.part === "eat").length;
    };
    expect(eaten(1)).toBe(1);
    expect(eaten(0)).toBe(0);
  });
});
