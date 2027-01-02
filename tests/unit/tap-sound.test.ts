import { expect, it, vi } from "vitest";
import { tapped, wireTapSound } from "../../apps/client/src/app/tap-sound";
import { isLiftClick } from "../../apps/client/src/input/press-on-lift";

vi.mock("../../apps/client/src/input/press-on-lift", () => ({
  isLiftClick: vi.fn(() => false),
}));

/** An element that is, or sits in, each of `selectors`. */
const inside = (...selectors: string[]) => {
  const element = {
    closest: (asked: string) =>
      asked.split(", ").some((s) => selectors.includes(s)) ? element : null,
  };
  return element as unknown as EventTarget;
};
const click = (target: EventTarget, isTrusted = true) =>
  ({ target, isTrusted }) as unknown as Event;

it("sounds for a button the player clicked, never a battle one", () => {
  expect(tapped(click(inside("button")))).not.toBeNull();
  expect(tapped(click(inside("button", ".touch-buttons")))).toBeNull();
  // The Plaza's KICK is heard as a kick, not as a menu's button as well.
  expect(tapped(click(inside("button", "[data-own-sound]")))).toBeNull();
  expect(tapped(click(inside()))).toBeNull();
  expect(tapped(click(inside("button"), false))).toBeNull();
});
it("sounds for a click made as a finger lifts (press-on-lift.ts)", () => {
  vi.mocked(isLiftClick).mockReturnValueOnce(true);
  expect(tapped(click(inside("button"), false))).not.toBeNull();
});
it("stays silent when a scroll starts on a button", () => {
  const listeners: Record<string, (e: unknown) => void> = {};
  const page = {
    addEventListener: (kind: string, fn: (e: unknown) => void) =>
      (listeners[kind] = fn),
  } as unknown as Document;
  const audio = { unlock: vi.fn(), cue: vi.fn() };
  wireTapSound(page, audio);
  const event = click(inside("button"));
  // The finger lands and moves off: the browser sends no click.
  listeners.pointerdown(event);
  expect(audio.unlock).toHaveBeenCalledOnce();
  expect(audio.cue).not.toHaveBeenCalled();
  listeners.click(event);
  expect(audio.cue).toHaveBeenCalledExactlyOnceWith("ui");
});
