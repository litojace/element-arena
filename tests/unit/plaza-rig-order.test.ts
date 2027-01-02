import { afterEach, beforeEach, expect, it, vi } from "vitest";

/*
 * Whose rig the Plaza paints first. On a slow machine with no quiet moment a
 * look takes over a second, so whatever goes before your own fighter keeps you
 * waiting: its bare look went first, which nobody ever saw.
 */
const painted: string[] = [];
vi.mock("../../apps/client/src/plaza/plaza-rig-paint", () => ({
  paintRig: async function* (
    rig: { suffix: string; view: string },
    _look: unknown,
    done: (parts: never[]) => void,
  ) {
    yield;
    painted.push(`${rig.suffix} ${rig.view}`);
    done([]);
  },
}));
import { skinSuffix } from "../../apps/client/src/animation/assets";
import {
  paintRigsAhead,
  plazaRig,
  plazaRigsRunning,
  plazaRigsWait,
  yourRigs,
} from "../../apps/client/src/plaza/plaza-rig";

const SKIN = { skin: "voltkit-goldmend", stage: 1 };
const name = (id: "voltkit" | "mossloth" | "astrabun", skin = false) =>
  skinSuffix(id, skin ? SKIN : null);
let loading = true;
beforeEach(() => {
  painted.length = 0;
  loading = true;
  plazaRigsWait(
    () => loading,
    () => false,
  );
  plazaRigsRunning(true);
});
afterEach(() => plazaRigsRunning(false));

it("your fighter in its skin goes first, its bare look not at all", async () => {
  paintRigsAhead([{ character: "astrabun", skin: null }]);
  plazaRig("mossloth", null, "down", { lane: "near", away: 50 });
  plazaRig("mossloth", null, "left", { lane: "now", away: 300 });
  yourRigs("voltkit", null);
  const you = yourRigs("voltkit", SKIN);
  loading = false;
  await vi.waitFor(() => expect(painted).toHaveLength(8), { timeout: 5000 });
  const mine = name("voltkit", true);
  expect(painted).toEqual([
    `${mine} down`,
    `${mine} left`,
    `${mine} up`,
    `${name("mossloth")} left`,
    `${name("mossloth")} down`,
    `${name("astrabun")} down`,
    `${name("astrabun")} left`,
    `${name("astrabun")} up`,
  ]);
  expect(you.ready).toBe(true);
});
