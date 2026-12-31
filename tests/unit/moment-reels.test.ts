/** The moment Reels' edit, camera, words and count
 * (scripts/instagram/moment-reels/README.md), and what each Reel must hold. */
import { readFileSync } from "node:fs";
import { transformWithEsbuild } from "vite";
import { describe, expect, it } from "vitest";
import {
  filmed,
  inPicture,
  leaning,
  track,
  underEndCard,
} from "../../scripts/instagram/moment-reels/camera";
import {
  comesOn,
  jumpsOf,
  playedOn,
  playedRuns,
  shownFrames,
} from "../../scripts/instagram/moment-reels/edit-list";
import { endCard } from "../../scripts/instagram/moment-reels/end-card";
import { filmPatches } from "../../scripts/instagram/moment-reels/film-patches";
import {
  overlays,
  secondsOf,
} from "../../scripts/instagram/moment-reels/overlay";
import {
  AFTER,
  FPS,
  PICTURE,
  WARM_UP,
} from "../../scripts/instagram/moment-reels/plan";
import { captionTop } from "../../scripts/instagram/moment-reels/page";
import { REELS, reelOf } from "../../scripts/instagram/moment-reels/reels";
import { saidBy, voiceGraph } from "../../scripts/instagram/moment-reels/voice";
import {
  photos,
  photosOf,
  printed,
  tagsAt,
  windowOf,
} from "../../scripts/instagram/moment-reels/photo";
import { arrowPath } from "../../scripts/instagram/moment-reels/tags";
import { punched } from "../../scripts/instagram/moment-reels/punch";
import {
  restAfter,
  stillMoving,
} from "../../scripts/instagram/moment-reels/after-end";
import { bodyIn, liftOf } from "../../scripts/instagram/moment-reels/clear";
import { RULES, ringRadius } from "../../packages/shared/src/index";
import { cuesOf } from "../../scripts/instagram/moment-reels/cues";
import { songFrom } from "../../scripts/instagram/moment-reels/songs";
import { KEEP } from "../../scripts/instagram/reel-page";
import type { Reel } from "../../scripts/instagram/moment-reels/reel";

const WHOLE = 1600;
const spot = (id: string, x: number, y: number) => ({
  id,
  x,
  y,
  alive: true,
  boss: false,
});
const reel: Reel = {
  ...REELS.sloth,
  take: { ...REELS.sloth.take, from: 40 },
  edit: [
    { play: [90, 100] },
    { rewind: [100, 40], by: 20 },
    { play: [40, 60] },
    { photo: 60, seconds: 0.5 },
    { play: [60, 100] },
  ],
  captions: [{ text: "How?", at: 0, until: 1 }],
  counter: { label: "Goodbyes", ticks: [50, 95] },
  mark: { x: 800, y: 450, from: 45, to: 60 },
  logoUntil: 0.5,
  endCard: 2,
};
const shots = Array.from({ length: 61 }, () => ({ x: 800, y: 450, z: 4 }));

describe("the edit", () => {
  const shown = shownFrames(reel.edit);
  it("plays, runs back, stops for a photo and goes on without a hidden jump", () => {
    expect(shown.length).toBe(10 + 4 + 20 + 15 + 40);
    expect(shown.slice(10, 14).map((s) => s.tick)).toEqual([100, 99, 98, 97]);
    expect(
      shown.filter((s) => s.how === "held").every((s) => s.tick === 60),
    ).toBe(true);
    expect(jumpsOf(shown)).toEqual([]);
  });
  it("stays four frames at each place it runs back to", () => {
    const back = shownFrames([{ rewind: [100, 0], by: 12 }]).map((s) => s.tick);
    expect(back).toEqual([100, 99, 98, 97, 52, 51, 50, 49]);
  });
  it("finds a cut inside the fight", () => {
    expect(jumpsOf(shownFrames([{ play: [0, 5] }, { play: [9, 12] }]))).toEqual(
      [5],
    );
  });
  it("knows where a tick plays, and each stretch once", () => {
    expect(playedOn(shown, 95)).toEqual([5, 14 + 20 + 15 + 35]);
    // Held before it plays on; the rewind's 60 is not it.
    expect(comesOn(shown, 60)).toBe(34);
    expect(comesOn(shown, 700)).toBe(-1);
    expect(playedRuns(reel.edit)).toEqual([[40, 100]]);
    expect(playedRuns([{ play: [5, 9] }, { play: [0, 3] }])).toEqual([
      [0, 3],
      [5, 9],
    ]);
  });
  it("refuses a stretch that goes nowhere", () => {
    expect(() => shownFrames([{ play: [9, 9] }])).toThrow("play 9 to 9");
    expect(() => shownFrames([{ rewind: [4, 9], by: 2 }])).toThrow(
      "rewind 4 to 9",
    );
  });
});

