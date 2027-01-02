// Every moment of a move at which an arm is raised, on the game's own rig: how
// each arm goes frame by frame, and a close-up of the frame asked for. For
// scripts/champion-redesign/raised-arms-sheet.ts.
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { rigAssets } from "../../../apps/client/src/animation/assets";
import type { AnimationState } from "../../../apps/client/src/animation/controller";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import { RAISED_AT } from "../../../apps/client/src/champion-redesign/rig-limbs";
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { previewOverShoulders } from "../../../apps/client/src/skins/tailored/over-shoulders";
import { ANGLE } from "./champion-moves";
import { bluntEnds } from "./line-ends";

export interface ArmScene {
  id: CharacterId;
  move: AnimationState;
  dir: keyof typeof ANGLE;
  skin?: SkinLook | null;
  /** Seconds from the move's start, or its frame with an arm highest. */
  at: number | "highest";
}
export interface ArmsSheet {
  cell: { width: number; height: number };
  columns: number;
  /** Canvas px a rig unit; the pictures are made that sharp. */
  scale: number;
  background: string;
  /** The rig unit under the middle that is in the middle of a cell. */
  middle: number;
  /** Seconds of a move that are looked through for "highest". */
  seconds: number;
  /** To compare: every costume as if it lay over the shoulders, or did not. */
  overShoulders?: boolean;
}
type Arm = "armL" | "armR";
const ARMS: readonly Arm[] = ["armL", "armR"];
/** A move held by the pose itself, not by a trigger. */
const HELD = new Set<AnimationState>(["wave", "victory", "sit"]);
/** Black from white, in RGB. */
const FAR_APART = Math.hypot(255, 255, 255);
const FPS = 60;
const START = 5000;
const CAST_MS = 700;

/** How far inside the torso's edge a raised arm may hide nothing (rig units):
 *  its outline there is open, and the arm's cloth runs over it. */
const EDGE = 3;
/** How far a color has to go (0 to 441) before something is hidden, and not
 *  only shaded a little differently. */
const HIDDEN = 70;
/** And among clothes, which have no fur's shading: a collar that a sleeve's root
 *  only veils is hidden too. */
const VEILED = 32;

/** Where a line would cross a raised arm at its shoulder: this far along the
 *  arm, before and after its joint, on tracks beside its middle (rig units). */
const ALONG = [-4, 6] as const,
  TRACKS = [-2, 0, 2] as const;

/** How far round a raised arm's joint it may not be see-through (rig units), and
 *  how wide a see-through place is at least: an edge is softer, but thin. */
const ROUND_JOINT = 11,
  SEE_THROUGH = 0.5;

/** How near the silhouette its ink is (rig units), and the lightest that ink
 *  gets (0 to 255). */
const OUTLINE_WITHIN = 0.6,
  INK_LIGHT = 105;

/** What is told of each arm in one frame. */
export interface ArmFrame {
  t: number;
  /** In the raised drawing, by arm. */
  raised: Record<Arm, boolean>;
  /** Its turn on the body, radians. */
  turn: Record<Arm, number>;
}

