import { describe, expect, it, vi } from "vitest";
import { mapWalkToast } from "../../apps/client/src/plaza/plaza-map-walk";

/** A walk the test starts and ends, and what was said and taken down. */
function plaza() {
  const state = { walking: false };
  const toast = vi.fn(),
    dismiss = vi.fn();
  const walk = mapWalkToast({ toast, dismiss, walking: () => state.walking });
  return { state, toast, dismiss, walk };
}

describe("the map walk's toast", () => {
  it("is said when the map sends you walking", () => {
    const p = plaza();
    p.state.walking = true;
    p.walk.started("Walking to Fishing pond");
    expect(p.toast).toHaveBeenCalledWith("Walking to Fishing pond");
    expect(p.dismiss).not.toHaveBeenCalled();
  });

  it("is taken down when the walk is stopped on the way, once", () => {
    const p = plaza();
    p.state.walking = true;
    p.walk.started("Walking to Fishing pond");
    p.walk.stopped();
    expect(p.dismiss).toHaveBeenCalledTimes(1);
    expect(p.dismiss).toHaveBeenCalledWith("Walking to Fishing pond");
    // Whatever stops a walk later has no toast of the map's to take down.
    p.walk.stopped();
    expect(p.dismiss).toHaveBeenCalledTimes(1);
  });

  it("keeps its time when you have arrived", () => {
    const p = plaza();
    p.state.walking = true;
    p.walk.started("Walking to Fishing pond");
    p.state.walking = false;
    p.walk.stopped();
    // Nor does a walk of your own after it take it down.
    p.state.walking = true;
    p.walk.stopped();
    expect(p.dismiss).not.toHaveBeenCalled();
  });

  it("keeps its time when there was no way there", () => {
    const p = plaza();
    p.walk.started("Walking to Fishing pond");
    expect(p.toast).toHaveBeenCalledTimes(1);
    p.state.walking = true;
    p.walk.stopped();
    expect(p.dismiss).not.toHaveBeenCalled();
  });

  it("takes down the walk it replaces, by its own words", () => {
    const p = plaza();
    p.state.walking = true;
    p.walk.started("Walking to Fishing pond");
    // The scene ends the first walk as the second starts.
    p.walk.stopped();
    p.walk.started("Walking to Runway");
    expect(p.dismiss.mock.calls).toEqual([["Walking to Fishing pond"]]);
    p.walk.stopped();
    expect(p.dismiss.mock.calls).toEqual([
      ["Walking to Fishing pond"],
      ["Walking to Runway"],
    ]);
  });

  it("does nothing when no map walk was started", () => {
    const p = plaza();
    p.state.walking = true;
    p.walk.stopped();
    expect(p.dismiss).not.toHaveBeenCalled();
  });
});
