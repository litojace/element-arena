/** How long a recording of the game's says it is (s): its .m4a's `mvhd` box,
 *  version 0. */
import { readFileSync } from "node:fs";
import type { SoundId } from "../../apps/client/src/sounds/sound-files";

export function m4aSeconds(id: SoundId) {
  const bytes = readFileSync(`apps/client/src/sounds/${id}.m4a`);
  const at = bytes.indexOf("mvhd") + 4;
  return bytes.readUInt32BE(at + 16) / bytes.readUInt32BE(at + 12);
}
