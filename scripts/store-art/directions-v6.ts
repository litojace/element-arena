/**
 * The directions for v6 (key-art-v6.ts), for the owner to pick. Stage units:
 * x across from the safe area's centre, y down from its top, in units of the
 * safe area's height. Inside the safe area: |x| <= 1.05, 0 <= y <= 1.
 */
import type { Direction } from "./key-art-v6";
import type { Pose } from "./pose";

/** Lunging in (profile): stride, tail up, head forward. */
const LUNGE: Pose = {
  armL: 60,
  armR: 75,
  legL: { r: 30, dx: -9 },
  legR: { r: -34, dx: 9 },
  tail: -30,
  head: { r: -5, dx: -3 },
};
/** Cindrake's fire breath: a claw thrust forward. */
const BREATH: Pose = { ...LUNGE, armL: 115, armR: 45, wings: -12 };
/** Tidefin throwing water with its fin-blade arm. */
const THROW: Pose = { ...LUNGE, armR: 135, armL: 35 };
/** A leap: legs tucked, tail streaming. */
const LEAP: Pose = {
  legL: { r: -40, dy: -4 },
  legR: { r: 40, dy: -4 },
  tail: -45,
  armL: 70,
  armR: 90,
};
/** Knocked back: head thrown, legs splayed, tail flung. */
const HURT: Pose = {
  head: { r: 10, dx: 3 },
  legL: { r: 35, dx: -6 },
  legR: { r: -25, dx: 6 },
  tail: 25,
  armL: -30,
  armR: -40,
};
/** Braced behind a guard. */
const BRACE: Pose = {
  legL: { r: 22, dx: -7 },
  legR: { r: -22, dx: 7 },
  tail: 10,
  head: { r: 4, dy: 2 },
  armL: 40,
  armR: 50,
};

/** The direction the owner picked (9 Dec): A, pairs sparring. */
export const V6_PICK = "brawl";

