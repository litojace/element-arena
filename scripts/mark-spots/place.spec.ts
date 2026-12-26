import { test } from "@playwright/test";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";
import type { MarkSpots } from "../../apps/client/src/skins/mark-spots";
import { blankPage } from "./page";
import { readSpots, writeSpots } from "./files";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const asked = process.env.CHAMPIONS?.split(",");
/** Pages working at once (each draws in its own renderer process). */
const PAGES = 4;

test("find a place for every mark", async ({ context }) => {
  const queue = asked ?? Object.keys(CHARACTERS);
  const kept = Object.entries(readSpots()).filter(
    ([skin]) => asked && !asked.includes(skin.split("-")[0]),
  );
  const spots: Record<string, MarkSpots[string]> = Object.fromEntries(kept);
  const left = [...queue];
  await Promise.all(
    Array.from({ length: PAGES }, async () => {
      const page = await blankPage(context);
      for (let id = left.shift(); id; id = left.shift()) {
        Object.assign(
          spots,
          await page.evaluate(
            async ({ root, id }) => {
              const { placeSkin, printedSkins } = await import(
                `/@fs${root}scripts/mark-spots/room.ts`
              );
              const out: Record<string, unknown> = {};
              for (const print of printedSkins([id]))
                out[print.skin] = await placeSkin(print);
              return out;
            },
            { root: ROOT, id },
          ),
        );
        console.log(`placed ${id}`);
      }
    }),
  );
  writeSpots(spots);
});
