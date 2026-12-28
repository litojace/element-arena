/**
 * Fishing at the Plaza's pond, in the browser: a fishing mode with its own
 * buttons, the cast, the line and bobber, and the catch. The game server
 * decides when a fish bites and which one (apps/server/src/plaza.ts: cast,
 * reel, stop); this only shows it. Kept apart from plaza-scene.ts, which
 * wires it in: the spot (PLAZA_SPOTS "fish") enters the mode, the scene
 * zooms the camera in on the line while it lasts, and draws the water
 * (after the pond), the rod (with the angler), its line (over the bodies) and the catch (over all).
 *
 * As in the big games' fishing: the camera comes in close (Genshin Impact's
 * fishing mode, with its own buttons and a way out), the bobber nibbles
 * before the real bite so a nervous tap loses the fish (Animal Crossing), a
 * "!" pops over the angler when it bites and the fish leaps out of the
 * water on a catch (Stardew Valley).
 *
 * Drawing is a handful of strokes and fills a frame, no gradients or glow;
 * Low graphics keeps the bobber, the line, the "!" and the fish's leap, and
 * drops the ripples, the splash rings and the sparkles.
 */
import {
  PLAZA_DOCK,
  PLAZA_FISH_BY_ID,
  PLAZA_FISHING,
  PLAZA_POND,
  PLAZA_SPOTS,
  type PlazaFish,
  type PlazaFishNote,
} from "../../../../packages/shared/src/plaza";
import {
  PLAZA_FIGHT,
  plazaFightStart,
  plazaFightStep,
  type PlazaFight,
  type PlazaFightRarity,
} from "../../../../packages/shared/src/plaza-fight";
import { leapPicture } from "./plaza-leap-picture";
import {
  drawLeapFish,
  drawSpray,
  LEAP_GONE,
  LEAP_SECONDS,
  leapPose,
  type Point,
} from "./plaza-leap";
import { cradleOf, drawClasp, holdCatch } from "./plaza-catch-hand";
import type { FishingMoment } from "../game-audio/fishing-tracker";
import { buzz } from "../game-feel";
import { t, type MessageKey } from "../i18n";
import { fishRarity } from "./plaza-words";
import { canvasDisplay } from "../canvas-fonts";
import { smoothstep } from "../animation/fade-curves";
import { reducedMotion } from "../reduced-motion";
import { GFX } from "../hub-art/gfx";
import { drawRings } from "./water/moves";
import { FLAT } from "./water/plaza-water";
import { waterLook } from "./water/look";
import type { CharacterId } from "@arena/shared";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { drawRodArt } from "./plaza-rod-art";
import { drawGrip, fistOf, holdRod } from "./plaza-rod-hand";

/** A line in the player's language (createFishing keeps its own `t`, the
 * phase's clock). */
const words = (key: MessageKey, params?: Record<string, string | number>) =>
  t(key, params);

export const FISH_SPOT = PLAZA_SPOTS.find((s) => s.id === "fish")!;
/**
 * The rod (world px): 84 long out over the water at rest, its grip reaching
 * back past the paw that holds it (plaza-rod-hand.ts). `hand`: where most
 * champions' paws hold it, from the feet.
 */
export const ROD = {
  hand: { x: 21, y: 12 },
  length: 84,
  butt: 12,
  rest: -0.62,
  /** Lifted with a fish. */
  up: -1.05,
} as const;
/**
 * Where the line runs when fishing from the dock: from the rod's tip (at
 * rest, held by an angler at PLAZA_DOCK.stand) down to the bobber. Ducks
 * keep their bodies off it (plaza-scene's updateAnimals), so the line and
 * the bobber never cross over a duck. Fixed, not following the line, so a
 * duck never jumps aside when a line goes out.
 */
export function fishingLineZone() {
  const B = PLAZA_FISHING.bobber,
    st = PLAZA_DOCK.stand,
    d = B.x >= st.x ? 1 : -1,
    hx = st.x + d * ROD.hand.x,
    hy = st.y - ROD.hand.y;
  return {
    ax: hx + Math.cos(ROD.rest) * ROD.length * d,
    ay: hy + Math.sin(ROD.rest) * ROD.length,
    bx: B.x,
    by: B.y,
  };
}
/** The cast: the rod swings back, then the bobber flies (s). */
const WIND_SECONDS = 0.28;
const FLY_SECONDS = 0.42;
/** A lost fish: the line comes in slack (LINE_IN_SECONDS), the fish's
 * shadow darts off across the water and "Missed!" floats up (s). */
