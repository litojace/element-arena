/**
 * The film: whichever scene is on, drawn on its own clock, and the words on
 * top. The cast's rigs ease from pose to pose, so at a cut, or when a frame
 * is asked for out of turn, they run up to it unseen first.
 */
import type { CharacterId } from "@arena/shared";
import { SAFE, drawCaptions, type Caption } from "./captions";
import { drawConstructions } from "./construction";
import { partAt, type Episode } from "./episode";
import type { FigurePose } from "./figures";
import { loadFonts, type FontUrls } from "./fonts";
import { measureBand } from "./measure-band";
import { measureBuild } from "./measure-build";
import { armSpots, measureLines } from "./measure-tremble";
import { changesIfLaid, type LaidLimb } from "./limb-layers";
import { measureOrder } from "./measure-order";
import { measureEnds } from "./hidden-ends";
import { measureRoots } from "./measure-roots";
import { layPicture } from "./laid-things";
import { measureStands } from "./measure-stands";
import { measureThings } from "./measure-things";
import { watchPut } from "./paint";
import { cameraAt } from "./camera";
import { feetOf } from "./measure-steps";
import { FPS } from "./scene";
import { captionFrom, piecesOf } from "./speech";
import type { SceneFilm, ScenePicture } from "./stage";
import { measureSubjects } from "./subjects";
import { hasTail } from "./tail-art";
import { tailSeen } from "./tail-faults";
import { createTails } from "./tails";
import { measureTips } from "./tip-lights";
import { overlapsOf } from "./over-each-other";
import { layersOf, watchLayers } from "./watched-layers";
import { createStudio } from "./studio";

/** Where a line's words stand, unless it says otherwise. */
const CAPTION_Y = SAFE.top;
/** Whoever is not in the scene just stands, unseen. */
const ELSEWHERE: FigurePose = {
  facing: "down",
  mood: "normal",
  mouth: "own",
  act: () => {},
};
/** Frames a rig needs to come to rest in a new pose. */
const RUN_UP = 45;

/** Where each font the film writes in is served. */
/** An episode's page module gives these: its script and, part by part, the
 *  scene that draws it. */
export interface EpisodeFilm {
  episode: Episode;
  scenes: readonly SceneFilm[];
}

