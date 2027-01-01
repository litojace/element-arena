/**
 * What is behind the oven's mouth, deep as it is: a brick vault, a bed of
 * embers, round logs on it, and flames before and behind them. In the room's
 * own places, so that from the side one looks into it, and not at a picture.
 */
import type { Fire } from "../../../props/fire/flames";
import { clamp } from "../../../engine/time";
import { OVEN, BENCH } from "../kitchen-map";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";
import { flamesIn } from "./oven-flames";
import { createLogs } from "./oven-logs";
import {
  CM,
  facingDoor,
  lying,
  painted,
  type Corners,
  type Surface,
} from "./surfaces";

const { face, mouth } = OVEN,
  DEEP = 0.9,
  BACK = face - DEEP,
  FLOOR = BENCH.tall,
  TOP = FLOOR + mouth.tall,
  WIDE = mouth.front - mouth.back,
  DENSE = 6;

/** So much the vault is wider than the hole in the face: no gap at its edge. */
const PAST = 0.025;
/** The mouth's round (oven.ts, `arch`), from its near foot over to its far one. */
const ROUND = 20,
  /** Where the arch begins, as a share of the mouth's height from its top. */
  RISE = 0.34;
function roundOfMouth(): { y: number; up: number }[] {
  const over = Array.from({ length: ROUND + 1 }, (_, i) => {
    const turn = (Math.PI * i) / ROUND,
      // (Flatter on top than a circle, as the arch in the face is.)
      flat = (v: number) => Math.sign(v) * Math.abs(v) ** 0.72;
    return {
      y:
        (mouth.front + mouth.back) / 2 +
        (WIDE / 2 + PAST) * flat(Math.cos(turn)),
      up: TOP + PAST - RISE * mouth.tall * (1 - flat(Math.sin(turn))),
    };
  });
  return [
    { y: mouth.front + PAST, up: FLOOR },
    ...over,
    { y: mouth.back - PAST, up: FLOOR },
  ];
}

/** Bricks in courses of `COURSE` cm. `odd`: laid half a brick further. */
const LAPS = 0.03,
  COURSE = 9,
  BRICK = 17;
function layBricks(c: Pen, w: number, high: number, odd: boolean) {
  const courses = Math.max(1, Math.round(high / COURSE)),
    tall = high / courses;
  for (let n = 0; n < courses; n++) {
    const shift = (n % 2 === 0) === odd ? 0 : BRICK / 2;
    c.fillStyle = "rgba(54,8,10,.45)";
    c.fillRect(0, n * tall, w, 0.9);
    for (let x = shift + 4; x < w; x += BRICK)
      c.fillRect(x, n * tall, 0.9, tall);
    c.fillStyle = "rgba(255,190,110,.16)";
    c.fillRect(0, n * tall + 0.9, w, 1);
  }
}
/** One strip of the vault; its left edge is the mouth's. It glows beside the
 *  flames, and is darker and redder by the mouth, further back and higher up
 *  (`up`: 0 on the floor, 1 at the top): the fire stands out against it. */
const bricks = (high: number, odd: boolean, up: number) =>
  painted(DEEP * CM, high, DENSE, (c) => {
    const w = DEEP * CM,
      glow = c.createLinearGradient(0, 0, w, 0);
    glow.addColorStop(0, "#3a1012");
    glow.addColorStop(0.15, "#6a1c14");
    glow.addColorStop(0.5, "#b23c1a");
    glow.addColorStop(1, "#6e1c16");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, high);
    c.fillStyle = `rgba(44,10,16,${0.62 * up ** 1.3})`;
    c.fillRect(0, 0, w, high);
    layBricks(c, w, high, odd);
  });
const embers = () =>
  painted(DEEP * CM, WIDE * CM, DENSE, (c) => {
    const w = DEEP * CM,
      h = WIDE * CM,
      bed = c.createLinearGradient(w, 0, 0, 0);
    bed.addColorStop(0, "#7a2213");
    bed.addColorStop(0.2, "#e2622a");
    bed.addColorStop(1, "#ffc45c");
    c.fillStyle = bed;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = i % 3 ? "rgba(70,16,10,.55)" : "rgba(255,226,130,.75)";
      c.beginPath();
      c.ellipse((i * 37.7) % w, (i * 23.3) % h, 3.4, 2.2, i, 0, 7);
      c.fill();
    }
  });
const farWall = () =>
  painted(WIDE * CM, mouth.tall * CM, DENSE, (c) => {
    const w = WIDE * CM,
      h = mouth.tall * CM,
      glow = c.createRadialGradient(w / 2, h, 4, w / 2, h * 0.9, w * 0.72);
    glow.addColorStop(0, "#f0862f");
    glow.addColorStop(0.35, "#b93c1a");
    glow.addColorStop(0.7, "#6c1a16");
    glow.addColorStop(1, "#3c0e13");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    layBricks(c, w, h, false);
  });

const at = (x: number, y: number, up: number): Place => ({ x, y, up });

/** The mouth in the oven's face. */
const OPENING = facingDoor(face, [mouth.back, mouth.front], [FLOOR, TOP]);

export function createOvenInside(fire: Fire) {
  const art = { embers: embers(), wall: farWall() },
    logs = createLogs();
  const round = roundOfMouth(),
    lining = round.slice(1).map((end, i) => {
      const a = round[i],
        // (A little over the next one, or a hair of light shows between them.)
        b = {
          y: end.y + (end.y - a.y) * LAPS,
          up: end.up + (end.up - a.up) * LAPS,
        };
      return {
        a,
        b,
        art: bricks(
          Math.hypot(a.y - b.y, a.up - b.up) * CM,
          i % 2 > 0,
          clamp(((a.up + b.up) / 2 - FLOOR) / mouth.tall),
        ),
      };
    });
  const vault = (lens: Lens): Surface[] => [
    {
      art: art.wall,
      corners: facingDoor(
        BACK,
        [mouth.back - PAST, mouth.front + PAST],
        [FLOOR, TOP + PAST],
      ),
    },
    // The furthest first: on both sides the nearer hides nothing of it.
    ...[...lining]
      .sort(
        (one, other) =>
          lands(lens, at(face, other.b.y, other.b.up)).far -
          lands(lens, at(face, one.a.y, one.a.up)).far,
      )
      .map(({ a, b, art }) => ({
        art,
        corners: [
          at(face, a.y, a.up),
          at(BACK, a.y, a.up),
          at(BACK, b.y, b.up),
          at(face, b.y, b.up),
        ] as Corners,
      })),
    {
      art: art.embers,
      corners: lying([BACK, face], [mouth.back, mouth.front], FLOOR + 0.004),
    },
  ];
  /** The furthest first; `own` is how much it shines. */
  return (lens: Lens, t: number, own: number): Surface[] =>
    [
      ...vault(lens),
      ...flamesIn(fire, lens, t, "behind"),
      ...logs.lower(lens),
      ...flamesIn(fire, lens, t, "between"),
      ...logs.upper(lens),
      ...flamesIn(fire, lens, t, "before"),
    ].map((it) => ({ ...it, own, through: OPENING }));
}