export function raisedArms(
  scenes: ArmScene[],
  {
    cell,
    columns,
    scale,
    background,
    middle,
    seconds,
    overShoulders,
  }: ArmsSheet,
) {
  previewOverShoulders(overShoulders);
  const rows = Math.ceil(scenes.length / columns);
  const rigs: FighterRig[] = [];
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  class Arms extends Phaser.Scene {
    preload() {
      const seen = new Set<string>();
      for (const { id, skin } of scenes)
        for (const a of rigAssets(id, skin ?? null)) {
          if (seen.has(a.key)) continue;
          seen.add(a.key);
          const sharp = Math.max(1, scale / 2);
          this.load.svg(a.key, a.url, {
            width: Math.ceil(a.width * sharp),
            height: Math.ceil(a.height * sharp),
          });
        }
    }
    create() {
      for (const { id, skin } of scenes)
        rigs.push(new FighterRig(this, id, rigAssets(id, skin ?? null)));
      ready();
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    ...cell,
    backgroundColor: background,
    scene: [Arms],
    banner: false,
    render: { preserveDrawingBuffer: true },
    audio: { noAudio: true },
  });
  const play = (i: number, until: number) => {
    const { id, move, dir, skin } = scenes[i],
      rig = rigs[i],
      frames: ArmFrame[] = [];
    rig.controller.reset();
    if (!HELD.has(move)) rig.trigger(move, START, CAST_MS);
    const x = cell.width / 2,
      y = cell.height / 2 - middle * scale;
    for (let f = 0; ; f++) {
      const t = Math.min(until, f / FPS);
      rig.root.setScale(scale);
      rig.render(
        {
          hp: move === "defeat" ? 0 : CHARACTERS[id].health,
          speed: 0,
          angle: ANGLE[dir],
          dash: false,
          jump: false,
          skin: skin ?? null,
          greet: move === "wave",
          victory: move === "victory",
          noEffects: true,
        },
        x,
        y,
        START + t * 1000,
      );
      const raised = { ...rig["raised"] } as Record<Arm, boolean>,
        turn = Object.fromEntries(
          ARMS.map((arm) => [arm, rig["images"].get(arm)!.rotation]),
        ) as Record<Arm, number>;
      frames.push({ t, raised, turn });
      if (t >= until) {
        // (A hop leaves the cell: only the figure is looked at.)
        rig.root.setPosition(x, y);
        return frames;
      }
    }
  };
  /** The stage as it is now, pixel by pixel. */
  const pixels = () => {
    game.step(START, 0);
    const copy = document.createElement("canvas");
    Object.assign(copy, cell);
    const c = copy.getContext("2d", { willReadFrequently: true })!;
    c.drawImage(game.canvas, 0, 0);
    return c.getImageData(0, 0, cell.width, cell.height).data;
  };
  const apart = (a: Uint8ClampedArray, b: Uint8ClampedArray, i: number) =>
    Math.hypot(...[0, 1, 2].map((c) => a[i * 4 + c] - b[i * 4 + c]));
  /** The stage over black and over white: how much of it shows through, and
   *  how light it is over black. */
  const seeThroughs = () => {
    const { main } = game.scene.scenes[0].cameras,
      on = (color: string) => {
        main.setBackgroundColor(color);
        return pixels();
      },
      [black, white] = [on("#000000"), on("#ffffff")];
    main.setBackgroundColor(background);
    return {
      through: (x: number, y: number) =>
        apart(black, white, y * cell.width + x) / FAR_APART,
      light: (x: number, y: number) => {
        const at = (y * cell.width + x) * 4;
        return 0.3 * black[at] + 0.59 * black[at + 1] + 0.11 * black[at + 2];
      },
    };
  };
  /** Its arms that are up (Mystowl has none: its wings are), in a drawing of their own or in the resting one. */
  const upArms = (rig: FighterRig) => {
    const { raised } = rig as unknown as Pick<ArmFrame, "raised">;
    return ARMS.filter((arm) => {
      const { visible, rotation } = rig["images"].get(arm)!;
      return visible && (raised[arm] || Math.abs(rotation) > RAISED_AT);
    });
  };
  /** Whether a pixel is round the joint of an arm that is up, or of any. */
  const roundJoint = (rig: FighterRig, which: "raised" | "any" = "raised") => {
    const joints = (which === "any" ? ARMS : upArms(rig)).map((arm) =>
      rig["images"].get(arm)!.getWorldTransformMatrix(),
    );
    return (x: number, y: number) =>
      joints.some(
        ({ tx, ty }) => Math.hypot(x - tx, y - ty) < ROUND_JOINT * scale,
      );
  };
  return {
    loaded,
    /** Plays every scene to its moment, and tells of each how its arms went. */
    draw() {
      game.loop.sleep();
      return scenes.map(({ at, dir }, i) => {
        const frames = play(i, at === "highest" ? seconds : at);
        if (at !== "highest") return { at, frames };
        const up = ({ raised, turn }: ArmFrame) =>
          Math.max(
            ...ARMS.map(
              (arm) =>
                (1 - Math.cos(turn[arm])) *
                (dir === "up" || raised[arm] ? 1 : 0.1),
            ),
          );
        const best = frames.reduce((a, b) => (up(b) > up(a) + 1e-3 ? b : a));
        rigs[i].destroy();
        rigs[i] = new FighterRig(
          game.scene.scenes[0],
          scenes[i].id,
          rigAssets(scenes[i].id, scenes[i].skin ?? null),
        );
        play(i, best.t);
        return { at: best.t, frames };
      });
    },
    /**
     * Whether ink crosses the shoulders of its raised arms, for each scene:
     * how much darker the darkest line there is than the fur beside it (0 to
     * 255). Only the torso and its arms are looked at.
     */
    inkAcross() {
      return scenes.map((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        const images = rigs[i]["images"],
          shown = [...images].filter(([, im]) => im.visible);
        for (const [part, image] of shown)
          image.setVisible(
            part === "body" || part === "armL" || part === "armR",
          );
        const stage = pixels();
        for (const [, image] of shown) image.setVisible(true);
        const light = (x: number, y: number) => {
          const at = (Math.round(y) * cell.width + Math.round(x)) * 4;
          return 0.3 * stage[at] + 0.59 * stage[at + 1] + 0.11 * stage[at + 2];
        };
        return Object.fromEntries(
          upArms(rigs[i]).map((arm) => {
            const to = images.get(arm)!.getWorldTransformMatrix(),
              down = [-Math.sin(to.rotation), Math.cos(to.rotation)];
            const dips = TRACKS.map((beside) => {
              const lights: number[] = [];
              for (let at = ALONG[0] * scale; at <= ALONG[1] * scale; at++)
                lights.push(
                  light(
                    to.tx + down[0] * at + down[1] * beside * scale,
                    to.ty + down[1] * at - down[0] * beside * scale,
                  ),
                );
              return Math.max(
                ...lights.map(
                  (l, n) =>
                    Math.min(
                      Math.max(...lights.slice(0, n + 1)),
                      Math.max(...lights.slice(n)),
                    ) - l,
                ),
              );
            });
            // A line runs over every track; a mark on the fur does not.
            return [arm, Math.round(Math.min(...dips))];
          }),
        ) as Partial<Record<Arm, number>>;
      });
    },
    /**
     * How much of what lies on the torso its raised arms hide, for each scene
     * (square rig units): a collar, a strap, a vest's edge.
     */
    hidden() {
      return scenes.map(({ skin }, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        const images = [...rigs[i]["images"]].filter(([, im]) => im.visible);
        const seen = (show: (part: string) => boolean) => {
          for (const [part, image] of images) image.setVisible(show(part));
          return pixels();
        };
        const up: readonly string[] = upArms(rigs[i]),
          isUp = (part: string) => up.includes(part);
        const none = seen(() => false),
          torso = seen((part) => part === "body"),
          armless = seen((part) => !isUp(part)),
          whole = seen(() => true);
        const { width, height } = cell,
          r = Math.round(EDGE * scale),
          on = (x: number, y: number) => apart(torso, none, y * width + x) > 12;
        let count = 0;
        for (let y = r; y < height - r; y++)
          for (let x = r; x < width - r; x++)
            if (
              apart(whole, armless, y * width + x) > (skin ? VEILED : HIDDEN) &&
              on(x - r, y) &&
              on(x + r, y) &&
              on(x, y - r) &&
              on(x, y + r)
            )
              count++;
        return +(count / scale ** 2).toFixed(1);
      });
    },
    /**
     * How much of each raised shoulder the background shows through, for each
     * scene (square rig units): a root that fades out past the torso.
     */
    seeThrough() {
      return scenes.map((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        const { through } = seeThroughs(),
          near = roundJoint(rigs[i]),
          { width, height } = cell,
          r = Math.max(2, Math.round(SEE_THROUGH * scale));
        const shows = (x: number, y: number) =>
          through(x, y) > 0.1 && through(x, y) < 0.9;
        let count = 0;
        for (let y = r; y < height - r; y++)
          for (let x = r; x < width - r; x++)
            if (
              near(x, y) &&
              shows(x, y) &&
              shows(x - r, y) &&
              shows(x + r, y) &&
              shows(x, y - r) &&
              shows(x, y + r)
            )
              count++;
        return +(count / scale ** 2).toFixed(1);
      });
    },
    /**
     * How much of the background shows through a hole in the figure round any
     * of its shoulders, at rest too, for each scene (square rig units): a
     * sleeve that fades out where no cloth lies under it. A glow beside the
     * figure is open to the background round it, and is none.
     */
    holes() {
      return scenes.map((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        const { through } = seeThroughs(),
          near = roundJoint(rigs[i], "any"),
          { width, height } = cell,
          r = Math.max(2, Math.round(SEE_THROUGH * scale));
        const shows = (x: number, y: number) => through(x, y) > 0.1,
          // Not the soft edge of a clean gap, as between an arm and a tail.
          hole = (x: number, y: number) =>
            !outside[y * width + x] && shows(x, y) && through(x, y) < 0.9;
        const outside = new Uint8Array(width * height),
          ahead: [number, number][] = [];
        const reach = (x: number, y: number) => {
          if (x < 0 || y < 0 || x >= width || y >= height) return;
          if (outside[y * width + x] || !shows(x, y)) return;
          outside[y * width + x] = 1;
          ahead.push([x, y]);
        };
        for (let x = 0; x < width; x++) (reach(x, 0), reach(x, height - 1));
        for (let y = 0; y < height; y++) (reach(0, y), reach(width - 1, y));
        for (let at = ahead.pop(); at; at = ahead.pop()) {
          const [x, y] = at;
          reach(x - 1, y);
          reach(x + 1, y);
          reach(x, y - 1);
          reach(x, y + 1);
        }
        let count = 0;
        for (let y = r; y < height - r; y++)
          for (let x = r; x < width - r; x++)
            if (
              near(x, y) &&
              hole(x, y) &&
              hole(x - r, y) &&
              hole(x + r, y) &&
              hole(x, y - r) &&
              hole(x, y + r)
            )
              count++;
        return +(count / scale ** 2).toFixed(1);
      });
    },
    /**
     * How much of the silhouette round its raised shoulders has no ink on it,
     * for each scene (rig units): a line that begins past the torso's edge.
     */
    bareEdge() {
      return scenes.map((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        const { through, light } = seeThroughs(),
          near = roundJoint(rigs[i]),
          { width, height } = cell,
          r = Math.ceil(OUTLINE_WITHIN * scale);
        const solid = (x: number, y: number) => through(x, y) < 0.5;
        const inked = (x: number, y: number) => {
          for (let dy = -r; dy <= r; dy++)
            for (let dx = -r; dx <= r; dx++)
              if (
                Math.hypot(dx, dy) <= r &&
                through(x + dx, y + dy) < 0.1 &&
                light(x + dx, y + dy) < INK_LIGHT
              )
                return true;
          return false;
        };
        let count = 0;
        for (let y = r; y < height - r; y++)
          for (let x = r; x < width - r; x++)
            if (
              near(x, y) &&
              solid(x, y) &&
              !(
                solid(x - 1, y) &&
                solid(x + 1, y) &&
                solid(x, y - 1) &&
                solid(x, y + 1)
              ) &&
              !inked(x, y)
            )
              count++;
        return +(count / scale).toFixed(1);
      });
    },
    /**
     * The lines of its raised arms that stop short near their shoulders, for
     * each scene: where each does (rig units from the joint).
     */
    looseEnds() {
      return scenes.map((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        // A victory's sparks fly across the lines.
        rigs[i]["effects"].setVisible(false);
        const up = upArms(rigs[i]).map((arm) => rigs[i]["images"].get(arm)!),
          near = roundJoint(rigs[i]),
          { light, through } = seeThroughs(),
          whole = pixels();
        up.forEach((arm) => arm.setVisible(false));
        const armless = pixels();
        up.forEach((arm) => arm.setVisible(true));
        rigs[i]["effects"].setVisible(true);
        const ends = bluntEnds({
          ...cell,
          ink: (x, y) => through(x, y) < 0.1 && light(x, y) < INK_LIGHT,
          near: (x, y) =>
            near(x, y) && apart(whole, armless, y * cell.width + x) > HIDDEN,
          line: (CHAMPION_OUTLINE / 2) * scale,
        });
        return ends.map(({ x, y }) =>
          up.map((arm) => {
            const { tx, ty } = arm.getWorldTransformMatrix();
            return [x - tx, y - ty].map((d) => +(d / scale).toFixed(1));
          }),
        );
      });
    },
    /** A picture of each in turn, side by side. */
    picture() {
      const sheet = document.createElement("canvas");
      sheet.width = cell.width * columns;
      sheet.height = cell.height * rows;
      const c = sheet.getContext("2d")!;
      scenes.forEach((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        game.step(START, 0);
        c.drawImage(
          game.canvas,
          cell.width * (i % columns),
          cell.height * Math.floor(i / columns),
        );
      });
      return sheet.toDataURL();
    },
  };
}
