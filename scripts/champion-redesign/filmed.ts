// What the two films of each champion hold (scripts/ult-video, SHOTS=1,
// SEQUENCE=idle,down,left,up,right,basic,ult,idle GAP=.8): <dir>/0 is
// today's champion, <dir>/1 the new one, one PNG per frame at 30 fps.
import { join } from "node:path";

export const FPS = 30;
const GAP = 0.8;
const LEAD = 0.3;
export const CHAMPIONS = {
  terradon: "Terradon",
  sunbara: "Sunbara",
  glacelle: "Glacelle",
};
export const VERSIONS = [
  ["0", "Today (main)"],
  ["1", "New (demo)"],
] as const;
/** What happens, and from which second. */
export const MOMENTS = [
  "Idle",
  "Walk, front",
  "Walk, side",
  "Walk, back",
  "Walk, side",
  "Basic attack",
  "Ultimate",
].map((label, i) => ({ label, at: i ? LEAD + i * GAP : 0 }));

export const framePath = (
  dir: string,
  version: string,
  id: string,
  frame: number | string,
) =>
  join(
    dir,
    version,
    `${id}-frames`,
    typeof frame === "number" ? `${String(frame).padStart(4, "0")}.png` : frame,
  );
