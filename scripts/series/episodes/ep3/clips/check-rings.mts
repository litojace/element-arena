/**
 * The rain's rings lie on the floor, under everybody and everything on it (the
 * owner, 30 Dec: one lay on a back).
 *   npx tsx scripts/series/episodes/ep3/clips/check-rings.mts [shot…]
 * All shots if none is named. Fails where a ring changes a pixel inside the
 * outline of what stands there.
 */
import { eachShot } from "./each-shot";
import type { RingsAt } from "./rings-page";

let [looks, wrong, onFloor] = [0, 0, 0];
await eachShot<RingsAt[]>("rings-page.ts", "ringsOf", (shot, seen) => {
  const over = seen.filter((it) => it.over);
  looks += seen.length;
  wrong += over.length;
  onFloor += seen.reduce((sum, it) => sum + it.onFloor, 0);
  console.log(
    `${over.length ? "WRONG " : ""}shot ${shot}: ${seen.length} looks${over.map(({ t, over }) => `, ${over} px over what stands at ${t} s`).join("")}`,
  );
});
console.log(`${looks} pictures looked at, ${wrong} with a ring over somebody`);
if (!onFloor) throw new Error("No ring was seen on any floor");
if (wrong) process.exitCode = 1;
