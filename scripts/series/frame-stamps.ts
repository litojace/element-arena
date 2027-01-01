/**
 * Which code drew each filmed frame, so that no frame older than the code can
 * stay in a film. A frame carries the stamp of all the code that draws the
 * picture: change any of it and every frame is filmed again. Coarse on
 * purpose, since a stretch picked by hand can stop short of its shot's end.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  readdirSync,
  readFileSync,
  renameSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { extname, join } from "node:path";

/** What the picture is drawn from, in the repository. The sound is not. */
const DRAWN_FROM = [
  ...["engine", "episodes", "places", "props", "open-film.ts", "page.ts"].map(
    (path) => `scripts/series/${path}`,
  ),
  ...["scripts/champion-redesign", "packages/shared/src"],
  ...["apps/client/src", "apps/client/public/assets/fonts"],
];
/** Files beside the code that no frame is drawn from. */
const NOT_DRAWN = new Set([".md", ".mts", ".wav"]);
/** The stills of the shot table: made from the film, not the other way. */
const STILLS = "shots";

function filesIn(path: string): string[] {
  if (!statSync(path).isDirectory())
    return NOT_DRAWN.has(extname(path)) ? [] : [path];
  return readdirSync(path)
    .filter((name) => name !== STILLS)
    .sort()
    .flatMap((name) => filesIn(join(path, name)));
}

/** One stamp for all the code under `root` that draws the picture. */
export function codeStamp(root: string, from: readonly string[] = DRAWN_FROM) {
  const hash = createHash("sha256");
  for (const file of from.flatMap((path) => filesIn(join(root, path)))) {
    const bytes = readFileSync(file);
    hash.update(`${file.slice(root.length)} ${bytes.length}\n`).update(bytes);
  }
  return hash.digest("hex").slice(0, 16);
}

/** The stamps of the frames in a work folder, kept in its stamps.json. */
export function openStamps(work: string) {
  const file = join(work, "stamps.json");
  const onDisk = (): Record<number, string> =>
      existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {},
    stamps = onDisk(),
    /** Those marked here: another take may film into the same folder. */
    own: Record<number, string> = {};
  return {
    isBy: (frame: number, code: string) => stamps[frame] === code,
    mark(frame: number, code: string) {
      stamps[frame] = own[frame] = code;
    },
    /** Written whole or not at all. */
    save() {
      const part = `${file}.${process.pid}.part`;
      writeFileSync(part, JSON.stringify({ ...onDisk(), ...own }));
      renameSync(part, file);
    },
    /** The frames from `first` to `end` that other code drew, or nobody knows. */
    olderThan: (code: string, first: number, end: number) =>
      Array.from({ length: end - first }, (_, i) => first + i).filter(
        (frame) => stamps[frame] !== code,
      ),
  };
}