describe("what lies over the fight", () => {
  const all = overlays(reel, { whole: WHOLE, shots });
  it("has the words and the logo whole on the first frame", () => {
    expect(all[0].captions[0]).toBe(1);
    expect(all[0].logo).toBe(1);
  });
  it("fades, never blinks", () => {
    const values = all.map((o) => o.captions[0]);
    const steps = values.slice(1).map((v, i) => Math.abs(v - values[i]));
    expect(Math.max(...steps)).toBeLessThanOrEqual(0.25);
  });
  it("counts a moment each time it plays, in order", () => {
    // 95 plays first, before 50: the opening shows no count.
    expect(all[5].count!.n).toBe(0);
    expect(all.at(-1)!.count!.n).toBe(2);
    expect(all[14 + 10].count).toMatchObject({ n: 1, big: 1 });
  });
  it("keeps the mark on its spot, and away while the fight runs back", () => {
    const on = all[14 + 15];
    expect(on.mark!.alpha).toBe(1);
    expect(on.mark).toMatchObject({
      x: PICTURE.width / 2,
      y: PICTURE.height / 2,
    });
    expect(all[11].mark!.alpha).toBe(0);
    expect(all.at(-1)!.mark!.alpha).toBe(0);
  });
});

describe("the camera", () => {
  const where = Array.from({ length: 160 }, (_, i) => [
    spot("p1", 500 + i, 60),
    spot("p2", 640 + i, 120 + i),
  ]);
  const camera = filmed(
    where,
    40,
    [[0, 100]],
    { wide: 460, close: 340 },
    WHOLE,
  );
  it("keeps both in the picture and the painted world past its edges", () => {
    expect(camera).toHaveLength(where.length);
    for (let f = 40; f < 140; f++) {
      for (const s of where[f]) {
        const at = inPicture(s, camera[f], WHOLE);
        expect(at.x).toBeGreaterThan(0);
        expect(at.x).toBeLessThan(PICTURE.width);
        expect(at.y).toBeGreaterThan(0);
        expect(at.y).toBeLessThan(PICTURE.height);
      }
      const top = inPicture({ x: 0, y: -280 }, camera[f], WHOLE).y;
      expect(top).toBeLessThanOrEqual(0.001);
    }
  });
  it("keeps a fighter that dashes, whole, in the picture", () => {
    const dash = Array.from({ length: 60 }, (_, i) => [
      spot("p1", 500, 300),
      spot("p2", 450 + 33 * Math.max(0, Math.min(10, i - 25)), 300),
    ]);
    const shots = track(dash, { wide: 380, close: 290 }, WHOLE);
    for (const [f, shot] of shots.entries())
      for (const s of dash[f]) {
        const x = (side: number) =>
          inPicture({ x: s.x + side, y: s.y }, shot, WHOLE).x;
        expect(x(-54), `frame ${f}`).toBeGreaterThan(0);
        expect(x(54), `frame ${f}`).toBeLessThan(PICTURE.width);
      }
  });
  it("closes in", () => {
    expect(camera[139].z).toBeGreaterThan(camera[40].z);
  });
  it("lets them down under the end card, never past the painted world", () => {
    const y = (shots: typeof camera, f: number) =>
      inPicture(where[f][0], shots[f], WHOLE).y;
    const low = camera.map((shot) => ({ ...shot, y: 450 }));
    const ends = underEndCard(low, 100, WHOLE);
    expect(ends[76]).toEqual(low[76]);
    // All the way down as the card comes.
    expect(y(ends, 100) - y(low, 100)).toBeCloseTo(230);
    expect(y(ends, 159) - y(low, 159)).toBeCloseTo(230);
    const top = { x: 0, y: -280 };
    for (const [f, shot] of underEndCard(camera, 100, WHOLE).entries())
      expect(inPicture(top, shot, WHOLE).y, `frame ${f}`).toBeLessThan(0.001);
  });
  it("leans aside for a while, and comes back", () => {
    const lean = leaning(camera, { from: 80, to: 90, px: 110 }, WHOLE);
    const x = (shots: typeof camera, f: number) =>
      inPicture(where[f][0], shots[f], WHOLE).x;
    expect(x(camera, 85) - x(lean, 85)).toBeCloseTo(110);
    expect(lean[50]).toEqual(camera[50]);
    expect(lean[130]).toEqual(camera[130]);
  });
  it("says when a stretch is past the film", () => {
    expect(() =>
      filmed(where, 40, [[0, 500]], { wide: 460, close: 340 }, WHOLE),
    ).toThrow("past the film");
  });
});

