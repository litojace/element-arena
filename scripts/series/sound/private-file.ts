/** The films' single sound files are kept in a private repository, and git
 *  ignores them here: a fresh checkout has none (bring-sounds.sh). */
import { existsSync } from "node:fs";

/** That file, if it has been brought. */
export function broughtFile(file: string): string {
  if (!existsSync(file))
    throw new Error(
      `${file} is not here: scripts/series/sound/bring-sounds.sh brings the films' sound files`,
    );
  return file;
}
