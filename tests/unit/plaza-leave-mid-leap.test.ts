import { describe, expect, it, vi } from "vitest";
import { createFishing } from "../../apps/client/src/plaza/plaza-fishing";
import { PLAZA_FISH } from "../../packages/shared/src/plaza";

// The fishing mode in the browser, its server played by the test.
vi.mock("../../apps/client/src/plaza/plaza-leap-picture", () => ({
  leapPicture: () => null,
}));
const FISH = PLAZA_FISH[0];
const REPLIES: Record<string, object> = {
  cast: { ok: true },
  reel: { ok: true, hooked: true, seed: 1, rarity: FISH.rarity },
  land: { ok: true, fish: FISH.id, receipt: "catch-1" },
};
function leaping() {
  const caught = vi.fn(),
    emit = vi.fn();
  const fishing = createFishing({
    socket: {
      timeout: () => ({
        emit: (_event, data, ack) =>
          ack(null, REPLIES[(data as { act: string }).act]),
      }),
      emit,
    },
    toast: vi.fn(),
    low: () => false,
    changed: vi.fn(),
    isNew: () => true,
    caught,
  });
  fishing.enter();
  fishing.act();
  fishing.onNote({ state: "bite" });
  fishing.act();
  // Left slack, the fight is soon over; the server says it was landed.
  for (let i = 0; i < 600 && fishing.phase === "fight"; i++)
    fishing.update(0.05);
  expect(fishing.phase).toBe("leap");
  return { fishing, caught };
}

describe("a caught fish on its way in", () => {
  it("opens its card when it is in the paws, once", () => {
    const { fishing, caught } = leaping();
    for (let i = 0; i < 40; i++) fishing.update(0.05);
    expect(caught.mock.calls).toEqual([[FISH, true, "catch-1"]]);
    expect(fishing.phase).toBe("idle");
  });
  it("opens its card too when you leave while it is in the air, so its prize is shown", () => {
    const { fishing, caught } = leaping();
    fishing.update(0.2);
    fishing.exit();
    expect(caught.mock.calls).toEqual([[FISH, true, "catch-1"]]);
    for (let i = 0; i < 40; i++) fishing.update(0.05);
    expect(caught).toHaveBeenCalledTimes(1);
    expect(fishing.active).toBe(false);
  });
});