const MISS_SECONDS = 1.1;
const LINE_IN_SECONDS = 0.45;
/** The fight's close-up comes in over this long (s). */
export const FIGHT_IN_SECONDS = 0.35;
/**
 * Fishing mode's camera: the angler and the whole pond, centred and as big
 * as fit between the HUD's edges (fishing's buttons stand at the sides).
 */
export function fishingFrame(w: number, h: number) {
  const P = PLAZA_POND,
    x0 = FISH_SPOT.x - 70,
    x1 = P.x + P.rx + 30,
    y0 = Math.min(FISH_SPOT.y - 150, P.y - P.ry - 20),
    y1 = P.y + P.ry + 30,
    // Centred on the screen, a touch right of the middle (the angler's
    // side is lighter than the water's); as big as fits with room for
    // fishing's right-hand column of buttons on both sides.
    side = Math.min(150, w * 0.2),
    top = Math.min(70, h * 0.16),
    bottom = Math.min(80, h * 0.2),
    nudge = Math.min(14, w * 0.015),
    z = Math.min((w - side * 2) / (x1 - x0), (h - top - bottom) / (y1 - y0));
  return {
    x: (x0 + x1) / 2 - nudge / z,
    y: (y0 + y1) / 2 - (top - bottom) / 2 / z,
    z,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the server's replies differ per event; typed with the Plaza in T3
type Ack = (err: unknown, r?: any) => void;
export interface FishingSocket {
  timeout(ms: number): {
    emit(event: string, data: unknown, ack: Ack): void;
  };
  emit(event: string, data: unknown): void;
}
export interface FishingDeps {
  socket: FishingSocket;
  toast(message: string): void;
  /** A fish came in (after its leap): show the catch card. `first`: new to
   * the book when it was reeled in. */
  caught(fish: PlazaFish, first: boolean, receipt?: string): void;
  /** Not in the Fish book yet (asked as it is reeled in, before the
   * server's progress counts it). */
  isNew(fish: PlazaFish): boolean;
  /** The mode began or ended, or its phase changed: refresh the HUD. */
  changed(): void;
  /** Low graphics now. */
  low(): boolean;
}
/**
 * The line: none ("idle"), the cast flying, waiting (with nibbles), a bite,
 * a fish leaping in, or a fish that got away.
 */
export type FishingPhase =
  "idle" | "cast" | "wait" | "bite" | "fight" | "leap" | "miss";
/** The fight as drawn (plaza-fight-view.ts) and shown on the HUD. */
export interface FightView {
  rarity: PlazaFightRarity;
  tension: number;
  progress: number;
  thrash: boolean;
  strain: number;
  lo: number;
  hi: number;
  holding: boolean;
  result: PlazaFight["result"];
  /** Seconds since it was hooked. */
  t: number;
}

export function createFishing(deps: FishingDeps) {
  let active = false,
    phase: FishingPhase = "idle",
    /** Seconds in the current phase (a bite's: since it was first drawn). */
    t = 0,
    /** A bite no frame has drawn yet. */
    biteUnseen = false,
    busy = false,
    /** Seconds since the mode began (ripples, bobbing). */
    clock = 0,
    /** Waiting: the next nibble, and how far into the current one (s). */
    nibbleIn = 0,
    nibbleT = -1,
    /** The fish leaping in (plaza-leap.ts). */
    leapFish: PlazaFish | null = null,
    leapNew = false,
    /** The fish whose card is open: still in the paws while it fades. */
    leaving: { fish: PlazaFish; t: number } | null = null,
    /** This catch's receipt: a prize paid with it names it. */
    leapReceipt: string | undefined,
    /** A short word on the HUD after a miss ("Too soon!"…). */
    note = "",
    /** The fight to land a hooked fish: its steps, the presses and
     * let-goes (as steps, for the server), holding now, time not yet
     * stepped (ms), and whether its end went to the server. */
    fight: PlazaFight | null = null,
    moves: number[] = [],
    holding = false,
    owed = 0,
    landing = false,
    /** How the fight is going, for the hint: in the band, too slack, or
     * straining (the HUD changes only when this does). */
    fightMood: "ok" | "slack" | "strain" = "ok",
    /** Tests only (the Plaza's development-build debug hooks): a fight
     * that is over waits to land, so a test can judge its clock past the
     * fish's escape. The clock runs as ever. */
    landingHeld = false;
  const B = PLAZA_FISHING.bobber;
  /** The rod's tip as last drawn: the line starts there. */
  let rodTip: Point | null = null;
  /** Where the angler, as last drawn, holds a caught fish. */
  let cradle: Point = FISH_SPOT;
  /** The caught fish on its way in or in the paw, at this moment. */
  const catchNow = () => {
    const fish = active && phase === "leap" ? leapFish : leaving?.fish;
    if (!fish) return null;
    const at = fish === leapFish ? t : leaving!.t;
    return { fish, t: at, p: leapPose(at, B, cradle, reducedMotion()) };
  };
  /** Floats over the angler after a miss (worded once, drawn per frame). */
  const MISSED = words("plaza.fish.missed");

  /** The rod's angle (0 = level toward the water, up is negative) and bend:
   * held out, swung back on the cast, then whipped forward; bent by a fish. */
  function rodPose(): { angle: number; bend: number } {
    switch (phase) {
      case "cast": {
        const k = t / WIND_SECONDS;
        return {
          angle:
            k < 1
              ? ROD.rest - k * 0.75
              : ROD.rest - 0.75 + Math.min(1, (k - 1) * 2.4) * 1.0,
          bend: 0,
        };
      }
      case "bite":
        return { angle: -0.3 + Math.sin(t * 30) * 0.06, bend: 1 };
      // Held against the fish, under the close-up as it comes in and goes.
      case "fight":
        return { angle: -0.42, bend: 1 };
      case "miss":
        return { angle: -0.35 - Math.min(1, t / MISS_SECONDS) * 0.3, bend: 0 };
      case "leap":
        return {
          angle: ROD.up - Math.sin((t / LEAP_SECONDS) * Math.PI) * 0.35,
          bend: 1,
        };
      default: {
        // Down again after a catch, as its fish fades (never in one frame).
        const up = leaving
          ? 1 - smoothstep(LEAP_SECONDS, LEAP_GONE, leaving.t)
          : 0;
        return { angle: ROD.rest + (ROD.up - ROD.rest) * up, bend: up };
      }
    }
  }
  /** The reel's crank: it winds the line in after a miss or with a fish. */
  const crankTurn = () =>
    0.9 +
    (phase === "leap"
      ? Math.min(t, LEAP_SECONDS) * 12
      : phase === "miss"
        ? Math.min(t, LINE_IN_SECONDS) * 14
        : 0);

  const set = (p: FishingPhase) => {
    phase = p;
    t = 0;
    biteUnseen = p === "bite";
    if (p === "wait") {
      nibbleIn = 1 + Math.random() * 1.6;
      nibbleT = -1;
    }
    deps.changed();
  };
  /** The fish on its way in is yours: its card opens, and it fades in the
   * paws (nothing with none on its way). */
  const handOver = () => {
    const fish = leapFish;
    if (!fish) return;
    leaving = { fish, t };
    leapFish = null;
    set("idle");
    deps.caught(fish, leapNew, leapReceipt);
  };
  const lose = (word: string) => {
    note = word;
    set("miss");
    buzz([12, 50, 12]);
  };

  function cast() {
    busy = true;
    note = "";
    deps.socket
      .timeout(5000)
      .emit(
        "plaza-fish",
        { act: "cast", tz: new Date().getTimezoneOffset() },
        (err, r) => {
          busy = false;
          if (!active) return;
          if (err) return deps.toast(words("plaza.fish.castFailed"));
          if (!r?.ok)
            return deps.toast(r?.error ?? words("plaza.fish.cantFish"));
          set("cast");
        },
      );
  }
  function reel() {
    busy = true;
    deps.socket.timeout(5000).emit("plaza-fish", { act: "reel" }, (err, r) => {
      busy = false;
      if (!active) return;
      if (err) return lose(words("plaza.fish.lost.reel"));
      if (!r?.ok || !r.hooked || !(r.rarity in PLAZA_FIGHT.fish))
        return lose(
          words(
            r?.why === "early"
              ? "plaza.fish.lost.early"
              : r?.why === "late"
                ? "plaza.fish.lost.late"
                : "plaza.fish.lost.away",
          ),
        );
      // Hooked: the fight to land it (the server's seed, the fish's rarity).
      fight = plazaFightStart(r.seed, r.rarity);
      moves = [];
      holding = false;
      owed = 0;
      landing = false;
      fightMood = "ok";
      buzz([30, 40, 30]);
      set("fight");
    });
  }
  /** The fight is over here: the server runs it again and says. */
  function land() {
    landing = true;
    deps.socket
      .timeout(5000)
      .emit("plaza-fish", { act: "land", moves }, (err, r) => {
        fight = null;
        landing = false;
        if (!active) return;
        if (err) return lose(words("plaza.fish.lost.line"));
        const fish = r?.ok ? PLAZA_FISH_BY_ID[r.fish] : undefined;
        if (!fish)
          return lose(
            words(
              r?.why === "snap"
                ? "plaza.fish.lost.snap"
                : "plaza.fish.lost.away",
            ),
          );
        leapFish = fish;
        leapNew = deps.isNew(fish);
        leapReceipt = r.receipt;
        leapPicture(fish);
        buzz(30);
        set("leap");
      });
  }

  return {
    /** In fishing mode. */
    get active() {
      return active;
    },
    get phase(): FishingPhase {
      return phase;
    },
    /** The line's state for tests: null with none out. */
    get state(): "cast" | "wait" | "bite" | null {
      return phase === "cast" || phase === "wait" || phase === "bite"
        ? phase
        : null;
    },
    /** The HUD's action button: its word and look. */
    button(): {
      label: string;
      kind: "cast" | "reel" | "bite" | "fight" | "busy";
    } {
      if (phase === "bite")
        return { label: words("plaza.fish.btn.bite"), kind: "bite" };
      if (phase === "fight")
        return { label: words("plaza.fish.btn.hold"), kind: "fight" };
      if (phase === "cast" || phase === "wait")
        return { label: words("plaza.fish.btn.reel"), kind: "reel" };
      if (phase === "leap" || phase === "miss")
        return { label: "…", kind: "busy" };
      return { label: words("plaza.fish.btn.cast"), kind: "cast" };
    },
    /** The HUD's hint line. */
    hint() {
      switch (phase) {
        case "cast":
          return words("plaza.fish.hint.casting");
        case "wait":
          return words("plaza.fish.hint.wait");
        case "bite":
          return words("plaza.fish.hint.bite");
        case "fight": {
          const name = fight ? fishRarity(fight.rarity) : "";
          return fightMood === "strain"
            ? words("plaza.fish.hint.strain")
            : fightMood === "slack"
              ? words("plaza.fish.hint.slack")
              : words("plaza.fish.hint.fight", { rarity: name });
        }
        case "leap":
          return words("plaza.fish.hint.got");
        case "miss":
          return note || words("plaza.fish.lost.away");
        default:
          return note
            ? words("plaza.fish.hint.again", { note })
            : words("plaza.fish.hint.idle");
      }
    },
    /** Into fishing mode (at the spot). */
    enter() {
      if (active) return;
      active = true;
      clock = 0;
      note = "";
      phase = "idle";
      t = 0;
      deps.changed();
    },
    /** Out of fishing mode: a line still out comes in, quietly. */
    exit() {
      if (!active) return;
      if (
        phase === "cast" ||
        phase === "wait" ||
        phase === "bite" ||
        (phase === "fight" && !landing)
      )
        deps.socket.emit("plaza-fish", { act: "stop" });
      active = false;
      // Caught is caught: its card still opens, with its prize.
      handOver();
      phase = "idle";
      fight = null;
      landing = false;
      busy = false;
      deps.changed();
    },
    /** Tests only: hold a finished fight from landing (see landingHeld). */
    holdLanding(on: boolean) {
      landingHeld = on;
    },
    /** Holding the action button (or its key) down, in a fight: reels. */
    hold(on: boolean) {
      if (phase !== "fight" || !fight || fight.result !== "going") return;
      if (on === holding) return;
      holding = on;
      moves.push(fight.tick);
    },
    /** The fight, for its close-up and the HUD (null with none). */
    fightView(): FightView | null {
      if (phase !== "fight" || !fight) return null;
      return {
        rarity: fight.rarity,
        tension: fight.tension,
        progress: fight.progress,
        thrash: fight.thrash,
        strain: fight.strain,
        // The band as it is now (it wanders for rarer fish).
        lo: fight.lo,
        hi: fight.hi,
        holding,
        result: fight.result,
        t,
      };
    },
    /** What there is to hear of it now (game-audio/fishing-tracker.ts). */
    moment(): FishingMoment {
      const going = phase === "fight" && fight?.result === "going",
        fish = active && phase === "leap" ? catchNow() : null;
      return {
        phase,
        thrown: phase === "cast" && t >= WIND_SECONDS,
        nibbling: phase === "wait" && nibbleT >= 0,
        thrashing: going && fight!.thrash,
        reeling: going && holding,
        caught: fish && { rarity: fish.fish.rarity, held: fish.p.held },
      };
    },
    /** The action button: cast, or reel in. */
    act() {
      if (!active || busy) return;
      if (phase === "idle") cast();
      else if (phase === "cast" || phase === "wait" || phase === "bite") reel();
    },
    /** The server's word (socket "plaza-fish"): a bite, or the line is in. */
    onNote(n: PlazaFishNote) {
      if (!active || !n) return;
      if (n.state === "bite" && (phase === "wait" || phase === "cast")) {
        buzz(60);
        set("bite");
      } else if (n.state === "gone" && phase !== "leap" && !landing) {
        if (n.why === "moved") {
          deps.toast(words("plaza.fish.walkedAway"));
          this.exit();
        } else lose(words("plaza.fish.lost.slow"));
      }
    },
    update(dt: number) {
      if (leaving && (leaving.t += dt) >= LEAP_GONE) leaving = null;
      if (!active) return;
      clock += dt;
      // The frame that first draws a bite draws its start: the time before
      // it is mostly from before the bite, and on a phone that draws a frame
      // a second it used up the sign's whole second, so the "!" never showed.
      if (biteUnseen) biteUnseen = false;
      else t += dt;
      if (phase === "fight" && fight) {
        // Steps at the server's pace; the last one's end goes to the server.
        owed += dt * 1000;
        while (owed >= PLAZA_FIGHT.tickMs && fight.result === "going") {
          owed -= PLAZA_FIGHT.tickMs;
          const was = fight.thrash;
          plazaFightStep(fight, holding);
          if (fight.thrash && !was) buzz(18);
        }
        const mood =
          fight.tension >= 0.93
            ? "strain"
            : fight.tension < fight.lo && fight.tick > 20
              ? "slack"
              : "ok";
        if (mood !== fightMood) {
          fightMood = mood;
          deps.changed();
        }
        if (fight.result !== "going" && !landing && !landingHeld) land();
        return;
      }
      if (phase === "cast" && t >= WIND_SECONDS + FLY_SECONDS) set("wait");
      else if (phase === "wait") {
        if (nibbleT >= 0) {
          nibbleT += dt;
          if (nibbleT > 0.32) {
            nibbleT = -1;
            nibbleIn = 0.9 + Math.random() * 2.2;
          }
        } else if ((nibbleIn -= dt) <= 0) nibbleT = 0;
      } else if (phase === "leap" && t >= LEAP_SECONDS) {
        handOver();
      } else if (phase === "miss" && t >= MISS_SECONDS) set("idle");
    },

    /** Leaving the Plaza. */
    reset() {
      active = false;
      landingHeld = false;
      phase = "idle";
      busy = false;
      leapFish = null;
      leaving = null;
      fight = null;
    },
    /** On the water, right after the pond: the dock, the bobber and its ripples. */
    drawWater(g: CanvasRenderingContext2D, time: number) {
      drawDock(g);
      if (
        !active ||
        !(phase === "wait" || phase === "bite" || phase === "miss")
      )
        return;
      const low = deps.low(),
        bite = phase === "bite",
        dip = bite && t < PLAZA_FISHING.windowMs / 1000,
        nib = phase === "wait" && nibbleT >= 0,
        pop = phase === "miss",
        y =
          B.y +
          (dip
            ? 4 + Math.sin(t * 40)
            : nib
              ? Math.sin((nibbleT / 0.32) * Math.PI) * 3
              : Math.sin(time * 3) * 1.5);
      if (pop) {
        // The one that got away: its shadow darts off, away from the dock,
        // and a ring spreads where the bobber was.
        const k = Math.min(1, t / MISS_SECONDS),
          e = 1 - (1 - k) * (1 - k),
          sx = B.x + e * 90,
          sy = B.y + 8 + Math.sin(k * 14) * 2;
        g.fillStyle = `rgba(10,40,70,${0.42 * (1 - k)})`;
        g.beginPath();
        g.ellipse(sx, sy, 13, 4.5, 0, 0, 7);
        g.moveTo(sx - 11, sy);
        g.lineTo(sx - 21, sy - 5 + Math.sin(k * 40) * 2);
        g.lineTo(sx - 21, sy + 5 + Math.sin(k * 40) * 2);
        g.closePath();
        g.fill();
        if (waterLook() !== "now")
          drawRings(g, "day", B.x, B.y + 2, 6, 48, FLAT, k);
        else if (!low) {
          g.strokeStyle = `rgba(255,255,255,${0.75 * (1 - k)})`;
          g.lineWidth = 2;
          g.beginPath();
          g.ellipse(B.x, B.y + 2, 8 + e * 34, 3 + e * 12, 0, 0, 7);
          g.stroke();
        }
        return;
      }
      if (waterLook() !== "now") {
        // Calm rings while waiting; one on a nibble; a big one on the bite.
        for (let i = 0; i < 2; i++)
          drawRings(
            g,
            "day",
            B.x,
            B.y + 2,
            4,
            30,
            FLAT,
            (((clock / 3 + i / 2) % 1) + 1) % 1,
            0.8,
          );
        if (nib) drawRings(g, "day", B.x, B.y + 2, 5, 24, FLAT, nibbleT / 0.32);
        if (dip) {
          drawRings(g, "day", B.x, B.y + 2, 8, 58, FLAT, Math.min(1, t / 0.8));
          if (!low) biteDrops(g, Math.min(1, t / 0.5));
        }
      } else if (!low) {
        g.lineWidth = 1.5;
        // Calm rings while waiting; a small one on a nibble; a splash on the bite.
        for (let i = 0; i < 2; i++) {
          const k = (((clock / 1.6 + i / 2) % 1) + 1) % 1;
          g.strokeStyle = `rgba(255,255,255,${0.4 * (1 - k)})`;
          g.beginPath();
          g.ellipse(B.x, B.y + 2, 6 + k * 22, 2.5 + k * 8, 0, 0, 7);
          g.stroke();
        }
        if (nib) {
          const k = nibbleT / 0.32;
          g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - k)})`;
          g.beginPath();
          g.ellipse(B.x, B.y + 2, 8 + k * 14, 3 + k * 5, 0, 0, 7);
          g.stroke();
        }
        if (dip) {
          const k = Math.min(1, t / 0.5);
          g.strokeStyle = `rgba(255,255,255,${0.85 * (1 - k)})`;
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(B.x, B.y + 2, 10 + k * 40, 4 + k * 14, 0, 0, 7);
          g.stroke();
          biteDrops(g, k);
        }
      }
      drawBobber(g, B.x, y, dip);
    },
    /** The angler's paws to the rod and to a caught fish, in the pose they
     * are drawn in. */
    poseHands(id: CharacterId, pose: EmotePose) {
      if (active) holdRod(id, pose, ROD.rest - rodPose().angle);
      const c = catchNow();
      if (c) holdCatch(id, pose, c.p.paw);
    },
    /** With the angler's body, drawn as `look`: a caught fish in one paw,
     * the rod in the other. */
    drawHeld(g: CanvasRenderingContext2D, id: CharacterId, look: FigureLook) {
      cradle = cradleOf(look);
      const c = catchNow();
      if (c?.p.held) {
        drawLeapFish(g, c.fish, B, c.p);
        drawClasp(g, id, look);
      }
      if (!active) return;
      const d = B.x >= look.x ? 1 : -1,
        { angle, bend } = rodPose(),
        fist = fistOf(id, look),
        along = { x: Math.cos(angle) * d, y: Math.sin(angle) };
      rodTip = {
        x: fist.x + along.x * ROD.length,
        y: fist.y + along.y * ROD.length,
      };
      g.save();
      g.translate(fist.x, fist.y);
      g.scale(d, 1);
      g.rotate(angle);
      drawRodArt(g, {
        length: ROD.length,
        butt: ROD.butt,
        bend,
        crank: crankTurn(),
        line: phase !== "idle",
      });
      g.restore();
      drawGrip(g, look, fist, along);
    },
    /** Over the bodies: the line from the rod's tip, and "Missed!". */
    drawLine(
      g: CanvasRenderingContext2D,
      me: { x: number; y: number; z: number },
    ) {
      if (!active || !rodTip) return;
      const { x: tx, y: ty } = rodTip;
      // To the bobber in flight, on the water, or to the leaping fish.
      let bx = B.x,
        by = B.y,
        line = phase !== "idle",
        lineAlpha = 0.8;
      if (phase === "cast") {
        const k = Math.max(0, (t - WIND_SECONDS) / FLY_SECONDS);
        bx = tx + (B.x - tx) * k;
        by = ty + (B.y - ty) * k - Math.sin(k * Math.PI) * 70;
        if (k <= 0) line = false;
      } else if (phase === "leap") {
        const p = leapPose(t, B, cradle, reducedMotion());
        bx = p.x;
        by = p.y;
        lineAlpha *= p.line;
      } else if (phase === "miss") {
        const k = Math.min(1, t / LINE_IN_SECONDS);
        bx = B.x + (tx - B.x) * k;
        by = B.y + (ty - B.y) * k;
        if (k >= 1) line = false;
      }
      if (line) {
        g.strokeStyle = `rgba(255,255,255,${lineAlpha})`;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(tx, ty);
        if (phase === "bite" || phase === "leap") g.lineTo(bx, by);
        else g.quadraticCurveTo((tx + bx) / 2, Math.max(ty, by) + 12, bx, by);
        g.stroke();
      }
      if (phase === "cast" && t > WIND_SECONDS) drawBobber(g, bx, by, false);
      if (phase === "miss" && line) drawBobber(g, bx, by, false);
      // "Missed!" floating up over the angler's head.
      if (phase === "miss") {
        const k = Math.min(1, t / MISS_SECONDS);
        g.save();
        g.globalAlpha = 1 - k * k;
        g.font = `400 22px ${canvasDisplay()}`;
        g.textAlign = "center";
        g.lineWidth = 4;
        g.strokeStyle = "#0b1020";
        g.fillStyle = "#ff6b6b";
        const y = me.y - me.z - 118 - k * 18;
        g.lineJoin = "round";
        g.strokeText(MISSED, me.x, y);
        g.fillText(MISSED, me.x, y);
        g.restore();
      }
    },
    /** The bite's signal, over the night too: never dimmed by it. */
    drawSignal(
      g: CanvasRenderingContext2D,
      me: { x: number; y: number; z: number },
    ) {
      // "!" over the angler's head while the bite lasts.
      if (phase === "bite" && t < PLAZA_FISHING.windowMs / 1000) {
        const s = 1 + Math.max(0, 0.35 - t) * 1.5,
          x = me.x,
          y = me.y - me.z - 132;
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        // One outline: the circle opens at the bottom into its tail (the
        // tail was a second shape, outlined across the circle's edge, and
        // the "!" a font glyph that sat off centre).
        const r = 16,
          gap = 0.36;
        g.beginPath();
        g.arc(0, 0, r, Math.PI / 2 + gap, Math.PI * 2.5 - gap);
        g.lineTo(0, r + 9);
        g.closePath();
        g.fillStyle = "#fff";
        g.strokeStyle = "#0b1020";
        g.lineWidth = 3;
        g.lineJoin = "round";
        g.fill();
        g.stroke();
        // The "!" drawn, not typed: a bar and a dot, centred in the circle.
        g.strokeStyle = g.fillStyle = "#ef4f61";
        g.lineCap = "round";
        g.lineWidth = 5.5;
        g.beginPath();
        g.moveTo(0, -9.5);
        g.lineTo(0, 2.5);
        g.stroke();
        g.beginPath();
        g.arc(0, 9, 3, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    },
    /** Over everything: a caught fish from the water to the paw (then
     * drawHeld has it), its splash and sparkles. */
    drawCatch(g: CanvasRenderingContext2D) {
      const c = catchNow();
      if (!c) return;
      if (!deps.low() && !reducedMotion()) drawSpray(g, c.fish, c.t, B, c.p);
      if (!c.p.held) drawLeapFish(g, c.fish, B, c.p);
    },
  };
}

function drawBobber(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  dip: boolean,
) {
  // Red over white; under water only its red cap shows.
  g.fillStyle = "#fbf7ee";
  if (!dip) {
    g.beginPath();
    g.arc(x, y, 6, 0, Math.PI);
    g.fill();
  }
  g.fillStyle = "#ef4f61";
  g.beginPath();
  g.arc(x, y, dip ? 4 : 6, Math.PI, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#7a1f2a";
  g.lineWidth = 1;
  g.beginPath();
  g.arc(x, y, dip ? 4 : 6, 0, Math.PI * 2);
  g.stroke();
}

/** Droplets thrown up by the bite, `k` 0..1 through their fall. */
function biteDrops(g: CanvasRenderingContext2D, k: number) {
  const B = PLAZA_FISHING.bobber;
  g.fillStyle = `rgba(220,245,255,${1 - k})`;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.15 + (i / 5) * 0.7);
    g.beginPath();
    g.arc(
      B.x - Math.cos(a) * k * 26,
      B.y - Math.sin(a) * k * 30 + k * k * 22,
      2,
      0,
      7,
    );
    g.fill();
  }
}

/** The dock's near edge, in px below its deck, and how far its posts go. */
const DOCK_EDGE = 6,
  POST_DEEP = 9;
/** Where its posts stand along the deck, and their feet in the water. */
const POSTS_AT = [
  26,
  (PLAZA_DOCK.x1 - PLAZA_DOCK.x0) * 0.62,
  PLAZA_DOCK.x1 - PLAZA_DOCK.x0 - 8,
];
export const DOCK_POSTS = POSTS_AT.map((x) => ({
  x: PLAZA_DOCK.x0 + x,
  y: PLAZA_DOCK.y1 + DOCK_EDGE + POST_DEEP,
}));
/**
 * The fishing dock (PLAZA_DOCK): planks across its length from the bank's
 * stones out over the water, a darker edge facing the viewer and posts
 * into the water under it. Fish walks you out a little past its middle.
 * Baked once into a sprite (the painted Plaza repaints it by its key,
 * plaza/paint/props.ts dock), anchored at the deck's top-left corner.
 */
export function dockSprite() {
  const { x0, x1, y0, y1 } = PLAZA_DOCK,
    w = x1 - x0,
    h = y1 - y0,
    edge = DOCK_EDGE;
  return GFX.memo(`dock:${w}:${h}`, () =>
    GFX.sprite(w + 6, h + edge + 11, 0, 0, (g: CanvasRenderingContext2D) => {
      // Its shadow on the water and the posts under the near edge.
      g.fillStyle = "rgba(10,40,70,.28)";
      g.fillRect(4, h + edge - 1, w - 2, 6);
      g.fillStyle = "#4a2e18";
      for (const px of POSTS_AT) g.fillRect(px - 3, h, 6, edge + POST_DEEP);
      // The near edge, then the deck.
      g.fillStyle = "#7a5030";
      g.fillRect(0, h, w, edge);
      g.fillStyle = "#b07a48";
      g.fillRect(0, 0, w, h);
      // Planks across it, lighter and darker by turns.
      const n = 7,
        pw = w / n;
      for (let i = 0; i < n; i++) {
        g.fillStyle = i % 2 ? "#a46f40" : "#bb8552";
        g.fillRect(i * pw + 1, 1, pw - 2, h - 2);
      }
      g.strokeStyle = "#6e4628";
      g.lineWidth = 1.5;
      g.beginPath();
      for (let i = 1; i < n; i++) {
        g.moveTo(i * pw, 0);
        g.lineTo(i * pw, h);
      }
      g.rect(0, 0, w, h + edge);
      g.stroke();
      // Nail heads where the planks cross the joists.
      g.fillStyle = "#5a3a20";
      for (let i = 0; i < n; i++)
        for (const ny of [6, h - 6])
          g.fillRect(i * pw + pw / 2 - 1, ny - 1, 2, 2);
    }),
  );
}
function drawDock(g: CanvasRenderingContext2D) {
  GFX.blit(g, dockSprite(), PLAZA_DOCK.x0, PLAZA_DOCK.y0);
}
