/** What to play and how to draw it, from the environment (README.md). */
import { resolve } from "node:path";

const env = process.env,
  list = (value: string | undefined) => (value ? value.split(",") : []);

/**
 * bots: all are bots, and you watch. person: you walk to and fro past a foe,
 * the attack held. run: the same, and you attack nobody. flee: you run from a
 * foe and tap the attack, or hold it (TAP=0). cast: you run and cast your
 * skills and ultimate in turn. circle: you go round a foe, the attack held.
 * parade: all walk left and attack to the right, and you watch. posed: one at a
 * time does what the page's `__does` says, and you watch.
 */
export type Who =
  "bots" | "person" | "run" | "flee" | "cast" | "circle" | "parade" | "posed";

export const FPS = Number(env.FPS ?? 30);
export const VIEW = { width: 844, height: 390 };
export const OPTIONS = {
  out: resolve(env.OUT ?? "facing-clip"),
  name: env.NAME ?? "facing",
  mode: env.MODE ?? "duel",
  who: (env.WHO ?? "bots") as Who,
  bot: env.BOT ?? "hard",
  seed: Number(env.SEED ?? 1),
  heroes: list(env.HEROES ?? "pyranda,mystowl,astrabun,pangrove"),
  skins: list(env.SKINS),
  court: env.COURT ?? "classic",
  boss: env.BOSS ?? "grumblecrag",
  seconds: Number(env.SECONDS ?? 20),
  graphics: env.GRAPHICS ?? "low",
  /** MOTION=reduced: Settings → Reduce motion is on. */
  reducedMotion: env.MOTION === "reduced",
  scale: Number(env.SCALE ?? 2),
  film: env.FILM === "1",
  label: env.LABEL,
  tap: Number(env.TAP ?? 0.9),
  /** How it is drawn, for comparing: as built where unset. */
  drawn: {
    before: env.BEFORE === "1",
    trailByFace: env.TRAIL === "face",
  },
};
