/** An episode's sound by its name: what is heard when, and where its lines'
 *  readings are. */
import { fileURLToPath } from "node:url";
import type { SceneScript } from "../engine/scene";

const SCRIPTS: Readonly<Record<string, () => Promise<SceneScript>>> = {
  ep1: async () => (await import("./ep1/episode")).EPISODE_1.script,
  ep2: async () => (await import("./ep2/sound/script")).EPISODE_2,
  ep3: async () => (await import("./ep3/sound/script")).EPISODE_3,
};
export async function soundOf(name: string) {
  const script = SCRIPTS[name];
  if (!script)
    throw new Error(
      `No episode "${name}": there are ${Object.keys(SCRIPTS).join(", ")}`,
    );
  return {
    script: await script(),
    takes: fileURLToPath(new URL(`./${name}/takes`, import.meta.url)),
  };
}
