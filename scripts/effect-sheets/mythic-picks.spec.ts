/**
 * The Mythicals' scenes the owner picks from, filmed frame by frame in a real
 * 2v2: FILMS="<name>=<skin>:<entrance|victory>:<today|a|b>;…",
 * each into OUT/<name>/ (frames/, places.json; clip.py's own form).
 * COURT, SECONDS, AT, HUD=1 (stage.ts).
 */
import { test } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { FPS, onPage, openMatch, seat, startPhase, step } from "./stage";

const OUT = resolve(process.env.OUT ?? "mythic-picks");
const COURT = process.env.COURT ?? "classic";
const SECONDS = Number(process.env.SECONDS) || 3.4;
const LEAD_IN = 0.3;
/** By a corner, as a round starts, clear of the words in the middle. */
const AT = (process.env.AT ?? "470,330").split(",").map(Number);

for (const film of (process.env.FILMS ?? "").split(";").filter(Boolean)) {
  const [name, what] = film.split("="),
    [skin, slot, picked] = what.split(":");
  test(`film ${name}`, async ({ browser }) => {
    const page = await openMatch(browser);
    await page.evaluate((picked) => {
      if (picked !== "today") (window as any).__mythicSketch = picked;
    }, picked);
    await seat(
      page,
      [
        {
          id: "me",
          champion: skin.split("-")[0],
          dx: 0,
          dy: 0,
          facing: "front",
          skin,
        },
        { id: "Mochi", champion: "lumoth", dx: -157, dy: 0, facing: "front" },
        {
          id: "Pepper",
          champion: "tidefin",
          dx: 157,
          dy: 0,
          facing: "front",
          team: 1,
        },
        {
          id: "Boba",
          champion: "mossloth",
          dx: 330,
          dy: 30,
          facing: "front",
          team: 1,
        },
      ],
      { court: COURT, at: AT },
    );
    const dir = join(OUT, name),
      frames = join(dir, "frames");
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames, { recursive: true });
    const places: unknown[] = [];
    for (let f = 0; f < SECONDS * FPS; f++) {
      if (f === Math.round(LEAD_IN * FPS)) {
        await startPhase(
          page,
          slot === "entrance" ? "countdown" : "intermission",
        );
        // As long as the game's own (RULES.countdown, RULES.intermission).
        await page.evaluate(
          (seconds) => {
            const a = (window as any).__arena;
            a.deadline = a.time + seconds;
          },
          slot === "entrance" ? 3 : 4,
        );
      }
      await step(page);
      places.push(await onPage(page, "me"));
      await page.screenshot({
        path: join(frames, `${String(f).padStart(4, "0")}.jpg`),
        type: "jpeg",
        quality: 92,
        animations: "allow",
      });
    }
    writeFileSync(join(dir, "places.json"), JSON.stringify(places));
    await page.context().close();
  });
}