export async function createFilm(fonts: FontUrls, film: EpisodeFilm) {
  await loadFonts(fonts);
  const { script, parts } = film.episode;
  const studio = await createStudio(script.cast, script.faces);
  studio.tails = await createTails(script.cast.filter(hasTail));
  const { canvas, c, figures } = studio;
  const opened = new Map<number, Promise<ScenePicture>>();
  const sceneOf = (index: number) => {
    let scene = opened.get(index);
    if (!scene) opened.set(index, (scene = film.scenes[index].open(studio)));
    return scene;
  };
  const poseIn = (index: number, scene: ScenePicture) => {
    const { cast } = film.scenes[index].script;
    return (t: number, id: CharacterId) =>
      cast.includes(id) ? scene.poseAt(t, id) : ELSEWHERE;
  };
  const captions: Caption[] = [
    ...script.lines.map((l) => ({
      text: l.text,
      from: captionFrom(l),
      to: l.until,
      x: l.captionX,
      y: l.captionY ?? CAPTION_Y,
      pieces: piecesOf(l).map(({ text, at }) => ({
        text,
        from: at ? l.at + at : captionFrom(l),
      })),
    })),
    ...script.soundWords,
  ];
  /** Half a frame: a cut belongs to the frame that is nearest. */
  const SAME = 0.5 / FPS;
  const cutBefore = (t: number) =>
    Math.max(0, ...(script.cuts ?? []).filter((cut) => cut <= t + SAME));
  let last = -Infinity;

  /** The scene on at `t`, with its cast brought to where it is then. */
  async function comeTo(t: number) {
    const { index, local: at } = partAt(parts, t);
    const scene = await sceneOf(index);
    const poseAt = poseIn(index, scene);
    const cut = cutBefore(t);
    const here = Math.abs(t - last) < SAME,
      next = Math.abs(t - last - 1 / FPS) < SAME && cut < last + SAME;
    if (!here && !next)
      for (let i = RUN_UP; i > 0; i--) {
        const clock = t - i / FPS,
          // (In a shot that goes on over two scenes, still in the first.)
          then = partAt(parts, Math.max(clock, cut)),
          poseThen = poseIn(then.index, await sceneOf(then.index));
        figures.pose(clock - parts[index].breathLate, (id) =>
          poseThen(then.local, id),
        );
      }
    last = t;
    return {
      ...{ index, scene, at },
      breath: t - parts[index].breathLate,
      poseAt: (id: CharacterId) => poseAt(at, id),
    };
  }
  /** Draws the frame at `t` seconds. */
  async function draw(t: number) {
    const { index, scene, at, breath, poseAt } = await comeTo(t);
    studio.softLegs = !!parts[index].softLegs;
    figures.draw(breath, poseAt);
    studio.armsDrawn.length = 0;
    if (studio.tails) studio.tails.drawn.length = 0;
    studio.limbsDrawn.length = 0;
    studio.limbsLaid.length = 0;
    studio.legLines.length = 0;
    studio.goggles.length = 0;
    studio.lidsDrawn.length = 0;
    studio.stacked.length = 0;
    studio.tips.length = 0;
    if (studio.built) studio.built = [];
    c.globalAlpha = 1;
    c.imageSmoothingQuality = "high";
    studio.now = at;
    scene.draw(at);
    if (studio.built) drawConstructions(studio, studio.built);
    drawCaptions(c, t, captions);
  }
  /** From now on, how each figure is built is drawn over it. */
  const showConstruction = () => void (studio.built = []);
  /** From now on nobody wears anything round the neck: each arm's root shows. */
  const bareNecks = () => figures.bareNecks(true);
  /** From now on, each end that must be hidden is marked. */
  const showEnds = () => void (studio.ends = []);
  /** Where each one's face parts sit on its head at `t`, nothing drawn. */
  async function faces(t: number) {
    const { breath, poseAt } = await comeTo(t);
    figures.pose(breath, poseAt);
    return script.cast.map((id) => ({
      id,
      facing: poseAt(id).facing,
      eyes: figures.eyesOf(id),
      parts: figures.onHead(id),
    }));
  }
  /** Where each part of each one turns at `t`, nothing drawn. */
  async function joints(t: number) {
    const { index, breath, poseAt } = await comeTo(t);
    figures.pose(breath, poseAt);
    return film.scenes[index].script.cast.flatMap((id) =>
      figures.joints(id).map((joint) => ({ id, ...joint })),
    );
  }
  /** Every arm in the frame at `t`: those the scene bent, and the rigs' own. */
  async function arms(t: number) {
    await draw(t);
    const { scene, at, poseAt } = await comeTo(t);
    const inPicture = new Set(scene.castAt(at));
    return {
      bent: [...studio.armsDrawn],
      limbs: [...studio.limbsDrawn],
      own: script.cast
        .filter((id) => inPicture.has(id))
        .flatMap((id) =>
          figures
            .armsShown(id)
            .map((it) => ({ ...it, id, facing: poseAt(id).facing })),
        ),
    };
  }
  /** Where the band ends, of goggles that a scene lays itself, at `t`. */
  async function bands(t: number) {
    await draw(t);
    return studio.goggles.map((it) => measureBand(studio, it));
  }
  /** How far the lid of each box is up at `t`. */
  async function lids(t: number) {
    await draw(t);
    return [...studio.lidsDrawn];
  }
  /** Whether each arm and leg in the frame at `t` is where it belongs, and who
   *  stands before whom. */
  async function order(t: number) {
    studio.built = [];
    await draw(t);
    const { built } = studio;
    studio.built = undefined;
    const stacked = [...studio.stacked];
    return { limbs: await measureOrder(studio, built), stacked };
  }
  /** Whether each arm in the frame at `t` comes from a body. */
  async function roots(t: number) {
    studio.built = [];
    await draw(t);
    const { built } = studio;
    studio.built = undefined;
    return measureRoots(studio, built, () => draw(t));
  }
  /** How each limb in the frame at `t` lies: behind what, and before what. */
  async function layers(t: number) {
    await draw(t);
    return [...studio.limbsLaid];
  }
  /** The line round each soft leg in the frame at `t`. */
  async function legLines(t: number) {
    await draw(t);
    return [...studio.legLines];
  }
  /** How many points of the frame at `t` change if one is laid as asked. */
  const layChanges = (t: number, asked: LaidLimb) =>
    changesIfLaid(studio, asked, () => draw(t));
  /** The ends in the frame at `t` that must be hidden, and what shows. */
  const ends = (t: number) => measureEnds(studio, () => draw(t));
  /** What the frame at `t` may be about, and how much of each is seen. */
  const subjects = (t: number) => measureSubjects(studio, () => draw(t));
  /** What each tail that bends does wrong at `t`, and where its tip is. */
  async function tails(t: number) {
    await draw(t);
    return (studio.tails?.drawn ?? []).map(tailSeen);
  }
  /** How bright what burns at each tail's tip is at `t`. */
  async function lights(t: number) {
    await draw(t);
    return measureTips(studio);
  }
  /** Every soft shade laid on the ground in the frame at `t`. */
  async function shades(t: number) {
    studio.shades.laid = [];
    await draw(t);
    const { laid } = studio.shades;
    studio.shades.laid = undefined;
    return laid;
  }
  /** What lies over what in the frame at `t`. */
  async function over(t: number) {
    watchLayers(c);
    await draw(t);
    return overlapsOf(layersOf(c));
  }
  /** Where each thing of the frame at `t` is in the picture, by its corners. */
  async function things(t: number) {
    studio.laid = [];
    watchPut((on, picture) => on === c && layPicture(studio, picture));
    try {
      await draw(t);
      return studio.laid;
    } finally {
      watchPut();
      studio.laid = undefined;
    }
  }
  /** How far what lies on somebody's head reaches into it at `t`. */
  async function rests(t: number) {
    studio.rests = [];
    await draw(t);
    const { rests } = studio;
    studio.rests = undefined;
    return rests;
  }
  /** Whose ears and horns are off their heads at `t`, and how far they fold. */
  async function ears(t: number) {
    studio.ears = [];
    await draw(t);
    const { ears } = studio;
    studio.ears = undefined;
    return ears;
  }
  /** Whoever is on the ground at `t`, and where each foot is on it. */
  async function steps(t: number) {
    studio.built = [];
    await draw(t);
    const { built } = studio;
    studio.built = undefined;
    return built.map(({ p }) => feetOf(studio, p));
  }
  /** How everybody in the frame at `t` is built. */
  async function build(t: number) {
    studio.built = [];
    await draw(t);
    const { built } = studio;
    studio.built = undefined;
    return measureBuild(studio, built);
  }
  /** How everybody in the frame at `t` holds themselves, and how its things
   *  lie. */
  async function stands(t: number) {
    studio.built = [];
    studio.laid = [];
    watchPut((on, picture) => on === c && layPicture(studio, picture));
    try {
      await draw(t);
    } finally {
      watchPut();
    }
    const { built, laid } = studio;
    studio.built = undefined;
    studio.laid = undefined;
    const { index, local } = partAt(parts, t),
      { camera } = film.scenes[index].script;
    return [
      ...measureStands(studio, built),
      ...measureThings(
        laid,
        camera.length ? cameraAt(local, camera) : undefined,
      ),
    ];
  }
  /** Where the lines of everybody in the frame at `t` are. */
  async function lines(t: number) {
    studio.built = [];
    await draw(t);
    const { built } = studio;
    studio.built = undefined;
    const limbs = armSpots(built, studio);
    return [...measureLines(studio, built), ...limbs];
  }
  return {
    ...{
      canvas,
      draw,
      lines,
      stands,
      faces,
      joints,
      bands,
      lids,
      arms,
      order,
      layers,
      legLines,
      changesIfLaid: layChanges,
      roots,
      ends,
      subjects,
      rests,
      ears,
      steps,
      tails,
      lights,
      shades,
      over,
      things,
      build,
      showConstruction,
      bareNecks,
      showEnds,
    },
    seconds: script.seconds,
  };
}
