import type { CharacterId } from "@arena/shared";
import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import { stillScene } from "../art/still-cosmetics";
import { originOf, RIG_UNIT, type PlayedPiece } from "../art/still-piece-paint";
import { liftedViewBox, stageLift } from "../fighter-art";
import { RIG_FRAME } from "../fighter-selection";
import { lowGraphics } from "../graphics-quality";
import { LOBBY_FLOOR_Y } from "../ground";
import { reducedMotion } from "../reduced-motion";
import {
  STILL_FADE_MS,
  STILL_PIECE_S,
  type PieceSlot,
} from "../skins/still-piece";
import { ownScene } from "../skins/own-scene";
import {
  frameScene,
  sizeStill,
  WHOLE,
  type SceneFraming,
} from "./scene-framing";
import { viewportSize } from "../viewport-size";
import type { StagePoint } from "./stage-aside";

/**
 * Entrances and victories on the Lobby's stage where nothing moves: with
 * Reduce motion, and at Low, where no live rig is there to play them. What a
 * player owns never disappears (owner, 22 Dec 2026), so the still version
 * shows, painted once (art/still-cosmetics.ts), fades in, stays and fades
 * out. One at a time on the whole stage: friends joining together show
 * theirs one after another.
 */
/** Whether the stage shows still versions now. */
export const stageIsStill = () => lowGraphics() || reducedMotion();

/** The longest a scene still being painted holds up the ones behind it. */
const PAINT_WAIT_MS = 8000;

/** Called as a scene fades in: where it stands, and how it is shown whole. */
type Started = (at: StagePoint, framing: SceneFraming) => void;

/** One piece round one fighter, unseen until it plays. */
interface Scene {
  /** Plays it; settles when it has faded out or is taken off the stage. */
  play(started: Started): Promise<void>;
  remove(): void;
}

export interface StillStage {
  /**
   * What the fighter in `figure` can play from now on, painted ahead so no
   * tap waits for it. Nothing on a stage that moves; no work when nothing
   * changed.
   */
  dress(
    figure: HTMLElement,
    champion: CharacterId,
    look?: RaidLoadout,
    skin?: string,
  ): void;
  /**
   * The dressed fighter plays its piece. False when it has none, or the
   * stage is taken.
   */
  play(slot: PieceSlot, started: Started): boolean;
  /** Someone in `figure` arrives in this entrance and skin, after whoever is
   *  before them and once `settled`: the row is still making room for them. */
  arrive(
    figure: HTMLElement,
    champion: CharacterId,
    wears: Omit<PlayedPiece, "slot">,
    settled: Promise<unknown>,
    started: Started,
  ): void;
  /** While a screen covers the stage, the next scene waits for it to go. */
  suspend(covered: boolean): void;
  destroy(): void;
}

/** Fades in, stays, fades out: the times of a fight's (still-piece.ts). */
export function stillFrames(slot: PieceSlot) {
  const duration = STILL_PIECE_S[slot] * 1000;
  const frames: Keyframe[] = [
    { opacity: 0, easing: "ease-in-out" },
    { opacity: 1, offset: STILL_FADE_MS.in / duration },
    {
      opacity: 1,
      offset: 1 - STILL_FADE_MS.out / duration,
      easing: "ease-in-out",
    },
    { opacity: 0 },
  ];
  return { frames, duration };
}

/** Where the piece's origin is on the screen, from its picture's own box. */
function pointOf(svg: SVGSVGElement, champion: CharacterId): StagePoint {
  const map = svg.getScreenCTM(),
    { x, y } = originOf(champion);
  if (!map) throw new Error(`still stage: ${champion}'s scene has no place`);
  return {
    x: map.a * x + map.e,
    y: map.d * y + map.f,
    unit: map.a * RIG_UNIT,
  };
}

