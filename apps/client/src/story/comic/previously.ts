/**
 * "Previously": the page that opens a chapter after the first, a panel of
 * an earlier comic as it ended, still, under one line of the narrator's
 * (docs/story/02-chapters.md on claude/story-design). The panel is read
 * from its own chapter's data, so it is always the one players saw.
 */
import type { MessageKey } from "../../i18n";
import type {
  Comic,
  ComicActor,
  ComicPage,
  ComicPanel,
  ComicProp,
} from "./comic-types";
import type { ComicCue } from "./cues";
import {
  alphaAt,
  cameraOf,
  finalFacing,
  finalMood,
  finalPose,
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
    walkIn,
    rise,
    fall,
    tag,
    crest,
    bears,
    ...rest
  } = actor;
  const {
    dashOff,
    blinkOff,
    begins,
    legs,
    turns,
    comes,
    leaves,
    asleep,
    ...stays
  } = rest;
  const { x, up } = wayAt(actor, Infinity);
  const { spot } = actor;
  return {
    ...stays,
    pose: finalPose(actor),
    mood: finalMood(actor),
    facing: finalFacing(actor),
    spot: { ...spot, x: spot.x + x, bottom: spot.bottom + up },
    asleep: asleep && true,
    crest: crest && { lean: crest.lean },
    bears: bears && {},
  };
}

/** Whether it is still in the panel at its end: it may have left. */
const stayed = (actor: ComicActor) => alphaAt(actor, Infinity) > 0;

/** Whether a thing is still there at its panel's end: it may have faded. */
const lasted = (prop: ComicProp) =>
  !("picture" in prop) || prop.until === undefined;

/** A thing in the panel at rest, with nothing written on it. */
function atRest(prop: ComicProp): ComicProp {
  if (!("picture" in prop)) return prop;
  const { picture, spot, tilt, soft, front } = prop;
  return { picture, spot, tilt, soft, front };
}

/** `panel` as it ended: no words, no lettering, no sound, nothing moving. */
function memoryOf(panel: ComicPanel): ComicPanel {
  const { backdrop, element } = panel;
  const { to } = cameraOf(panel);
  return {
    backdrop,
    element,
    memory: true,
    width: 1,
    ms: MS,
    camera: { from: to, to, ms: MS },
    props: panel.props?.filter(lasted).map(atRest),
    actors: panel.actors.filter(stayed).map(ended),
  };
}

export function previously(
  comic: Comic,
  page: string,
  recap: Recap,
): ComicPage {
  const panel = comic.pages.find((p) => p.id === page)?.panels[
    recap.panel ?? 0
  ];
  if (!panel)
    throw new Error(
      `previously: ${comic.id} has no panel ${recap.panel ?? 0} on a page "${page}"`,
    );
  return {
    id: recap.id ?? "previously",
    panels: [
      {
        ...memoryOf(panel),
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
