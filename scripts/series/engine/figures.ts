/**
 * The cast on the game's own live rigs, each in a cell of one canvas: the
 * scene then places, turns, lights and layers a cell like any picture. Time
 * is the film's, stepped a frame at a time, so a slow machine films the same
 * motion as a fast one.
 */
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { WORLD_ART } from "../../../packages/shared/src/world-art";
import {
  artOrigins,
  artWidths,
  moodKey,
  rigKey,
  type Part,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";
import {
  ENTRANCES,
  type MoveStage,
} from "../../../apps/client/src/animation/champion-moves";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import {
  loadRigTextures,
  setRigTextureScale,
} from "../../../apps/client/src/animation/rig-textures";
import {
  type ToldFace,
  faceName,
  isEverydayFace,
  isStoryMood,
  type Gaze,
} from "../../../apps/client/src/art/story-faces";
import type { AnyMood } from "../../../apps/client/src/creature-design";
import { facesOf, afraidFacesOf, plainFacesOf, type FaceTable } from "./faces";
import { afraidEyes, afraidKey, hasBrow } from "./afraid-eyes";
import { dimmingEyes, plainKey } from "./plain-eyes";
import { withClosedPaws } from "./closed-paws";
import { facesInLook, partsInLook, type Looks } from "./looks";
import { withPlainSide } from "./plain-side";
import { withRootedWings as withRootedGliders } from "./film-wings";
import { withRootedWings } from "./rooted-wings";
import { bareKey, bareTorsos } from "./bare-torsos";
import { sideEars } from "./side-ears";
import { filmTorsos, torsoKey, type TorsoWays } from "./film-torsos";
import { turnOf } from "./turned";
import { standFirm, type Firm } from "./stands-firm";
import type { Point } from "./arms";
import { heldForm } from "./held-mouths";
import type { MouthForm } from "./lip-shapes";
import type { SpokenMouth } from "./lip-sync";
import { speakingHeads, type SpeakingHeads } from "./speaking-heads";
import { resting } from "./mood-mouths";
import { talkingHeads, type Mouth, type TalkingHeads } from "./talking-heads";

export const CELL = { width: 1300, height: 1250, ground: 1100 } as const;
/** Room over a cell for one who gets taller: Cindrake's crest at twice its own
 *  height. Only a cast with such a one has it. */
const HEADROOM: Partial<Record<CharacterId, number>> = { cindrake: 400 };
/** Cell pixels per rig unit: a champion is about 85 units tall. */
export const CELL_SCALE = 11;
/** A film starts here on the rigs' own clock, never at 0. */
const START_MS = 5000;

/** What a figure does in one frame. */
export interface FigurePose extends TorsoWays {
  facing: Facing;
  mood: AnyMood;
  /** Where its eyes look, as the viewer sees it, if not where its face does. */
  gaze?: Gaze;
  /** Its eyes don't sparkle (engine/plain-eyes.ts). */
  plain?: number;
  /** Its brows are drawn up in the middle (engine/afraid-eyes.ts). */
  afraid?: boolean;
  /** Its mouth: one that rests, one that says a line, or its own as the game
   *  draws it. */
  mouth: Mouth | SpokenMouth | "own";
  /** Only these parts of it: the rest is hidden behind something. */
  only?: readonly Part[];
  /** It stands or sits on the floor: breath and weight move nothing of it there
   *  (engine/stands-firm.ts). */
  firm?: Firm;
  /** How big its far ear or horn is from the side, against the game's: behind
   *  a flame it may stand in a gap, a crumb. */
  farEar?: number;
  /** Its body, on the rig's own stage: called once a frame. */
  act: (stage: MoveStage) => void;
}

const ANGLE: Record<Facing, number> = {
  down: Math.PI / 2,
  up: -Math.PI / 2,
  left: Math.PI,
  right: 0,
};
/** The views that show a face. */
const VIEWS = ["down", "left", "right"] as const;
/** One's parts as the film has them: the game's, but for what only shows when
 *  a scene bends its arms and legs. */
const filmParts = (id: CharacterId, looks?: Looks): RigAsset[] => [
  ...[withClosedPaws, withRootedWings, withPlainSide, withRootedGliders].reduce(
    (parts: readonly RigAsset[], change) => change(parts),
    partsInLook(id, looks?.[id]),
  ),
];
/** What hangs round a neck, and over the shoulders. */
const NECKWEAR: readonly Part[] = ["scarf", "shoulder"];
/** What a head carries on parts of their own. */
const CARRIED: readonly Part[] = ["eyes", "ears", "earFar", "flame", "hat"];
/**
 * The torso of the three, in rig units from its own joint, as the game draws
 * it (measured on its pictures): from the front, and from the side toward its
 * back and its belly.
 */
export const TORSO = {
  front: { over: 7.9, under: 16.6, back: 13.1, belly: 13.1 },
  side: { over: 7.9, under: 16.4, back: 12.6, belly: 11.5 },
} as const;
/** Where a torso is, in rig units from its figure's foot: the middle of its
 *  bottom, how high it is from there, how far its back and its belly are from
 *  that middle, and how far it leans. */
export interface Torso {
  bottom: { x: number; y: number };
  high: number;
  back: number;
  belly: number;
  turn: number;
}
/** How far a head's picture may sit off its neck, in rig units. */
const OFF_NECK = 0.01;
/**
 * The rig hangs eyes, ears and headwear on the neck's own line: it follows a
 * head that turns or sinks, never one pushed aside, which would leave its
 * face behind. So nobody may push one: lean the body, or see over-the-lid.ts.
 */
function keepsItsFace(
  id: CharacterId,
  facing: Facing,
  images: Map<Part, Phaser.GameObjects.Image>,
) {
  const head = images.get("head")!,
    body = images.get("body")!;
  // (Side on, all of it turns with the body about the body's joint.)
  const turn = facing === "down" ? 0 : body.rotation,
    aside =
      (head.x - body.x) * Math.cos(turn) + (head.y - body.y) * Math.sin(turn);
  if (Math.abs(aside) > OFF_NECK)
    throw new Error(
      `${id}, ${facing}: its head is ${aside.toFixed(2)} off its neck, and its face stays behind`,
    );
}
/** The game's rig blinks by chance too, and keeps its eyes shut when a frame
 *  is asked for from before its last blink. In a film the actor says when. */
const blinksWhenTold = (rig: FighterRig) =>
  Object.assign(rig, { blinkAt: Infinity, blinkUntil: 0 });
/** All of the film is one long move to the rig, and a seat breathes by how long
 *  that has lasted: from the film's start, not from the first frame a page
 *  happens to draw, or two pages' stretches meet with a jerk
 *  (check-stretches.mts). */
const movesFromTheStart = (rig: FighterRig) =>
  Object.assign(rig.controller, { state: "wave", started: START_MS });
/** The same luck in every take, so a part filmed again matches the rest. */
function seedRandom(seed = 1) {
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export async function createFigures(
  cast: readonly CharacterId[],
  faces?: FaceTable,
  looks?: Looks,
) {
  const headroom = Math.max(0, ...cast.map((id) => HEADROOM[id] ?? 0)),
    height = CELL.height + headroom,
    ground = CELL.ground + headroom;
  const rigs = new Map<CharacterId, FighterRig>();
  const partsOf = new Map(cast.map((id) => [id, filmParts(id, looks)]));
  const mouths = new Map<CharacterId, TalkingHeads>();
  const speakers = new Map<CharacterId, SpeakingHeads>();
  const poses = new Map<CharacterId, FigurePose>();
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  class Cells extends Phaser.Scene {
    preload() {
      // Art units are half a rig unit on the rig, so this is one to one.
      setRigTextureScale(this, CELL_SCALE / 2);
      for (const id of cast) {
        const own = partsOf.get(id)!;
        const talking = talkingHeads(id, own, looks?.[id]);
        mouths.set(id, talking);
        speakers.set(id, speakingHeads(talking.bare));
        const torsos = [...filmTorsos(own), ...bareTorsos(own)];
        const told = VIEWS.flatMap((view) =>
          facesInLook(id, looks?.[id], view, facesOf(faces, id)),
        );
        const eyesOf = (which: readonly ToldFace[]) => {
          const keys = VIEWS.flatMap((view) =>
            which.map(({ mood, gaze }) => moodKey(id, view, mood, "", gaze)),
          );
          return told.filter(({ key }) => keys.includes(key));
        };
        const changed = [
          ...eyesOf(plainFacesOf(faces, id)).flatMap(dimmingEyes),
          ...eyesOf(afraidFacesOf(faces, id)).filter(hasBrow).map(afraidEyes),
        ];
        for (const own of [...talking.heads, ...torsos, ...changed]) {
          artWidths.set(own.key, own.width);
          artOrigins.set(own.key, [own.originX, own.originY]);
        }
        loadRigTextures(this, [
          ...own,
          ...torsos,
          ...talking.heads,
          ...told,
          ...changed,
        ]);
      }
    }
    create() {
      seedRandom();
      this.time.now = START_MS;
      for (const id of cast) {
        const rig = new FighterRig(this, id, partsOf.get(id)!);
        rig.root.setScale(CELL_SCALE);
        movesFromTheStart(rig);
        rigs.set(id, rig);
        // The rig plays its "wave" from this table: here, whatever the film
        // asks of it this frame.
        ENTRANCES[id] = (stage) => poses.get(id)?.act(stage);
      }
      ready();
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: CELL.width * cast.length,
    height,
    transparent: true,
    scene: [Cells],
    banner: false,
    audio: { noAudio: true },
  });
  await loaded;
  game.loop.sleep();
  seedRandom();

  const imagesOf = (id: CharacterId) =>
    (
      rigs.get(id)! as unknown as {
        images: Map<Part, Phaser.GameObjects.Image>;
      }
    ).images;
  const textures = () => game.textures;
  const ears = new Map(
    cast.map((id) => [id, sideEars(game.textures, partsOf.get(id)!)]),
  );
  /** From the side each ear folds about its own root (side-ears.ts). */
  const layEarsBack = (id: CharacterId) => {
    const images = imagesOf(id);
    ears.get(id)?.fold(images.get("earFar")!, images.get("head")!);
  };
  /** What the rigs draw besides their parts: sparks, glints, trails. */
  const extras = () => {
    const parts = new Set<Phaser.GameObjects.GameObject>(
      cast.flatMap((id) => [...imagesOf(id).values()]),
    );
    const found: (Phaser.GameObjects.GameObject & { visible: boolean })[] = [];
    const walk = (list: Phaser.GameObjects.GameObject[]) => {
      for (const it of list) {
        if (it instanceof Phaser.GameObjects.Container) walk(it.list);
        else if (!parts.has(it) && "visible" in it && it.visible)
          found.push(it as (typeof found)[number]);
      }
    };
    walk(game.scene.scenes[0].children.list);
    return found;
  };
  let neckwearOff = false;
  const isOff = (part: Part) => neckwearOff && NECKWEAR.includes(part);
  /**
   * Runs the scene to `now` with some parts out of sight, and without the
   * rigs' own sparks and glints: those come and go by chance, and a scene
   * lights and draws what it needs itself.
   */
  const drawWithout = (
    hides: (id: CharacterId, part: Part) => boolean,
    now: number,
    delta: number,
  ) => {
    const hidden: Phaser.GameObjects.Image[] = [];
    for (const id of cast)
      for (const [part, image] of imagesOf(id))
        if (image.visible && (isOff(part) || hides(id, part))) {
          image.setVisible(false);
          hidden.push(image);
        }
    const sparks = extras();
    for (const it of sparks) it.visible = false;
    game.step(now, delta);
    for (const it of sparks) it.visible = true;
    for (const image of hidden) image.setVisible(true);
  };
  /** A part's frame, and how large its edges are in the game's own drawing,
   *  which is as wide as its art says, before any squash. */
  const frameOf = (id: CharacterId, part: Part) => {
    const image = imagesOf(id).get(part)!;
    return {
      m: image.getWorldTransformMatrix(),
      rest: (artWidths.get(image.texture.key)! * CELL_SCALE) / 2 / image.width,
    };
  };
  /** How much wider and higher than the game's own drawing a part is now. */
  const stretched = (id: CharacterId, part: Part) => {
    const { m, rest } = frameOf(id, part);
    return {
      wide: Math.hypot(m.a, m.b) / rest,
      high: Math.hypot(m.c, m.d) / rest,
    };
  };
  /** The head's picture with the mouth it makes in that pose. */
  const headWith = (id: CharacterId, pose: FigurePose) => {
    const { facing } = pose,
      // (Whoever is afraid holds its mouth so, whatever its eyes do.)
      mood = pose.afraid ? "worried" : pose.mood;
    const speak = (form: MouthForm) =>
      speakers.get(id)!.speak(textures(), id, facing, form);
    if (typeof pose.mouth !== "string") return speak(pose.mouth.form);
    const mouth = resting(pose.mouth, mood);
    if (mouth === "own") return rigKey(id, facing, "head");
    const held = heldForm(mouth, { facing, mood });
    return held ? speak(held) : mouths.get(id)!.keyOf(facing, mouth);
  };
  const unseen = (id: CharacterId, part: Part) =>
    poses.get(id)!.only?.includes(part) === false;
  /** What puts the parts back that were held on the floor. */
  const letGo = new Map<CharacterId, () => void>();
  function holdFirm(id: CharacterId, put: Point & { scale: number }) {
    const { facing, firm } = poses.get(id)!;
    if (!firm) return;
    const images = imagesOf(id),
      key = rigKey(id, facing, "body"),
      drawn = partsOf.get(id)!.find((it) => it.key === key);
    if (!drawn) throw new Error(`${id} has no torso named "${key}"`);
    const across = facing === "left" || facing === "right";
    letGo.set(
      id,
      standFirm(
        {
          ...{ root: rigs.get(id)!.root, body: images.get("body")!, put },
          legs: [images.get("legL")!, images.get("legR")!],
          ...{ carried: facing !== "down", over: WORLD_ART.fighterFeet },
          torso: {
            joint: { x: drawn.x, y: drawn.y },
            under: TORSO[across ? "side" : "front"].under,
          },
        },
        firm,
      ),
    );
  }
  let shown = 0;
  return {
    canvas: game.canvas,
    /** The costume it wears in this film, if any. */
    lookOf: (id: CharacterId) => looks?.[id],
    /** Where a figure's cell is on the canvas. */
    cellOf: (id: CharacterId) => ({
      x: cast.indexOf(id) * CELL.width,
      y: 0,
      ...{ width: CELL.width, height, ground },
    }),
    /** Pose the whole cast at `t` seconds of the rigs' clock, unseen. */
    pose(t: number, at: (id: CharacterId) => FigurePose) {
      const now = START_MS + t * 1000;
      cast.forEach((id, i) => {
        const pose = at(id),
          turns = poses.get(id)?.facing !== pose.facing;
        poses.set(id, pose);
        letGo.get(id)?.();
        letGo.delete(id);
        const rig = rigs.get(id)!,
          put = {
            x: CELL.width * (i + 0.5),
            y: ground - WORLD_ART.fighterFeet * CELL_SCALE,
            scale: CELL_SCALE,
          };
        rig.root.setScale(CELL_SCALE);
        blinksWhenTold(rig);
        const render = (now: number) =>
          rig.render(
            {
              hp: CHARACTERS[id].health,
              speed: 0,
              angle: ANGLE[pose.facing],
              dash: false,
              jump: false,
              greet: true,
              mood: pose.mood,
              gaze: pose.gaze,
              // (True would play the plain wave in place of the film's acting.)
              noEffects: false,
            },
            put.x,
            put.y,
            now,
          );
        // A rig eases its parts on from where they were. When it turns, its
        // arms start from rest instead, not from how they were on the side it
        // showed before; and that first frame is not for the picture.
        if (turns) {
          for (const arm of ["armL", "armR"] as const)
            imagesOf(id).get(arm)?.setRotation(0);
          render(now - 1);
        }
        render(now);
        layEarsBack(id);
        // (The rig scales it anew in every picture.)
        if (pose.farEar !== undefined) {
          const far = imagesOf(id).get("earFar")!;
          far.setScale(far.scaleX * pose.farEar, far.scaleY * pose.farEar);
        }
        keepsItsFace(id, pose.facing, imagesOf(id));
        holdFirm(id, put);
        const torso = rigKey(id, pose.facing, "body");
        imagesOf(id).get("body")!.setTexture(torsoKey(torso, pose));
        if (pose.facing === "up") return;
        if (!isEverydayFace(pose)) {
          const eyes = moodKey(id, pose.facing, pose.mood, "", pose.gaze);
          if (!textures().exists(eyes))
            throw new Error(
              `${id} has no face "${faceName(pose)}": the scene's table must name it`,
            );
          // (Shut for a blink, they are another picture.)
          const open = imagesOf(id).get("eyes")!;
          if (pose.plain && open.texture.key === eyes)
            open.setTexture(plainKey(eyes, pose.plain));
          else if (pose.afraid && open.texture.key === eyes) {
            if (!textures().exists(afraidKey(eyes)))
              throw new Error(`${eyes}: no brow to raise, or not in the table`);
            open.setTexture(afraidKey(eyes));
          }
          // (Its head has come with its own mouth.)
          if (pose.mouth === "own" && isStoryMood(pose.mood)) return;
        }
        const head = headWith(id, pose);
        if (head && textures().exists(head))
          imagesOf(id).get("head")!.setTexture(head);
      });
    },
    /** Pose the whole cast at `t` seconds and draw it. */
    draw(t: number, at: (id: CharacterId) => FigurePose) {
      const now = START_MS + t * 1000;
      this.pose(t, at);
      drawWithout(unseen, now, Math.max(0, now - shown));
      shown = now;
    },
    /**
     * Where all that a head carries sits on it, in the head's own frame:
     * across and up from its joint in rig units, and how far it has turned.
     */
    onHead(id: CharacterId) {
      const images = imagesOf(id),
        head = images.get("head")!.getWorldTransformMatrix(),
        // As drawn: a squash of the body has been taken off the head by now.
        neck = { x: head.tx, y: head.ty, turn: turnOf(head) },
        cos = Math.cos(neck.turn) / CELL_SCALE,
        sin = Math.sin(neck.turn) / CELL_SCALE;
      return CARRIED.flatMap((part) => {
        const image = images.get(part);
        if (!image) return [];
        const at = image.getWorldTransformMatrix();
        const x = at.tx - neck.x,
          y = at.ty - neck.y;
        return {
          part,
          across: x * cos + y * sin,
          up: x * sin - y * cos,
          turn: turnOf(at) - neck.turn,
          // (A lid that has come down is an arc turned over: below 0.)
          high: image.scaleY,
        };
      });
    },
    /** Where a part turns, in rig units from its figure's foot, and how far. */
    joint(id: CharacterId, part: Part) {
      const image = imagesOf(id).get(part);
      if (!image) throw new Error(`${id} has no ${part}`);
      const m = image.getWorldTransformMatrix();
      return {
        x: (m.tx - CELL.width * (cast.indexOf(id) + 0.5)) / CELL_SCALE,
        y: (m.ty - ground) / CELL_SCALE,
        turn: turnOf(m),
      };
    },
    /** The spot of a part that is `long` rig units down from where it turns, in
     *  its own drawing: the sole of a leg. In rig units from its figure's foot. */
    downFrom(id: CharacterId, part: Part, long: number): Point {
      const { x, y } = this.joint(id, part),
        { m, rest } = frameOf(id, part);
      return { x: x + (m.c / rest) * long, y: y + (m.d / rest) * long };
    },
    /** Where every part of it that shows turns just now, by its name. */
    joints(id: CharacterId) {
      const showing = [...imagesOf(id)].filter(([, image]) => image.visible);
      return showing.map(([part]) => ({ part, ...this.joint(id, part) }));
    },
    /** Its torso just now. */
    torso(id: CharacterId): Torso {
      const { x, y, turn } = this.joint(id, "body"),
        { wide, high } = stretched(id, "body"),
        facing = poses.get(id)!.facing,
        { over, under, back, belly } =
          TORSO[facing === "left" || facing === "right" ? "side" : "front"];
      return {
        bottom: {
          x: x - Math.sin(turn) * under * high,
          y: y + Math.cos(turn) * under * high,
        },
        high: (over + under) * high,
        back: back * wide,
        belly: belly * wide,
        turn,
      };
    },
    stretched,
    /** Draw again all that stands, after `drawOnly`. */
    drawAgain() {
      drawWithout(unseen, shown, 0);
    },
    /** Draw again what stands, with only these parts: the eyes in the dark.
     *  `asPosed` leaves out what the pose leaves out. */
    drawOnly(parts: readonly Part[], { asPosed = false } = {}) {
      drawWithout(
        (id, part) => !parts.includes(part) || (asPosed && unseen(id, part)),
        shown,
        0,
      );
    },
    /** Draw every torso alone; `bare` without its belly, of those seen from the
     *  side. */
    drawTorsos({ bare = false } = {}) {
      const own = cast.flatMap((id) => {
        const image = imagesOf(id).get("body")!,
          { key } = image.texture;
        if (!bare || !textures().exists(bareKey(key))) return [];
        image.setTexture(bareKey(key));
        return [{ image, key }];
      });
      this.drawOnly(["body"], { asPosed: true });
      for (const { image, key } of own) image.setTexture(key);
    },
    /** Take off what hangs round every neck, or put it on again: no root of an
     *  arm may need it (HANDOVER.md, "Under the scarf"). */
    bareNecks: (bare: boolean) => void (neckwearOff = bare),
    necksAreBare: () => neckwearOff,
    /** Whether its torso has no line up its sides just now. */
    torsoIsOpen: (id: CharacterId) =>
      !!poses.get(id)!.open && poses.get(id)!.facing === "down",
    /** Which way it faces just now. */
    facing: (id: CharacterId) => poses.get(id)!.facing,
    /** Its parts from back to front, as the rig lays them just now. */
    order(id: CharacterId): Part[] {
      const list = rigs.get(id)!.root.list;
      return [...imagesOf(id)]
        .sort(([, a], [, b]) => list.indexOf(a) - list.indexOf(b))
        .map(([part]) => part);
    },
    /** Whether that part of the rig is in its picture now. */
    shows: (id: CharacterId, part: Part) => !unseen(id, part),
    /** The rig's own arms that show now, and how long each is drawn: against
     *  the picture's own size, whatever that is. */
    armsShown(id: CharacterId) {
      return (["armL", "armR"] as const).flatMap((arm) => {
        const image = imagesOf(id).get(arm);
        if (!image?.visible || unseen(id, arm)) return [];
        const m = image.getWorldTransformMatrix();
        return [{ arm, scale: Math.max(m.scaleX, m.scaleY) * image.height }];
      });
    },
  };
}
export type Figures = Awaited<ReturnType<typeof createFigures>>;