function mountScene(
  figure: HTMLElement,
  champion: CharacterId,
  piece: PlayedPiece,
  yours: boolean,
): Scene | undefined {
  const scene = stillScene(
    piece,
    champion,
    liftedViewBox(RIG_FRAME, stageLift(champion, LOBBY_FLOOR_Y)),
  );
  const art = figure.querySelector(".fighter-rig-stage"),
    floor = figure.querySelector(".lobby-floor, .lobby-podium");
  if (!scene || !art || !floor) return undefined;
  // On the floor's shadow but behind the fighter, and before it but under
  // its name and its bubble (lobby.css).
  const put = (after: Element, markup: string, side: string) => {
    after.insertAdjacentHTML("afterend", markup);
    const svg = after.nextElementSibling as SVGSVGElement;
    svg.classList.add("lobby-still-scene", `is-${side}`);
    svg.dataset.piece = (piece.id ?? piece.skin)!;
    return svg;
  };
  const sides = [
    put(floor, scene.behind, "behind"),
    put(art, scene.front, "front"),
  ];
  let gone = () => {};
  const removed = new Promise<false>((settle) => (gone = () => settle(false)));
  const sleep = (ms: number) =>
    new Promise<false>((wake) => setTimeout(() => wake(false), ms));
  let fades: Animation[] = [];
  return {
    async play(started) {
      const painted = await Promise.race([
        scene.ready.then(() => true),
        removed,
        sleep(PAINT_WAIT_MS),
      ]);
      if (!painted || !sides[0].isConnected) return;
      for (const svg of sides) svg.style.scale = "";
      const at = pointOf(sides[0], champion),
        own = ownScene(piece.slot, piece.skin, piece.id),
        framing = own
          ? frameScene(own, at, {
              screen: viewportSize().width,
              yours,
              camera: false,
            })
          : WHOLE;
      sizeStill(sides, at, framing);
      started({ ...at, unit: at.unit * framing.size }, framing);
      const { frames, duration } = stillFrames(piece.slot);
      fades = sides.map((svg) => svg.animate(frames, { duration }));
      await Promise.race([sleep(duration), removed]);
    },
    remove() {
      gone();
      for (const fade of fades) fade.cancel();
      for (const svg of sides) svg.remove();
    },
  };
}

export function mountStillStage(): StillStage {
  /** What the dressed fighter can play. */
  let ready: Partial<Record<PieceSlot, Scene>> = {},
    dressed = "";
  /** Friends' entrances, waiting or showing. */
  const arriving = new Set<Scene>();
  /** Scenes waiting or showing, and the end of the last of them. */
  let waiting = 0,
    last = Promise.resolve();
  /** Settles when the stage can be seen; settled while it can. */
  let shown = Promise.resolve(),
    uncover: (() => void) | undefined;
  const line = (scene: Scene, started: Started) => {
    waiting++;
    last = last
      .then(() => shown)
      .then(() => scene.play(started))
      .catch((error: unknown) => console.warn("still stage", error))
      .finally(() => void waiting--);
    return last;
  };
  const undress = () => {
    for (const scene of Object.values(ready)) scene?.remove();
    ready = {};
  };
  return {
    dress(figure, champion, look, skin) {
      const still = stageIsStill(),
        key = `${still} ${champion} ${look?.entrance} ${look?.victory} ${skin}`;
      if (key === dressed) return;
      dressed = key;
      undress();
      if (!still) return;
      for (const slot of ["entrance", "victory"] as const) {
        const piece = { slot, id: look?.[slot], skin };
        ready[slot] = mountScene(figure, champion, piece, true);
      }
    },
    play(slot, started) {
      const scene = ready[slot];
      if (!scene || waiting) return false;
      void line(scene, started);
      return true;
    },
    arrive(figure, champion, wears, settled, started) {
      const piece = { slot: "entrance", ...wears } as const,
        scene = mountScene(figure, champion, piece, false);
      if (!scene) return;
      arriving.add(scene);
      last = last.then(() => settled).then(() => {});
      void line(scene, started).then(() => {
        arriving.delete(scene);
        scene.remove();
      });
    },
    suspend(covered) {
      if (covered && !uncover)
        shown = new Promise<void>((settle) => (uncover = settle));
      if (covered) return;
      uncover?.();
      uncover = undefined;
    },
    destroy() {
      undress();
      for (const scene of arriving) scene.remove();
      arriving.clear();
    },
  };
}
