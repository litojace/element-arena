/**
 * Lays each skill's sound, today's and the draft's, under a clip of the
 * champion casting its kit, so the owner can watch and listen on a phone
 * (docs/audio/skill-sfx-proposal/README.md).
 *
 * 1. Film the kit:   CHAMPIONS=voltkit SEQUENCE=basic,0,1,2,ult OUT=<clips> \
 *                      npx playwright test --config scripts/ult-video/playwright.config.ts
 * 2. Render sounds:  OUT=<sfx> npx playwright test --config scripts/skill-sfx/playwright.config.ts render.spec.ts
 * 3. Mux:            CLIPS=<clips> SFX=<sfx> npx tsx scripts/skill-sfx/clips.ts voltkit pyranda glacelle
 *
 * Writes <clips>/<champion>-old.mp4 and -new.mp4: the same pictures, each
 * cast's sound at the frame its cast event arrived. Only cast sounds: hits,
 * dashes and music are left out, so the two compare cleanly.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const CLIPS = resolve(process.env.CLIPS ?? "ult-video");
const SFX = resolve(process.env.SFX ?? "skill-sfx");
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
/** A beam right after its cast stays silent in the game (battle-sounds.ts). */
const BEAM_AFTER_CAST = 0.3;

interface CastLog {
  fps: number;
  casts: { frame: number; kind: "cast" | "beam"; abilityId: string }[];
}
interface MetricsRow {
  version: string;
  champion: string;
  slot: string;
  id: string;
}

const metrics: { rows: MetricsRow[] } = JSON.parse(
  readFileSync(join(SFX, "metrics.json"), "utf8"),
);
const slotOf = new Map(metrics.rows.map((r) => [r.id, r.slot]));

for (const champion of process.argv.slice(2)) {
  const logFile = join(CLIPS, `${champion}-casts.json`);
  const log: CastLog = JSON.parse(readFileSync(logFile, "utf8"));
  // The sounds the player hears: casts, and beams not just after their cast.
  const heard: { at: number; id: string }[] = [];
  for (const c of log.casts) {
    const at = c.frame / log.fps;
    const last = heard[heard.length - 1];
    if (c.kind === "beam" && last && at - last.at < BEAM_AFTER_CAST) continue;
    heard.push({ at, id: c.abilityId });
  }
  if (!heard.length) throw new Error(`no casts in ${logFile}`);
  for (const version of ["old", "new"]) {
    const inputs: string[] = [],
      chains: string[] = [];
    heard.forEach(({ at, id }, i) => {
      const wav = join(SFX, version, `${champion}-${slotOf.get(id)}-${id}.wav`);
      if (!existsSync(wav))
        throw new Error(`no ${version} sound for ${id} (${champion}): ${wav}`);
      inputs.push("-i", wav);
      const ms = Math.round(at * 1000);
      chains.push(`[${i + 1}:a]adelay=${ms}|${ms}[a${i}]`);
    });
    const mix = `${heard.map((_, i) => `[a${i}]`).join("")}amix=inputs=${heard.length}:normalize=0,apad[out]`;
    const out = join(CLIPS, `${champion}-${version}.mp4`);
    execFileSync(FFMPEG, [
      "-y",
      "-loglevel",
      "error",
      "-i",
      join(CLIPS, `${champion}.mp4`),
      ...inputs,
      "-filter_complex",
      [...chains, mix].join(";"),
      "-map",
      "0:v",
      "-map",
      "[out]",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-shortest",
      out,
    ]);
    console.log(
      `${out}: ${heard.map((h) => `${h.id}@${h.at.toFixed(2)}s`).join(", ")}`,
    );
  }
}
