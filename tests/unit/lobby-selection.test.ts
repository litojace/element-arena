import { expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  LobbySelection,
  rosterStep,
  shownPick,
} from "../../apps/client/src/lobby-selection";

it("keeps a pending choice through stale snapshots", () => {
  const selection = new LobbySelection();
  selection.choose("cindrake");
  expect(selection.reconcile("voltkit", true)).toBe("cindrake");
  expect(selection.reconcile("cindrake", true)).toBe("cindrake");
  expect(selection.reconcile("tidefin", true)).toBe("tidefin");
});

it("ignores older replies and intermediate snapshots during rapid selection", () => {
  const selection = new LobbySelection();
  const first = selection.choose("cindrake");
  const latest = selection.choose("tidefin");
  expect(selection.reject(first)).toBe(false);
  expect(selection.reconcile("cindrake", true)).toBe("tidefin");
  expect(selection.reject(latest)).toBe(true);
  expect(selection.reconcile("cindrake", true)).toBe("cindrake");
});

it("uses the authoritative fighter when a match starts or the room resets", () => {
  const selection = new LobbySelection();
  selection.choose("cindrake");
  expect(selection.reconcile("voltkit", false)).toBe("voltkit");
  selection.choose("tidefin");
  selection.reset();
  expect(selection.reconcile("voltkit", true)).toBe("voltkit");
});

// Owner, 1 Dec 2026: Ready straight after coming into a PvP room played
// Voltkit (the server's placeholder), not the Lobby's fighter.
it("shows the Lobby's fighter in a PvP lobby until a pick is locked in", () => {
  const room = { mode: "duel", phase: "lobby", practice: null } as const;
  const fresh = { character: "voltkit", locked: undefined } as const;
  // Before the server has your browse: the local choice stands.
  expect(shownPick(room, fresh, "pangrove")).toBe("pangrove");
  // The server's browse is what's on show.
  expect(shownPick(room, { ...fresh, browse: "tidefin" }, "pangrove")).toBe(
    "tidefin",
  );
  // Locked in: the server's pick.
  expect(
    shownPick(room, { character: "cindrake", locked: true }, "pangrove"),
  ).toBe("cindrake");
  for (const mode of ["teams", "ffa"] as const)
    expect(shownPick({ ...room, mode }, fresh, "pangrove")).toBe("pangrove");
  // Raids (open picks), practice and a match under way: the server's pick.
  expect(shownPick({ ...room, mode: "raid" }, fresh, "pangrove")).toBe(
    "voltkit",
  );
  expect(
    shownPick(
      {
        ...room,
        practice: { unlimitedCooldowns: false, targetAttacks: false },
      },
      fresh,
      "pangrove",
    ),
  ).toBe("voltkit");
  expect(
    shownPick(
      { ...room, phase: "playing" },
      { character: "voltkit" },
      "x" as never,
    ),
  ).toBe("voltkit");
});

it("steps the Lobby's arrows through the roster's order, wrapping round", () => {
  const ids = Object.keys(CHARACTERS) as CharacterId[];
  expect(rosterStep(ids[0], 1)).toBe(ids[1]);
  expect(rosterStep(ids[1], -1)).toBe(ids[0]);
  expect(rosterStep(ids[0], -1)).toBe(ids[ids.length - 1]);
  expect(rosterStep(ids[ids.length - 1], 1)).toBe(ids[0]);
  // Every fighter is one step from the next: neighbours are made ahead.
  for (const id of ids) expect(rosterStep(rosterStep(id, 1), -1)).toBe(id);
});
