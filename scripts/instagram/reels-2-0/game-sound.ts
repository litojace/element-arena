/**
 * The game's own recorded sounds for a 2.0 Reel (README.md here), played by
 * its real audio code (../../skill-sfx/offline-game.ts): a whole scene from
 * its dumped snapshots, or one moment alone. No song, 48 kHz stereo WAV.
 */
import type { Page } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkWire } from "../../skill-sfx/wire-check";
import { FPS, OUT } from "./plan";
import type { Told } from "./plaza-heard";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);

/** A moment outside any fight: one of the game's cues, or a battle event. */
export const MOMENTS = {
  /** A dash. */
  whoosh: { cue: "dash" },
  /** The word that starts a fight. */
  go: { cue: "go" },
  /** Your knockout blow. */
  knockout: { event: { kind: "hit", value: 48, ko: true } },
} as const;
export type MomentName = keyof typeof MOMENTS;
/** How long a moment's sound is kept (s). */
const MOMENT = 2;

type Snap = { events: { id: number }[]; players: unknown[] };
type Cue = { at: number; id: string };

async function render(page: Page, file: string, snaps: Snap[], cues: Cue[]) {
  const wav = await page.evaluate(
    async ({ root, snaps, cues }) => {
      const src = (f: string) => `/@fs${root}/${f}`;
      const game = await import(src("scripts/skill-sfx/offline-game.ts"));
      const { wavBase64 } = await import(src("tests/visual/sfx-measure.ts"));
      const { buffer, dropped } = await game.playMatch(snaps, {
        sounds: "new",
        music: false,
        cues,
      });
      if (dropped.length) console.warn(`dropped: ${JSON.stringify(dropped)}`);
      if (Math.max(...game.envelope(buffer)) < 0.005) return null;
      return wavBase64(buffer) as string;
    },
    { root: ROOT, snaps, cues },
  );
  save(file, wav);
}
function save(file: string, wav: string | null) {
  if (!wav) throw new Error(`game-sound: ${file} is silent`);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(wav, "base64"));
}

const readSnaps = (scene: string): Snap[] => {
  const file = `${OUT}/dumps/${scene}-quiet.json`;
  const snaps = JSON.parse(readFileSync(file, "utf8"));
  checkWire(snaps, file);
  return snaps;
};

/** A scene's own moves, from its warm-up on (cast.ts, the -quiet dump). */
export const renderScene = (page: Page, file: string, scene: string) =>
  render(page, file, readSnaps(scene), []);

/** A Plaza shot's ball or fishing, as its film told it (plaza.spec.ts). */
export async function renderPlaza(page: Page, scene: string, seconds: number) {
  const told: Told[] = JSON.parse(
    readFileSync(`${OUT}/told/${scene}.json`, "utf8"),
  );
  const wav = await page.evaluate(
    async ({ root, told, seconds }) => {
      const src = (f: string) => `/@fs${root}/${f}`;
      const { playPlaza } = await import(
        src("scripts/game-sfx/plaza-offline.ts")
      );
      const { seedRandom, wavBase64 } = await import(
        src("tests/visual/sfx-measure.ts")
      );
      seedRandom();
      const { buffer, played } = await playPlaza(told, seconds, {
        music: false,
        effects: true,
      });
      if (!played.length) return null;
      return wavBase64(buffer) as string;
    },
    { root: ROOT, told, seconds },
  );
  save(`${OUT}/sound/${scene}.wav`, wav);
}

/** One moment alone, on a scene's first snapshot standing still. */
export function renderMoment(
  page: Page,
  file: string,
  name: MomentName,
  scene: string,
) {
  const still: Snap = { ...readSnaps(scene)[0], events: [] };
  const snaps = Array.from({ length: MOMENT * FPS }, () => still);
  const moment = MOMENTS[name];
  if ("cue" in moment)
    return render(page, file, snaps, [{ at: 0, id: moment.cue }]);
  const by = { id: 1, x: 800, y: 450, source: "me", target: "p2" };
  snaps[0] = { ...still, events: [{ ...by, ...moment.event }] };
  return render(page, file, snaps, []);
}
