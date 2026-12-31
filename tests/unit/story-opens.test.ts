// A room that opens on a scene ("Shh") hides the raid's bar until there is
// something to count: raid-ui.ts marks the page, the theme hides the bar. The
// two halves live apart, and the theme's was once lost in a merge.
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const client = (path: string) =>
  readFileSync(
    new URL(`../../apps/client/src/${path}`, import.meta.url),
    "utf8",
  );

it("hides the raid's bar while the room opens on its scene", () => {
  expect(client("raid-ui.ts")).toContain('"story-opens"');
  const rule = client("themes/poster/story-battle.css").match(
    /[^{}]*\.story-opens[^{}]*#raid-hud[^{}]*\{([^}]*)\}/,
  );
  expect(rule?.[1]).toMatch(/visibility: hidden/);
});
