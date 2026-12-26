import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { FPS, onPage, openMatch, seat, startPhase, step } from "../effect-sheets/stage";
import { pieces } from "./pieces";
import { best } from "./still";
const OUT = process.env.OUT!, ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
/** Round the feet, in world units: a Mythical's room and some air. */
const CROP = { left: 195, up: 185, width: 390, height: 245 };
const PER_PAGE = 10;
for (const slot of ["entrance", "victory"] as const) {
  const all = pieces().filter((p) => p.slot === slot && (!ONLY.length || ONLY.includes(p.id)));
  for (let n = 0; n < all.length; n += PER_PAGE)
    test(`${slot} ${n}`, async ({ browser }) => {
      mkdirSync(OUT, { recursive: true });
      const page = await openMatch(browser);
      for (const p of all.slice(n, n + PER_PAGE)) {
        await seat(page, [{ id: "me", champion: "voltkit", dx: 0, dy: 0, facing: "front", ...(p.from === "skin" ? { skin: p.id } : { look: { [slot]: p.id } }) }], { court: process.env.COURT ?? "frostbite-lake", at: [420, 460] });
        await startPhase(page, slot === "entrance" ? "countdown" : "intermission");
        await step(page, Math.round(best(p) * FPS));
        const at = await onPage(page, "me");
        await page.screenshot({ path: join(OUT, `${slot}__${p.id}__${best(p).toFixed(2)}.png`), animations: "allow",
          clip: { x: at.x - CROP.left * at.unit, y: at.y - CROP.up * at.unitY, width: CROP.width * at.unit, height: CROP.height * at.unitY } });
      }
    });
}
