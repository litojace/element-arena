import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { test } from "@playwright/test";
import type { CharacterId } from "../../packages/shared/src/index";
import { walker, type Way } from "./walkers";

/** README.md beside this file says how to run this. */
const { env } = process,
  HERE = dirname(fileURLToPath(import.meta.url)),
  LAB = `/@fs${resolve(HERE, "../walk-clip/lab.ts")}`,
  OUT = resolve(env.OUT ?? "ground-line"),
  NAME = env.NAME ?? "still",
  ZOOM = Number(env.ZOOM ?? 3),
  STANDS = Number(env.STANDS ?? 2),
  WAYS = (env.WAYS ?? "left,down,up").split(",") as Way[],
  LOOKS = (env.LOOKS ?? "cindrake,voltkit,pyranda,coilemur")
    .split(",")
    .map((look) => look.split("~")),
  AT = (env.AT ?? "1.2").split(",").map(Number),
  FPS = 60;

test("stills: a row for each look, a column for each way", async ({ page }) => {
  const walkers = LOOKS.flatMap(([id, skin]) =>
    WAYS.map((way) =>
      walker({ id: id as CharacterId, skin }, way, STANDS, 600),
    ),
  );
  await page.route("**/blank", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/blank");
  const shots = await page.evaluate(
    async ([lab, walkers, options, frames]) => {
      const { openLab } = await import(/* @vite-ignore */ lab as string),
        film = await openLab(walkers, options),
        out: string[] = [];
      let now = -1;
      for (const frame of frames) {
        let shot = "";
        while (now < frame) ((shot = film.next()), now++);
        out.push(shot);
      }
      return out;
    },
    [
      LAB,
      walkers,
      {
        cell: { width: Math.round(110 * ZOOM), height: Math.round(105 * ZOOM) },
        across: WAYS.length,
        scale: ZOOM,
        fps: FPS,
      },
      AT.map((at) => Math.round(at * FPS)),
    ] as const,
  );
  mkdirSync(OUT, { recursive: true });
  shots.forEach((shot, i) =>
    writeFileSync(
      `${OUT}/${NAME}-${i}.png`,
      Buffer.from(shot.split(",")[1], "base64"),
    ),
  );
});
