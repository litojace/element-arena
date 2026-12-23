import { describe, expect, it } from "vitest";
import { fxFor } from "../../apps/client/src/fx-engine";
import { fakeScene } from "./ultimate-scene";

/** A battle with one fighter in it, whose frames begin when they are told to. */
function battle() {
  const heard = new Map<string, (time: number) => void>(),
    events = {
      on: (name: string, run: (time: number) => void, on: unknown) =>
        heard.set(name, run.bind(on)),
      once: () => undefined,
      off: () => undefined,
    },
    scene = new Proxy(fakeScene().scene, {
      get: (bare, key) => (key === "events" ? events : bare[key]),
    }),
    place = { x: 100, y: 100 },
    unseen = new Set<string>(),
    fx = fxFor(scene);
  fx.setFighters(new Map([["foe", place]]), undefined, unseen);
  let time = 0;
  /** A frame: the effects' own start, then the scene moves the fighter. */
  const frame = (x: number, hides = false) => {
    heard.get("preupdate")!((time += 16));
    place.x = x;
    if (hides) unseen.add("foe");
    else unseen.delete("foe");
  };
  /** The scene moves the fighter on, effects of this frame asked for already. */
  const move = (x: number) => void (place.x = x);
  /** The frame's end, when the scene is done moving fighters. */
  const end = () => heard.get("postupdate")!(time);
  return { fx, frame, move, end };
}

describe("whom an effect stays with", () => {
  it("is where they were last seen once they hide, though nobody had asked", () => {
    const { fx, frame } = battle();
    expect(fx.follow("foe")()?.x).toBe(100);
    for (const x of [150, 200, 250]) frame(x);
    frame(260, true);
    frame(400, true);
    expect(fx.follow("foe")()?.x).toBe(250);
    frame(410);
    expect(fx.follow("foe")()?.x).toBe(410);
  });
  it("is known the first time anything asks, even if they already hide", () => {
    const { fx, frame } = battle();
    frame(150);
    frame(160, true);
    frame(400, true);
    expect(fx.follow("foe")()?.x).toBe(150);
  });
});

describe("what meets a fighter's body", () => {
  it("is drawn where they are moved to in the same frame, once", () => {
    const { fx, frame, move, end } = battle(),
      seen: (number | undefined)[] = [];
    const draw = () => void seen.push(fx.follow("foe")()?.x);
    frame(150);
    end();
    // Asked for between frames: there is nothing to wait for.
    fx.afterFighters(draw);
    expect(seen).toEqual([150]);
    frame(150);
    fx.afterFighters(draw);
    move(200);
    expect(seen).toEqual([150]);
    end();
    end();
    expect(seen).toEqual([150, 200]);
  });
});
