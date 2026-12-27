/**
 * The opening's one movement (README.md here): the tilted window on the
 * match grows and turns until it is the wide picture lying on its side,
 * filling the file. Everything else leaves over its top and foot.
 */
import { FPS, LAID, MATCH, UPRIGHT, WIDE } from "./plan";

/** The words are read by `holds`; the turn is done at `done` (s). */
export const TURN = { holds: 2.7, done: 4.1 };
export const OPENING_FRAMES = Math.round(TURN.done * FPS) + 1;

/** The window in the upright file. */
const WINDOW = { x: 96, y: 688, width: 888, height: 666, tilt: -2.2 };
/** The part of the wide picture it looks at first, in the window's shape: the
 * match where the camera keeps the fighters (camera.ts), nearer than after. */
const LOOKS = { x: MATCH.x, y: 180, width: 1110, height: (1110 * 666) / 888 };
/** Its cream rim and ink edge (px), gone when it fills the file. */
export const RIM = { cream: 12, ink: 19 };

const ease = (k: number) => {
  const c = Math.min(1, Math.max(0, k));
  // Smoothest at both ends (smootherstep): nobody made dizzy.
  return c ** 3 * (c * (6 * c - 15) + 10);
};

export type Opening = {
  /** 0 the poster, 1 the wide picture. */
  out: number;
  window: { x: number; y: number; width: number; height: number };
  turn: number;
  /** The stage inside the window: its place and size. */
  stage: { x: number; y: number; scale: number };
  /** The small phone's turn (degrees). */
  phone: number;
  /** The sunburst's. */
  rays: number;
  pop: number;
};

/** The small phone turns twice while the words are read, and stays turned as
 * the picture follows. */
const PHONE_TURNS = [0.75, 2.05];
const PHONE_TAKES = 0.6;
const PHONE_BACK = 1.75;
const phoneAt = (t: number) => {
  const [first, second] = PHONE_TURNS.map((at) => ease((t - at) / PHONE_TAKES));
  const back = ease((t - PHONE_BACK) / 0.3);
  return -LAID * (first - back + second);
};

/** How far the turn is at a film's frame: 0 upright, 1 on its side. */
export const turnedBy = (frame: number) =>
  ease((frame / FPS - TURN.holds) / (TURN.done - TURN.holds));

export function openingAt(frame: number): Opening {
  const t = frame / FPS;
  const out = turnedBy(frame);
  const at = (from: number, to: number) => from + (to - from) * out;
  const width = at(WINDOW.width, WIDE.width);
  const height = at(WINDOW.height, WIDE.height);
  // The part of the wide picture it shows: near the fighters, then all.
  const scale = width / at(LOOKS.width, WIDE.width);
  const middle = {
    x: at(WINDOW.x + WINDOW.width / 2, UPRIGHT.width / 2),
    y: at(WINDOW.y + WINDOW.height / 2, UPRIGHT.height / 2),
  };
  return {
    out,
    window: {
      x: middle.x - width / 2,
      y: middle.y - height / 2,
      width,
      height,
    },
    turn: at(WINDOW.tilt, LAID),
    stage: {
      x: -at(LOOKS.x, 0) * scale,
      y: height / 2 - at(LOOKS.y + LOOKS.height / 2, WIDE.height / 2) * scale,
      scale,
    },
    phone: phoneAt(t),
    rays: t * 2.5,
    pop: 1 + 0.05 * (1 - ease(t / 0.35)),
  };
}

/** Draws it; runs in the page. */
export function drawOpening({
  now,
  rim,
  cream,
  ink,
}: {
  now: Opening;
  rim: typeof RIM;
  cream: string;
  ink: string;
}) {
  const one = (id: string) => document.getElementById(id)!;
  const { out, window: w, stage, turn } = now;
  const left = 1 - out;
  Object.assign(one("window").style, {
    left: `${w.x}px`,
    top: `${w.y}px`,
    width: `${w.width}px`,
    height: `${w.height}px`,
    transform: `rotate(${turn}deg)`,
    borderRadius: `${22 * left}px`,
    boxShadow: `0 0 0 ${rim.cream * left}px ${cream}, 0 0 0 ${rim.ink * left}px ${ink}, 12px 34px 0 ${12 * left}px ${ink}80`,
  });
  one("stage").style.transform =
    `translate(${stage.x}px, ${stage.y}px) scale(${stage.scale})`;
  one("rays").style.transform = `rotate(${now.rays}deg)`;
  one("phone").style.transform = `rotate(${now.phone}deg)`;
  for (const el of document.querySelectorAll<HTMLElement>(".top"))
    el.style.transform = `translateY(${-out * 900}px) scale(${now.pop})`;
  for (const el of document.querySelectorAll<HTMLElement>(".low"))
    el.style.transform = `translateY(${out * 900}px) scale(${now.pop})`;
}