describe("the client's patches for a film", () => {
  // As Vite serves it: the types gone, its own line breaks.
  const served = async (file: string) =>
    (await transformWithEsbuild(readFileSync(file, "utf8"), file)).code;
  it("find their line in the client", async () => {
    const patches = filmPatches({
      without: ["combo", "ultimate's name", "pound"],
    });
    for (const [file, edits] of Object.entries(patches)) {
      const code = await served(`apps/client/src/${file}`);
      for (const [from, , what] of edits)
        expect(code.split(from), what).toHaveLength(2);
    }
  });
  it("leave out the game's words only when asked", () => {
    const words = ({ without }: Pick<Reel, "without">) =>
      (filmPatches({ without })["battle/scene-events.ts"] ?? []).map(
        (e) => e[2],
      );
    expect(words({})).toEqual([]);
    expect(words({ without: ["combo"] })).toEqual(["the combo words"]);
  });
});

describe("a photo", () => {
  const shown = shownFrames(reel.edit);
  const all = photos(shown);
  it("flashes in and out, a photo from the stop until play goes on", () => {
    expect(photosOf(shown)).toEqual([{ from: 34, to: 49 }]);
    expect(all[31]).toEqual({ flash: 0, print: 0 });
    expect(all[34].flash).toBe(1);
    const flash = all.map((p) => p.flash);
    expect(flash.filter((k) => k > 0 && k < 1).length).toBeGreaterThan(4);
    expect(all[33].print).toBe(0);
    expect(all[34].print).toBeGreaterThan(1);
    expect(all[40].print).toBeCloseTo(1);
    expect(all[48].print).toBeLessThan(0.1);
    expect(all[49]).toEqual({ flash: 0, print: 0 });
  });
  it("never leaves the picture just standing", () => {
    for (let f = 35; f < 49; f++)
      if (f < 40 || f > 41)
        expect(all[f], `frame ${f}`).not.toEqual(all[f - 1]);
  });
  it("has the fighters smaller, about the middle", () => {
    const box = { x: 0, y: 0, width: PICTURE.width, height: PICTURE.height };
    expect(printed(box, { flash: 0, print: 0 })).toEqual(box);
    expect(printed(box, { flash: 0, print: 1 }).width).toBeCloseTo(
      PICTURE.width * 0.8,
    );
  });
});

