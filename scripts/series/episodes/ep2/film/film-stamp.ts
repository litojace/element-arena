/** Which code drew a frame of this film, and at how many pictures a second:
 *  as fast as asked, the same frame has another time. */
import { drawingCode } from "../../../drawing-code";
import { codeStamp } from "../../../frame-stamps";

const PAGE = "scripts/series/episodes/ep2/film/film-page.ts";
export const filmStamp = (root: string, fps: number) =>
  `${codeStamp(root, drawingCode(root, PAGE))}@${fps}`;
