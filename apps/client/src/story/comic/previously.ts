/**
 * "Previously": the page that opens a chapter after the first, a panel of
 * an earlier comic as it ended, still, under one line of the narrator's
 * (docs/story/02-chapters.md on claude/story-design). The panel is read
 * from its own chapter's data, so it is always the one players saw.
 */
import type { MessageKey } from "../../i18n";
import type {
  CameraShot,
  Comic,
  ComicActor,
  ComicPage,
  ComicPanel,
  ComicProp,
} from "./comic-types";
import { actsAtRest } from "./acting/acts";
import { withActing } from "./acting/sheets";
import type { ComicCue } from "./cues";
import {
  alphaAt,
  cameraOf,
  finalFacing,
  finalGaze,
  finalMood,
  finalPose,
  inHand,
  wayAt,
} from "./comic-timing";

export interface Recap {
  /** The page's own id, in a comic that looks back more than once. */
  id?: string;
  /** What happened and what is open, in the narrator's voice. */
  caption: MessageKey;
  /** More lines under it, two at most, each once the last is read. */
  then?: readonly MessageKey[];
  /** One quiet sound under it, if any. */
  cue?: ComicCue;
  /** Which panel of the page, if it has more than one. */
  panel?: number;
  /** The words written on a thing in it stay (the royal order's). */
  written?: true;
  /** A picture of the panel that would hang under the caption: left out. */
  without?: string;
  /** The same place with another sky, if its lines would lie on the moon. */
  backdrop?: ComicPanel["backdrop"];
  /** Where it looks, if its lines would lie on something where it ended. */
  camera?: CameraShot;
}

const MS = 3000;
const CAPTION_AT = 800;
/** From one line of the narrator's to the next. */
const LINE_MS = 1800;

/**
 * A figure as its panel left it: its last pose and face, looking its last
 * way, where its legs took it. All that it is stays (a field added later
 * too); what moves it in its panel, and the "You" tag, go.
 */
function ended(actor: ComicActor): ComicActor {
  const {
    beats,
    holds,
    moods,
    gazes,
    walkIn,
    rise,
    fall,
    stillComes,
    tag,
    crest,
    bears,
    acts,
    ...rest
  } = actor;
  const { has, begins, legs, turns, comes, leaves, asleep, ...stays } = rest;
  const { x, up } = wayAt(actor, Infinity);
  const { spot } = actor;
  return {
    ...stays,
    has: has && inHand(has) ? { ...has, from: undefined } : undefined,
    pose: finalPose(actor),
    mood: finalMood(actor),
    gaze: finalGaze(actor),
    facing: finalFacing(actor),
    spot: { ...spot, x: spot.x + x, bottom: spot.bottom + up },
    asleep: asleep && true,
    crest: crest && { lean: crest.lean },
    bears: bears && {},
    acts: actsAtRest(acts),
    // (A chapter later: only chapter 3's own pages throw a shape.)
    onlySoft: true,
  };
}

/** Whether it is still in the panel at its end: it may have left. */
const stayed = (actor: ComicActor) => alphaAt(actor, Infinity) > 0;

/** Whether a thing is still there at its panel's end: it may have faded. */
const lasted = (prop: ComicProp) =>
  !("picture" in prop) || prop.until === undefined;

/** A thing in the panel at rest; what is written on it goes, or was there
 *  all along. */
function atRest(prop: ComicProp, written: boolean): ComicProp {
  if (!("picture" in prop)) return prop;
  const { picture, spot, tilt, soft, front } = prop;
  const words = written && prop.words && { ...prop.words, at: 0 };
  return { picture, spot, tilt, soft, front, ...(words && { words }) };
}

/** `panel` as it ended: nothing said, no lettering, no sound, nothing moving. */
function memoryOf(
  panel: ComicPanel,
  recap: Pick<Recap, "written" | "without" | "backdrop" | "camera">,
): ComicPanel {
  const { written, without, backdrop = panel.backdrop } = recap;
  const { element } = panel;
  const to = recap.camera ?? cameraOf(panel).to;
  return {
    backdrop,
    element,
    memory: true,
    width: 1,
    ms: MS,
    camera: { from: to, to, ms: MS },
    props: panel.props
      ?.filter(lasted)
      .filter((prop) => !("picture" in prop) || prop.picture !== without)
      .map((prop) => atRest(prop, written === true)),
    actors: panel.actors.filter(stayed).map(ended),
  };
}

export function previously(
  comic: Comic,
  page: string,
  recap: Recap,
): ComicPage {
  const panel = withActing(comic).pages.find((p) => p.id === page)?.panels[
    recap.panel ?? 0
  ];
  if (!panel)
    throw new Error(
      `previously: ${comic.id} has no panel ${recap.panel ?? 0} on a page "${page}"`,
    );
  const { without } = recap;
  if (
    without &&
    !panel.props?.some((p) => "picture" in p && p.picture === without)
  )
    throw new Error(
      `previously: ${comic.id}'s page "${page}" has no picture "${without}" to leave out`,
    );
  return {
    id: recap.id ?? "previously",
    panels: [
      {
        ...memoryOf(panel, recap),
        caption: recap.caption,
        captionAt: CAPTION_AT,
        captionThen: recap.then?.map((line, i) => ({
          line,
          at: CAPTION_AT + (i + 1) * LINE_MS,
        })),
        cues: recap.cue && [{ at: CAPTION_AT, cue: recap.cue }],
      },
    ],
  };
}