describe("a close photo", () => {
  const closes = Object.entries(REELS).flatMap(([name, { edit }]) =>
    edit.flatMap((piece) =>
      "photo" in piece && piece.close ? [{ name, ...piece }] : [],
    ),
  );
  it.each(closes)("$name at $photo: shows only what was filmed", (piece) => {
    for (const { print } of photos(shownFrames([piece]))) {
      const { card, at, zoom } = windowOf({
        flash: 0,
        print,
        close: piece.close,
      });
      const [w, h] = [card.width / 2 / zoom, card.height / 2 / zoom];
      expect(at.x - w).toBeGreaterThanOrEqual(-0.01);
      expect(at.y - h).toBeGreaterThanOrEqual(-0.01);
      expect(at.x + w).toBeLessThanOrEqual(PICTURE.width + 0.01);
      expect(at.y + h).toBeLessThanOrEqual(PICTURE.height + 0.01);
    }
  });
  it.each(closes)(
    "$name at $photo: its words come one by one and leave with it",
    (piece) => {
      const all = photos(shownFrames([piece])).map(tagsAt);
      expect(all[0].every((k) => k === 0)).toBe(true);
      expect(all.at(-1)!.every((k) => k === 0)).toBe(true);
      piece.close!.tags.forEach((tag, i) => {
        const on = all.filter((ks) => ks[i] === 1).length / FPS;
        expect(on, tag.text).toBeGreaterThan(0.8);
      });
    },
  );
  it.each(closes)(
    "$name at $photo: its words are gone before the card moves off from under them",
    (piece) => {
      for (const photo of photos(shownFrames([piece])))
        if (photo.print < 0.75 && photo.since! > 1)
          expect(tagsAt(photo).every((k) => k === 0)).toBe(true);
    },
  );
  it("points at its tip", () => {
    const d = arrowPath({ from: [0, 0], to: [100, 0] });
    expect(d).toMatch(/^M0 0 Q50\.0 -22\.0 100 0 /);
    expect(d).toContain("L100 0 L");
  });
});

describe("whom the words may not cover", () => {
  it("knows a fighter that jumps is higher up", () => {
    expect(liftOf(0)).toBe(0);
    expect(liftOf(RULES.jumpDuration / 2)).toBe(45);
    expect(liftOf(RULES.jumpDuration)).toBe(0);
    const at = spot("p1", 800, 450);
    const [ground, air] = [at, { ...at, up: 45 }].map((s) =>
      bodyIn(s, shots[0], WHOLE),
    );
    expect(ground.y - air.y).toBeCloseTo((45 * PICTURE.width * 4) / WHOLE);
  });
});

describe("a camera punch", () => {
  const where = shots.map(() => [spot("p1", 700, 440), spot("p2", 900, 440)]);
  const all = punched(shots, where, [20]);
  it("is in within 4 frames and out within a second, never a jump back", () => {
    const z = all.map((s) => s.z / 4);
    expect(z[19]).toBe(1);
    expect(z[23]).toBeCloseTo(1.08);
    for (let f = 24; f < 38; f++) expect(z[f]).toBeLessThan(z[f - 1]);
    expect(z[39]).toBe(1);
    expect(Math.max(...z.slice(24).map((v, i) => z[23 + i] - v))).toBeLessThan(
      0.01,
    );
  });
  it("keeps what is between the two where it is in the picture", () => {
    const between = { x: 800, y: 440 - 38 };
    const at = (shot: (typeof shots)[number]) =>
      inPicture(between, shot, WHOLE);
    expect(at(all[23]).x).toBeCloseTo(at(shots[23]).x);
    expect(at(all[23]).y).toBeCloseTo(at(shots[23]).y);
  });
});