export const DIRECTIONS: Record<string, Direction> = {
  /**
   * A: pairs sparring all round the hero, every skill drawn by the game
   * itself (kind "game"). Front left, Cindrake's Sunfire Pillar crashes down
   * and Pangrove hops clear, grinning. Behind them, Mystowl's Third-Eye Ray
   * hits Terradon, gone Shell Up. Front right, Tidefin's Gill Siphon latches
   * onto Auralynx. Behind, Lumoth's Eyespot Flash dazzles Duskveil. Voltkit
   * leaps up in the middle, its Thunderstorm bolt crackling.
   */
  brawl: {
    title: "A: pairs sparring",
    sky: ["el-fire", "el-water"],
    star: [0, 0.5],
    starR: 0.52,
    actors: [
      // Back row (further, smaller).
      {
        id: "mystowl",
        x: -1.12,
        y: 0.66,
        h: 0.38,
        facing: "left",
        flip: true,
        mood: "focus",
        pose: LUNGE,
        rot: 6,
        lift: 0.22,
        ring: false,
      },
      {
        id: "terradon",
        x: -0.5,
        y: 0.68,
        h: 0.42,
        facing: "left",
        mood: "focus",
        pose: BRACE,
        rot: 4,
      },
      {
        id: "duskveil",
        x: 0.5,
        y: 0.68,
        h: 0.42,
        facing: "left",
        flip: true,
        mood: "dizzy",
        pose: HURT,
        rot: -10,
      },
      {
        id: "lumoth",
        x: 1.12,
        y: 0.66,
        h: 0.38,
        facing: "left",
        mood: "happy",
        pose: LUNGE,
        rot: -6,
        lift: 0.2,
        ring: false,
      },
      // The hero.
      {
        id: "voltkit",
        x: 0,
        y: 0.98,
        h: 0.64,
        facing: "down",
        mood: "happy",
        pose: { legL: { r: -15 }, legR: { r: 15 }, tail: -20 },
        rot: -5,
        lift: 0.16,
      },
      // Front row.
      {
        id: "cindrake",
        x: -0.74,
        y: 1.02,
        h: 0.58,
        facing: "left",
        mood: "focus",
        pose: BREATH,
        rot: -8,
      },
      {
        id: "pangrove",
        x: -1.62,
        y: 0.98,
        h: 0.5,
        facing: "left",
        flip: true,
        mood: "happy",
        pose: LEAP,
        rot: -14,
        lift: 0.3,
      },
      {
        id: "tidefin",
        x: 0.74,
        y: 1.02,
        h: 0.58,
        facing: "left",
        flip: true,
        mood: "focus",
        pose: THROW,
        rot: 8,
      },
      {
        id: "auralynx",
        x: 1.5,
        y: 0.98,
        h: 0.5,
        facing: "left",
        mood: "hurt",
        pose: HURT,
        rot: 12,
      },
    ],
    fx: [
      // The skills as the game draws them (scripts/store-art/fx).
      // Voltkit's Thunderstorm: a bolt from the sky onto Voltkit.
      {
        kind: "game",
        file: "voltkit-storm",
        from: [0, 0.82],
        to: [0.62, 0.82],
        size: 2,
      },
      // Cindrake's Sunfire Pillar crashes down where Pangrove just was.
      {
        kind: "game",
        file: "cindrake-pillar",
        from: [-0.74, 1.02],
        to: [-1.36, 0.97],
      },
      // Mystowl's Third-Eye Ray on Terradon, gone Shell Up.
      {
        kind: "game",
        file: "mystowl-ray",
        from: [-1.12, 0.29],
        to: [-0.5, 0.51],
      },
      // Lumoth's Eyespot Flash, dazzling Duskveil.
      {
        kind: "game",
        file: "lumoth-flash",
        from: [1.12, 0.31],
        to: [0.5, 0.51],
        size: 0.95,
      },
      // Tidefin's Gill Siphon latched onto Auralynx.
      {
        kind: "game",
        file: "tidefin-siphon",
        from: [0.86, 0.8],
        to: [1.4, 0.78],
        front: true,
      },
      // Their reactions.
      { kind: "dizzy", at: [0.52, 0.27], r: 0.1, front: true },
      { kind: "speed", at: [-1.42, 0.5], len: 0.22, dir: 1, n: 4 },
      { kind: "sweat", at: [1.33, 0.56], r: 0.05, front: true },
      { kind: "dust", at: [1.62, 1.0], r: 0.08 },
    ],
  },

  /**
   * B: a pile-on. Everyone leaps at Voltkit at once, and Voltkit's lightning
   * bursts out and bounces every one of them back: mid-air, dazed, a sweat
   * drop here, stars there. One picture, one joke, the hero in the middle.
   */
  pileon: {
    title: "B: everyone jumps Voltkit",
    sky: ["el-fire", "el-water"],
    star: [0, 0.52],
    starR: 0.6,
    actors: [
      {
        id: "terradon",
        x: -1.22,
        y: 0.7,
        h: 0.42,
        facing: "left",
        flip: true,
        mood: "hurt",
        pose: HURT,
        rot: -16,
        lift: 0.22,
      },
      {
        id: "duskveil",
        x: 1.22,
        y: 0.7,
        h: 0.42,
        facing: "left",
        mood: "dizzy",
        pose: HURT,
        rot: 16,
        lift: 0.22,
      },
      {
        id: "mystowl",
        x: -0.58,
        y: 0.6,
        h: 0.36,
        facing: "left",
        flip: true,
        mood: "dizzy",
        pose: HURT,
        rot: -22,
        lift: 0.4,
        ring: false,
      },
      {
        id: "lumoth",
        x: 0.58,
        y: 0.6,
        h: 0.36,
        facing: "left",
        mood: "hurt",
        pose: HURT,
        rot: 22,
        lift: 0.4,
        ring: false,
      },
      {
        id: "voltkit",
        x: 0,
        y: 0.98,
        h: 0.68,
        facing: "down",
        mood: "happy",
        pose: { legL: { r: -12 }, legR: { r: 12 }, tail: -25 },
        rot: 0,
        lift: 0.08,
      },
      {
        id: "cindrake",
        x: -0.78,
        y: 1.04,
        h: 0.56,
        facing: "left",
        flip: true,
        mood: "hurt",
        pose: HURT,
        rot: -18,
        lift: 0.18,
      },
      {
        id: "tidefin",
        x: 0.78,
        y: 1.04,
        h: 0.56,
        facing: "left",
        mood: "dizzy",
        pose: HURT,
        rot: 18,
        lift: 0.2,
      },
      {
        id: "pangrove",
        x: -1.5,
        y: 1.0,
        h: 0.5,
        facing: "left",
        flip: true,
        mood: "focus",
        pose: LEAP,
        rot: 14,
        lift: 0.3,
      },
      {
        id: "auralynx",
        x: 1.5,
        y: 1.0,
        h: 0.5,
        facing: "left",
        mood: "focus",
        pose: LEAP,
        rot: -14,
        lift: 0.28,
      },
    ],
    fx: [
      { kind: "burst", at: [0, 0.52], r: 0.2, fill: "paper", points: 10 },
      // Voltkit's lightning out to each of them.
      { kind: "bolt", from: [-0.12, 0.5], to: [-0.6, 0.62], w: 0.026 },
      { kind: "bolt", from: [0.12, 0.5], to: [0.6, 0.62], w: 0.026 },
      { kind: "bolt", from: [-0.08, 0.38], to: [-0.48, 0.12], w: 0.024 },
      { kind: "bolt", from: [0.08, 0.38], to: [0.48, 0.12], w: 0.024 },
      { kind: "bolt", from: [-0.16, 0.62], to: [-1.08, 0.3], w: 0.022 },
      { kind: "bolt", from: [0.16, 0.62], to: [1.08, 0.3], w: 0.022 },
      {
        kind: "hit",
        at: [-1.1, 0.3],
        r: 0.05,
        fill: "el-electric",
        front: true,
      },
      {
        kind: "hit",
        at: [-0.62, 0.64],
        r: 0.07,
        fill: "el-electric",
        front: true,
      },
      {
        kind: "hit",
        at: [0.62, 0.64],
        r: 0.07,
        fill: "el-electric",
        front: true,
      },
      {
        kind: "hit",
        at: [-0.5, 0.12],
        r: 0.055,
        fill: "el-electric",
        front: true,
      },
      {
        kind: "hit",
        at: [0.5, 0.12],
        r: 0.055,
        fill: "el-electric",
        front: true,
      },
      { kind: "dizzy", at: [0.8, 0.32], r: 0.1, front: true },
      { kind: "dizzy", at: [-0.6, -0.02], r: 0.08, front: true },
      { kind: "dizzy", at: [1.24, 0.12], r: 0.08, front: true },
      { kind: "sweat", at: [-0.62, 0.35], r: 0.05, front: true },
      { kind: "sweat", at: [0.62, -0.02], r: 0.045, front: true },
      // The two still on their way in.
      { kind: "speed", at: [-1.72, 0.5], len: 0.25, dir: 1, n: 5 },
      { kind: "speed", at: [1.72, 0.5], len: 0.25, dir: -1, n: 5 },
      { kind: "dust", at: [-0.78, 1.06], r: 0.07 },
      { kind: "dust", at: [0.78, 1.06], r: 0.07 },
    ],
  },
};
