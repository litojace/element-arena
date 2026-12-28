import { afterEach, expect, it } from "vitest";
import { fighterName } from "../../apps/client/src/battle/fighter-name";
import { setLocale } from "../../apps/client/src/i18n";
import { MESSAGES } from "../../apps/client/src/i18n/all";

// Solo test's target wore the server's English name in every language.
const target = { id: "target-a1b2c3", name: "Training target" };
afterEach(() => setLocale("en"));

it("names Solo test's target in the player's language", async () => {
  expect(fighterName(target)).toBe("Training target");
  await setLocale("es");
  expect(fighterName(target)).toBe(MESSAGES.es["battle.target"]);
  expect(fighterName(target)).not.toBe("Training target");
});

it("keeps a player's own name, whatever it is", async () => {
  await setLocale("es");
  expect(fighterName({ id: "p1", name: "Training target" })).toBe(
    "Training target",
  );
});