describe("after the last blow", () => {
  const fighter = { name: "a", vx: -204, vy: -19, dashUntil: 9, jumpUntil: 9 };
  const snap = (time: number) => ({
    time,
    roundWinner: "p2",
    players: [{ ...fighter, charge: { skill: 3 } }],
  });
  const snaps = [snap(1), snap(2), snap(3)];
  it("finds a fighter that would run on the spot", () => {
    expect(stillMoving(snaps, 1)).toEqual([
      "a in snapshot 1",
      "a in snapshot 2",
    ]);
  });
  it("keeps the round's clock: the break's short one would close the ring", () => {
    const clocked = snaps.map((s, i) => ({
      ...s,
      remaining: i ? 3 - i : 166,
      overtime: false,
    }));
    for (const { remaining, overtime } of restAfter(clocked, 1))
      expect(ringRadius(remaining, overtime)).toBeNull();
  });
  it("puts everyone at rest and has the winner cheer, never before", () => {
    const rested = restAfter(snaps, 1);
    expect(stillMoving(rested, 1)).toEqual([]);
    expect(rested[0]).toBe(snaps[0]);
    expect(rested[2]).toMatchObject({ time: 3, cheers: "p2" });
  });
});

describe("a Reel's own sounds", () => {
  it("pop with the count and whistle with each photo", () => {
    const shown = shownFrames(reel.edit);
    expect(cuesOf({ ...reel, photoSound: "story-whistle" }, shown)).toEqual([
      { recording: "story-pop", frame: 24 },
      { recording: "story-pop", frame: 5 },
      { recording: "story-whistle", frame: 34 },
    ]);
  });
});

describe("a tag's sound", () => {
  it("comes with the word", () => {
    const { edit } = REELS.goodbye;
    const shown = shownFrames(edit);
    const [first] = photosOf(shown);
    const tags = shown[first.from].close!.tags;
    const heard = cuesOf({}, shown).slice(0, tags.length);
    expect(heard).toEqual(
      tags.map(({ at, sound }) => ({
        recording: sound,
        frame: first.from + Math.round(at * FPS),
      })),
    );
  });
});

describe("the song", () => {
  it("opens its bar on the knockout, to the frame", () => {
    // Frames 0-9, back 10-13, 40-59 at 14-33, held 34-48, 60 at frame 49.
    const from = songFrom({
      ...reel,
      song: { name: "pvp-hero", bar: 4, on: 60 },
    });
    expect(from + 49 / FPS).toBeCloseTo(6);
  });
  it("must have a bar that far in, and a tick that is played", () => {
    const at = (bar: number, on: number) => () =>
      songFrom({ ...reel, song: { name: "pvp-hero", bar, on } });
    expect(at(0, 60)).toThrow("too early");
    expect(at(4, 700)).toThrow("never played");
  });
  it("is another one in each Reel in a row", () => {
    const names = Object.values(REELS).map(({ song }) => song.name);
    names.forEach((name, i) => expect(name).not.toBe(names[i - 1]));
    for (const each of Object.values(REELS))
      expect(songFrom(each)).toBeGreaterThan(0);
  });
});

describe("the narrator", () => {
  const voiced = Object.entries(REELS).flatMap(([name, { voice, endCard }]) =>
    voice ? [{ name, voice, endCard }] : [],
  );
  it.each(voiced)(
    "$name: one line at a time",
    ({ voice: { lines }, endCard }) => {
      lines.forEach((line, i) => {
        const [from, to] = line.take;
        expect(to, line.text).toBeGreaterThan(from);
        expect(from, line.text).toBeGreaterThanOrEqual(
          lines[i - 1]?.take[1] ?? 0,
        );
        expect(line.at, line.text).toBeGreaterThanOrEqual(
          i ? saidBy(lines[i - 1]!) : 0,
        );
      });
      // The last word is out as the end card comes, before the fade.
      expect(saidBy(lines.at(-1)!)).toBeLessThan(endCard + 0.5);
    },
  );
  it("is laid at its seconds, over a game that steps back", () => {
    const graph = voiceGraph(
      {
        take: "x",
        lines: [
          { text: "a", take: [0, 1], at: 0.5 },
          { text: "b", take: [2, 4], at: 7.25 },
        ],
      },
      { game: -3, lines: [2, 13.7] },
    );
    expect(graph).toContain("atrim=0:1,");
    // A whispered line is raised on its own, up to the others.
    expect(graph).toMatch(/\[t0\]atrim=0:1,[^;]*volume=2\.00dB,/);
    expect(graph).toMatch(/\[t1\]atrim=2:4,[^;]*volume=13\.70dB,/);
    expect(graph).toContain("adelay=500:all=1[l0]");
    expect(graph).toContain(
      "afade=t=out:st=1.970:d=0.03,adelay=7250:all=1[l1]",
    );
    expect(graph).toContain("[game][key]sidechaincompress");
  });
});

