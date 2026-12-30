/** In the page: a clip, moment by moment. For film-clip.mts and
 *  film/picture-ends.mts. */
import { FRAME } from "../../../engine/camera";
import { FPS } from "../../../engine/scene";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { createStudio } from "../../../engine/studio";
import { tailSeen } from "../../../engine/tail-faults";
import { everyFace, threeEars } from "../../ep3/clips/clip-faults";
import { unnamedInClip } from "../../ep3/clips/named-faces";
import { withPaces } from "../../ep3/clips/paces";
import { nameCard } from "../../ep3/scenery/name-card";
import { facesOf } from "../../ep3/shots/shot";
import { createLake } from "../lake/lake";
import { createLakeStage } from "../lake-stage";
import { cutShot } from "../plan/cut";
import { createLakeProps } from "../props/lake-props";
import { hourIn, numberIn } from "../shots/shot";
import { CLIPS } from "./all";
import { isPaintedClip, type LakeClip, type PaintedClip } from "./clip";

const jpeg = (canvas: HTMLCanvasElement) =>
  canvas.toDataURL("image/jpeg", 0.92);
const NAME_CARD = "2";
async function openNameCard(fonts: FontUrls) {
  await loadFonts(fonts);
  const card = nameCard(4),
    { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    draw = await card.opens();
  return {
    seconds: card.seconds,
    frame(t: number) {
      draw(c, t);
      return { url: jpeg(canvas), faults: [] as string[] };
    },
  };
}
async function openClip(fonts: FontUrls, name: string, clip: LakeClip) {
  const { shot, faces = {}, moves, turns, rewrites } = clip,
    seconds = cutShot(name).lasts,
    props = await createLakeProps(),
    still = shot.staged(props),
    whoAt = (t: number) => moves(t, still, props).who,
    table = everyFace(facesOf(still.who), faces),
    unnamed = unnamedInClip(seconds, whoAt, table);
  if (unnamed.length) throw new Error(`Shot ${name}: ${unnamed.join("; ")}`);
  // (Somebody may come in later.)
  const cast = [
    ...new Set(
      Array.from({ length: Math.ceil(seconds * FPS) }, (_, i) =>
        whoAt(i / FPS),
      ).flatMap((who) => who.map(({ id }) => id)),
    ),
  ];
  const stages = await Promise.all(
    [hourIn(shot), ...(turns ? [turns.from] : [])].map((hour) =>
      createLakeStage(fonts, cast, {
        ...{
          lake: createLake(hour),
          number: numberIn(shot),
          faces: table,
          rewrites,
        },
      }),
    ),
  );
  let last: number | undefined;
  return {
    seconds,
    /** The picture at `t`, and what is wrong in it. */
    frame(t: number) {
      const { who: _, ...moved } = moves(t, still, props),
        who = withPaces(whoAt, t),
        { who: __, ...stays } = still,
        first = last === undefined,
        since = t - (last ?? t);
      last = t;
      const pictures = stages.map((stage) => {
        if (first) stage.actors.settle(who);
        stage.actors.studio.tails!.drawn.length = 0;
        const { canvas } = stage.picture(
          { ...{ ...stays, lens: shot.lens, ...moved }, actors: who },
          since,
        );
        stage.actors.goesOn(since);
        return canvas;
      });
      const [canvas, before] = pictures;
      if (before) {
        const c = canvas.getContext("2d")!;
        c.save();
        c.globalAlpha = 1 - turns!.k(t);
        c.drawImage(before, 0, 0);
        c.restore();
      }
      return {
        url: jpeg(canvas),
        faults: [
          ...threeEars(who),
          ...stages[0].actors.studio.tails!.drawn.flatMap((it) =>
            tailSeen(it).faults.map((fault) => `${it.who}'s tail: ${fault}`),
          ),
        ],
      };
    },
  };
}
async function openPainted(
  fonts: FontUrls,
  name: string,
  { shot, paints }: PaintedClip,
) {
  await loadFonts(fonts);
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
    studio = await createStudio([]),
    box = await studio.box(numberIn(shot));
  return {
    seconds: cutShot(name).lasts,
    frame(t: number) {
      paints(t, { c, box, hour: hourIn(shot) });
      return { url: jpeg(canvas), faults: [] as string[] };
    },
  };
}
/** A shot by its number. */
export async function openMoving(fonts: FontUrls, name: string) {
  if (name === NAME_CARD) return openNameCard(fonts);
  const clip = CLIPS.find((it) => String(it.shot.shot) === name);
  if (!clip)
    throw new Error(
      `No clip of shot ${name}: ${CLIPS.map((it) => it.shot.shot).join(", ")}`,
    );
  return isPaintedClip(clip)
    ? openPainted(fonts, name, clip)
    : openClip(fonts, name, clip);
}
