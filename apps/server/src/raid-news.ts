/**
 * News in a raid's callout row: what a raider just did ("Wombolder rams
 * Cragmuff into a pillar!"), with nothing left to act on. A story line said
 * in the last STORY_LINE_SECONDS stays instead, whoever says it and in every
 * Keeper's stage: a line is said once, so one replaced in its own step is
 * never read. Only a story stage says story lines, so any other raid tells
 * its news at once.
 *
 * What a raider must act on (an opening, a warning, a new chapter) isn't
 * news: it is written straight to `raid.message`, over a story line too.
 */
import {
  beingRead,
  hearStoryLine,
  type HeardLine,
} from "../../../packages/shared/src/story/lines.js";

/** The callout row as a room keeps it: plain data, so a room can be copied. */
export interface CalloutRow {
  heard?: HeardLine;
}

/** Note what the row holds now: every step, so a line's time starts when it is said. */
export function readCallout(row: CalloutRow, message: string, now: number) {
  row.heard = hearStoryLine(row.heard, message, now);
}

/** What the row holds once `news` comes: the news, or the story line still being read. */
export function withNews(
  row: CalloutRow,
  message: string,
  news: string,
  now: number,
): string {
  readCallout(row, message, now);
  return beingRead(row.heard, now) ? message : news;
}