describe("the end card", () => {
  it("has the store's parts for Instagram and the logo alone for TikTok", () => {
    const words = ["PLAY FREE", "In-App Purchases", "trademarks of Apple Inc."];
    for (const word of words) {
      expect(endCard("instagram")).toContain(word);
      expect(endCard("tiktok")).not.toContain(word);
    }
    expect(endCard("tiktok")).not.toContain('data-part="badge"');
  });
});

describe.each(Object.keys(REELS))("the Reel %s", (name) => {
  const it_ = reelOf(name);
  const shown = shownFrames(it_.edit);
  const total = secondsOf(it_);
  it("films every tick it shows", () => {
    expect(it_.take.from).toBeGreaterThanOrEqual(WARM_UP);
    expect(Math.min(...shown.map((s) => s.tick))).toBeGreaterThanOrEqual(
      it_.take.from,
    );
  });
  it("lasts over 20 s, its end card at least 3 and no more than the film has", () => {
    expect(it_.endCard).toBeGreaterThan(20);
    expect(total - it_.endCard).toBeGreaterThanOrEqual(3);
    expect(total - it_.endCard).toBeLessThanOrEqual(AFTER);
  });
  it("gives every line time to be read twice, one at a time in its place", () => {
    for (const c of it_.captions) {
      const words = c.text.split(/\s+/).length;
      // The first line is on the cover too, before the film starts.
      const each = c.at === 0 ? 0.32 : 0.4;
      expect(c.until - c.at, c.text).toBeGreaterThanOrEqual(
        Math.max(1.3, words * each),
      );
      expect(c.until, c.text).toBeLessThanOrEqual(it_.endCard);
      for (const o of it_.captions)
        if (o !== c && (o.place ?? "top") === (c.place ?? "top"))
          expect(
            o.at >= c.until || o.until <= c.at,
            `${c.text} / ${o.text}`,
          ).toBe(true);
    }
  });
  it("puts no line on the count, and none under it before it shows", () => {
    const first = it_.counter && comesOn(shown, it_.counter.ticks[0]) / FPS;
    for (const c of it_.captions.filter((c) => c.place !== "low"))
      expect(captionTop(it_, c) > KEEP.top, c.text).toBe(
        first !== undefined && c.until > first,
      );
  });
  it("counts and marks only what the film plays", () => {
    for (const tick of it_.counter?.ticks ?? [])
      expect(playedOn(shown, tick).length, `tick ${tick}`).toBeGreaterThan(0);
    for (const tick of it_.punches ?? [])
      expect(playedOn(shown, tick).length, `punch ${tick}`).toBeGreaterThan(0);
    if (it_.mark)
      expect(playedOn(shown, it_.mark.from).length).toBeGreaterThan(0);
  });
  it("never says what no store lets it, nor a forbidden joke", () => {
    const text = [it_.counter?.label, ...it_.captions.map((c) => c.text)].join(
      " ",
    );
    expect(text).not.toMatch(
      /let me leave|won't let go|on purpose|skull|crush|\d+\.\d+|update|coins?|\$/i,
    );
  });
});
