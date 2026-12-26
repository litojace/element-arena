import { CHARACTERS, type CharacterId } from "@arena/shared";
import { describe, expect, it, vi } from "vitest";
import {
  cradleOf,
  drawClasp,
  holdCatch,
} from "../../apps/client/src/plaza/plaza-catch-hand";
import { createFishing, ROD } from "../../apps/client/src/plaza/plaza-fishing";
import {
  drawLeapFish,
  LEAP_SECONDS,
  leapPose,
} from "../../apps/client/src/plaza/plaza-leap";
import { fistOf } from "../../apps/client/src/plaza/plaza-rod-hand";
import { PLAZA_FISH } from "../../packages/shared/src/plaza";
import { lookOf, on, recorder } from "./plaza-angler";

// A landed fish is held at the belly by the paw the rod is not in. It used
// to lie over the rod's paw, and nothing held it.
const PICTURE = { name: "fish" };
vi.mock("../../apps/client/src/plaza/plaza-leap-picture", () => ({
  leapPicture: () => PICTURE,
}));
const FISH = PLAZA_FISH[0];
const IDS = Object.keys(CHARACTERS) as CharacterId[];
/** The widest and tallest of the fish drawings, of their 64 × 40 box
 * (geode-lobster, aura-angelfish), and a paw's half width (px). */
const WIDEST = 61 / 64,
  TALLEST = 38 / 40,
  PAW = 4.6;
/** The chin above the feet (px): art y 121, the feet at 168. */
const CHIN = 19.7;

/** The fishing mode with a fish just landed, its server played here. */
function leaping() {
  const replies: Record<string, object> = {
    cast: { ok: true },
    reel: { ok: true, hooked: true, seed: 1, rarity: FISH.rarity },
    land: { ok: true, fish: FISH.id, receipt: "catch-1" },
  };
  const fishing = createFishing({
    socket: {
      timeout: () => ({
        emit: (_event, data, ack) =>
          ack(null, replies[(data as { act: string }).act] as any),
      }),
      emit: vi.fn(),
    },
    toast: vi.fn(),
    low: () => true,
    changed: vi.fn(),
    isNew: () => false,
    caught: vi.fn(),
  });
  fishing.enter();
  fishing.act();
  fishing.onNote({ state: "bite" });
  fishing.act();
  for (let i = 0; i < 600 && fishing.phase === "fight"; i++)
    fishing.update(0.05);
  expect(fishing.phase).toBe("leap");
  return fishing;
}

describe("the paw that holds a caught fish", () => {
  it.each(IDS)("%s holds it clear of the rod's paw and the face", (id) => {
    for (const face of [1, -1]) {
      const look = lookOf(id, face),
        to = cradleOf(look),
        from = { x: look.x + face * 120, y: look.feet },
        p = leapPose(LEAP_SECONDS, from, to, false),
        { g, calls } = recorder();
      drawLeapFish(g, FISH, from, p);
      const { m, args } = calls.find((c) => c.args[0] === PICTURE)!,
        [, x, y, w, h] = args,
        // Its corners, less the picture's empty rim.
        a = on(m, x + (w * (1 - WIDEST)) / 2, y + (h * (1 - TALLEST)) / 2),
        b = on(m, -x - (w * (1 - WIDEST)) / 2, -y - (h * (1 - TALLEST)) / 2),
        rodSide = Math.max((a.x - look.x) * face, (b.x - look.x) * face),
        top = look.feet - Math.min(a.y, b.y);
      const rodPaw = (fistOf(id, look).x - look.x) * face - PAW;
      expect(rodSide).toBeLessThan(rodPaw + 1);
      expect(top).toBeLessThan(CHIN + 1);
      expect(b.y).toBeLessThan(look.feet + 2);
    }
  });

  it("brings its arm in as the fish lands, and lets go with it", () => {
    const { pose } = lookOf("voltkit", 1).rig!,
      rest = pose.armR;
    holdCatch("voltkit", pose, 0);
    expect(pose.armR).toBe(rest);
    holdCatch("voltkit", pose, 1);
    expect(pose.armR).toBeGreaterThan(rest);
  });

  it("closes over the fish", () => {
    for (const id of IDS) {
      const look = lookOf(id, 1),
        { g, calls } = recorder();
      holdCatch(id, look.rig!.pose, 1);
      drawClasp(g, id, look);
      // (Duskveil's little hand is drawn twice: larger over itself.)
      expect(calls.some((c) => c.what === "image")).toBe(true);
      // Its middle is over the fish, on the side away from the rod.
      const paw = calls.find((c) => c.what === "arc")!.args[0];
      expect(paw).toBeLessThan(cradleOf(look).x);
      expect(cradleOf(look).x - paw).toBeLessThan(16);
    }
  });

  it("is drawn body, fish, paw, then the rod in the other", () => {
    const fishing = leaping();
    /** What is drawn with the body, then over everything. */
    const drawn = () => {
      const body = recorder(),
        over = recorder(),
        names = (r: typeof body) =>
          r.calls
            .filter((c) => c.what === "image")
            .map((c) => (c.args[0] as { name: string }).name);
      fishing.drawHeld(body.g, "voltkit", lookOf("voltkit", 1));
      fishing.drawCatch(over.g);
      return [names(body), names(over)];
    };
    // In the air it is over everything; held, it is part of the body.
    fishing.update(0.3);
    expect(drawn()).toEqual([["armL"], ["fish"]]);
    fishing.update(0.5);
    expect(drawn()).toEqual([["fish", "armR", "armL"], []]);
  });

  it("lowers the rod as the card opens, never in one frame", () => {
    const fishing = leaping(),
      look = lookOf("voltkit", 1);
    let last: number | null = null;
    for (let i = 0; i < 100; i++) {
      const { g, calls } = recorder();
      fishing.drawHeld(g, "voltkit", look);
      // The reel's rim (4.8 px with its outline) turns with the rod.
      const { m } = calls.find(
          (c) => c.what === "arc" && Math.abs(c.args[2] - 4.8) < 0.05,
        )!,
        angle = Math.atan2(m[1], m[0]);
      if (last !== null) expect(Math.abs(angle - last)).toBeLessThan(0.1);
      last = angle;
      fishing.update(1 / 60);
    }
    expect(fishing.phase).toBe("idle");
  });
});
