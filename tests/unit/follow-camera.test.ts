import { describe, expect, it } from "vitest";
import {
  FollowCamera,
  outsideView,
  screenToWorld,
} from "../../apps/client/src/follow-camera";
import {
  COURT_APRON,
  COURT_BEYOND,
  COURT_SURROUND,
  STANDS,
} from "../../apps/client/src/arena-courts";
const focus = (x = 800, y = 450) => ({
  x,
  y,
  vx: 270,
  vy: 0,
});
describe("fighter follow camera", () => {
  it("can scroll under a covered top strip so the court starts below it (PvP badge, 7 Nov 2026)", () => {
    const [w, h, top] = [834, 382, 60];
    const edge = (covered: number) => {
      const view = new FollowCamera().update(
        w,
        h,
        true,
        focus(800, 0),
        "room:1",
        16,
        false,
        top,
        1.2,
        0,
        covered,
      );
      // Where the world's top (the stands' top edge) lands on the screen.
      return (-top - view.y) * view.zoomY + h / 2;
    };
    // Without a covered strip the stands' top edge is the screen's top.
    expect(edge(0)).toBeCloseTo(0, 5);
    // With 48 px covered it sits 48 px down, just below the badge.
    expect(edge(48)).toBeCloseTo(48, 5);
  });
  it.each([
    [1200, 675, false],
    [726, 310, true],
    [390, 720, false],
  ])(
    "clamps visible court at boundaries without distorting fighters",
    (w, h, mobile) => {
      for (const [x, y] of [
        [0, 0],
        [1600, 900],
      ]) {
        const view = new FollowCamera().update(
          w,
          h,
          mobile,
          focus(x, y),
          "room:1",
          16,
          false,
        );
        const halfW = Math.min(800, w / view.zoomX / 2),
          halfH = Math.min(450, h / view.zoomY / 2);
        expect(view.x - halfW).toBeGreaterThanOrEqual(0);
        expect(view.x + halfW).toBeLessThanOrEqual(1600);
        expect(view.y - halfH).toBeGreaterThanOrEqual(0);
        expect(view.y + halfH).toBeLessThanOrEqual(900);
        expect(view.zoomX * view.fighterX).toBeCloseTo(
          view.zoomY * view.fighterY,
        );
      }
    },
  );
  it("tracks movement smoothly, then resets on a new room or round", () => {
    const camera = new FollowCamera();
    const start = camera.update(800, 450, false, focus(600), "a:1", 16, false);
    const moved = camera.update(800, 450, false, focus(1000), "a:1", 16, false);
    expect(moved.x).toBeGreaterThan(start.x);
    expect(moved.x).toBeLessThan(1000);
    const reset = camera.update(800, 450, false, focus(1000), "b:1", 16, false);
    expect(reset.x).toBeGreaterThan(moved.x);
  });
  // Every attack leaned the camera 45 units toward the aim and back when
  // the pose ended, so the view lurched forward and back with each hit
  // (owner, 14 Dec 2026). Attacking and aiming must not move the camera.
  it("holds still while a standing fighter attacks over and over", () => {
    const [w, h] = [844, 390];
    const still = { ...focus(800, 450), vx: 0, vy: 0 };
    const camera = new FollowCamera();
    const settle = () =>
      camera.update(w, h, true, still, "duel:1", 16, false, 0, 1.2);
    let rest = settle();
    for (let i = 0; i < 200; i++) rest = settle();
    // Attacks of 400 ms with 300 ms between, aimed round the compass.
    for (let attack = 0; attack < 8; attack++) {
      const aimed = { ...still, angle: (attack * Math.PI) / 4 };
      for (let t = 0; t < 700; t += 16) {
        const swinging = { ...aimed, attacking: t < 400 };
        const view = camera.update(
          w,
          h,
          true,
          swinging,
          "duel:1",
          16,
          false,
          0,
          1.2,
        );
        expect(view.x).toBeCloseTo(rest.x, 6);
        expect(view.y).toBeCloseTo(rest.y, 6);
      }
    }
  });
  it("projects a stationary mouse into changing world coordinates", () => {
    const camera = new FollowCamera();
    const view = camera.update(800, 450, false, focus(1000), "a", 16, false);
    const world = screenToWorld(400, 225, 800, 450, view);
    expect(world).toEqual({ x: view.x, y: view.y });
    const offset = screenToWorld(500, 225, 800, 450, view);
    expect((offset.x - view.x) * view.zoomX).toBeCloseTo(100);
    expect(outsideView(0, 0, 800, 450, view)).toBe(true);
    expect(outsideView(view.x, view.y, 800, 450, view)).toBe(false);
  });
  it("uses a steady overview without a live fighter", () => {
    const view = new FollowCamera().update(
      800,
      450,
      false,
      undefined,
      "a",
      16,
      false,
    );
    expect(view.x).toBe(800);
    expect(view.y).toBe(450);
    expect(view.zoomX).toBe(0.5);
  });
  // Settings → Reduce motion held the overview too, which on a 19.5:9
  // phone cut the court's top and bottom: your fighter walked off the
  // screen (owner, 12 Dec 2026). It follows now, with less motion.
  it("still follows your fighter on a phone with reduced motion, without the look-ahead or an eased zoom", () => {
    const [w, h] = [844, 390];
    const camera = new FollowCamera();
    const at = (x: number, y: number, key = "a:1") =>
      camera.update(w, h, true, focus(x, y), key, 16, true, 0, 1.2);
    // Same zoom as with full motion, from the first frame.
    const full = new FollowCamera().update(
      w,
      h,
      true,
      focus(120, 870),
      "a:1",
      16,
      false,
      0,
      1.2,
    );
    const corner = at(120, 870);
    expect(corner.zoomX).toBeCloseTo(full.zoomX);
    // The fighter in the court's corners is framed as with full motion:
    // on the screen, not off its bottom.
    for (const [x, y] of [
      [120, 870],
      [1500, 30],
    ]) {
      const key = `corner:${x}`;
      const view = at(x, y, key);
      const moving = new FollowCamera().update(
        w,
        h,
        true,
        { ...focus(x, y), vx: 0 },
        key,
        16,
        false,
        0,
        1.2,
      );
      expect(view.y).toBeCloseTo(moving.y);
      expect(view.x).toBeCloseTo(moving.x);
      const sy = (y - view.y) * view.zoomY + h / 2;
      expect(sy).toBeGreaterThan(0);
      expect(sy).toBeLessThan(h);
    }
    // No look-ahead: a fighter running right is framed where it stands.
    const still = at(800, 450, "run");
    expect(still.x).toBeCloseTo(800);
    const running = camera.update(
      w,
      h,
      true,
      focus(800, 450),
      "run",
      16,
      true,
      0,
      1.2,
    );
    expect(running.x).toBeCloseTo(800);
  });
});

describe("stands above the court", () => {
  it("fits the court plus the stands on desktop, the court's bottom on the screen's bottom", () => {
    const top = 96;
    const view = new FollowCamera().update(
      1600,
      996,
      false,
      undefined,
      "a",
      16,
      false,
      top,
    );
    expect(view.zoomX).toBeCloseTo(1);
    // Shows world y from -top to 900.
    expect(view.y - 996 / view.zoomY / 2).toBeCloseTo(-top);
    expect(view.y + 996 / view.zoomY / 2).toBeCloseTo(900);
  });
  it("never shows past the stands or below the court when following on a phone", () => {
    const top = 96;
    for (const [x, y] of [
      [0, 0],
      [1600, 900],
    ]) {
      const view = new FollowCamera().update(
        726,
        310,
        true,
        focus(x, y),
        "room:1",
        16,
        false,
        top,
      );
      const halfH = 310 / view.zoomY / 2;
      expect(view.y - halfH).toBeGreaterThanOrEqual(-top - 1e-6);
      expect(view.y + halfH).toBeLessThanOrEqual(900 + 1e-6);
    }
  });
  it("keeps the old view when there are no stands", () => {
    const a = new FollowCamera().update(
      800,
      450,
      false,
      undefined,
      "a",
      16,
      false,
    );
    const b = new FollowCamera().update(
      800,
      450,
      false,
      undefined,
      "a",
      16,
      false,
      0,
    );
    expect(b).toEqual(a);
  });
});

it("widens the phone PvP view while preserving projection and court boundaries", () => {
  const narrow = new FollowCamera().update(
    844,
    390,
    true,
    focus(),
    "old",
    16,
    false,
  );
  const wide = new FollowCamera().update(
    844,
    390,
    true,
    focus(),
    "pvp",
    16,
    false,
    0,
    1.2,
  );
  expect(844 / wide.zoomX).toBeGreaterThan(1300);
  expect(844 / wide.zoomX / (844 / narrow.zoomX)).toBeGreaterThan(1.35);
  expect(wide.zoomX).toBe(wide.zoomY);
  expect(wide.x - 844 / wide.zoomX / 2).toBeGreaterThanOrEqual(0);
  expect(wide.x + 844 / wide.zoomX / 2).toBeLessThanOrEqual(1600);
});

it("reveals the same decorative margin at both mobile court edges without zooming out", () => {
  for (const [w, h] of [
    [844, 390],
    [932, 430],
    [844, 280],
  ]) {
    const make = (y: number, bottom: number) =>
      new FollowCamera().update(
        w,
        h,
        true,
        { ...focus(800, y), vx: 0, vy: 0 },
        "edge",
        16,
        false,
        96,
        1.2,
        bottom,
      );
    const old = make(900, 0),
      lower = make(900, 96),
      upper = make(0, 96);
    expect(lower.zoomX).toBe(old.zoomX);
    expect(lower.zoomY).toBe(old.zoomY);
    expect(lower.y + h / lower.zoomY / 2).toBeCloseTo(996);
    expect(upper.y - h / upper.zoomY / 2).toBeCloseTo(-96);
    expect(lower.y).toBeGreaterThan(old.y);
    const point = screenToWorld(w / 2, h / 2, w, h, lower);
    expect(point.y).toBe(lower.y);
  }
});

it("scrolls up under a covered top no further than the painted world goes", () => {
  for (const [w, h] of [
    [568, 320],
    [667, 375],
    [852, 393],
  ]) {
    const make = (covered: number, limit?: number) =>
      new FollowCamera().update(
        w,
        h,
        true,
        { ...focus(800, 0), vx: 0, vy: 0 },
        "top",
        16,
        false,
        96,
        1.2,
        96,
        covered,
        limit,
      );
    const top = (v: ReturnType<typeof make>) => v.y - h / v.zoomY / 2;
    // A small badge: the court's top edge just under it, the limit unused.
    expect(top(make(30, 192))).toBeCloseTo(top(make(30)));
    expect(top(make(30, 192))).toBeLessThan(-96);
    // A tall badge and note: stopped where the painted world ends.
    expect(top(make(400))).toBeLessThan(-96 - 192);
    expect(top(make(400, 192))).toBeCloseTo(-96 - 192);
    // The zoom never changes for it.
    expect(make(400, 192).zoomX).toBe(make(0).zoomX);
  }
});

describe("on a court with a phone's controls", () => {
  // A 667×375 phone at 2× (game px), the joystick and the skill buttons'
  // columns as measureRaidControls reports them.
  const [w, h] = [1334, 750];
  const sides = { left: 300, right: 460 };
  const look = (
    x: number,
    y: number,
    withSides: typeof sides | null = sides,
    zoom = 1.2,
    size: [number, number] = [w, h],
  ) => {
    const cam = new FollowCamera();
    const f = { ...focus(x, y), vx: 0, vy: 0 };
    let view = cam.update(
      size[0],
      size[1],
      true,
      f,
      "room:1",
      16,
      false,
      STANDS,
      zoom,
      COURT_APRON,
      0,
      COURT_BEYOND,
      withSides,
    );
    // Settle any easing.
    for (let i = 0; i < 200; i++)
      view = cam.update(
        size[0],
        size[1],
        true,
        f,
        "room:1",
        16,
        false,
        STANDS,
        zoom,
        COURT_APRON,
        0,
        COURT_BEYOND,
        withSides ?? undefined,
      );
    return {
      view,
      sx: (x - view.x) * view.zoomX + size[0] / 2,
      sy: (y - view.y) * view.zoomY + size[1] / 2,
    };
  };
  it("keeps a fighter at the right wall clear of the skill column", () => {
    const { view, sx } = look(1580, 450);
    expect(sx + 30 * view.zoomX).toBeLessThanOrEqual(w - sides.right);
  });
  it("keeps a fighter at the left wall clear of the joystick", () => {
    const { view, sx } = look(20, 450);
    expect(sx - 30 * view.zoomX).toBeGreaterThanOrEqual(sides.left);
  });
  it("keeps a fighter in the bottom-right corner clear and off the screen's bottom", () => {
    const { view, sx, sy } = look(1580, 880);
    expect(sx + 30 * view.zoomX).toBeLessThanOrEqual(w - sides.right);
    expect(sy + 30 * view.zoomY).toBeLessThanOrEqual(h);
  });
  it("never shows past the painted surround", () => {
    for (const size of [
      [w, h],
      [1688, 780],
      [1704, 786],
      [1136, 640],
    ] as [number, number][])
      for (const zoom of [1.2, 1.65])
        for (const [x, y] of [
          [20, 20],
          [1580, 20],
          [1580, 880],
          [20, 880],
        ]) {
          const wide = { left: size[0] * 0.25, right: size[0] * 0.38 };
          const { view } = look(x, y, wide, zoom, size);
          const halfW = size[0] / view.zoomX / 2,
            halfH = size[1] / view.zoomY / 2;
          expect(view.x - halfW).toBeGreaterThanOrEqual(-COURT_SURROUND);
          expect(view.x + halfW).toBeLessThanOrEqual(1600 + COURT_SURROUND);
          expect(view.y + halfH).toBeLessThanOrEqual(
            900 + COURT_APRON + COURT_SURROUND,
          );
        }
  });
  it("without the controls' sides it is today's camera", () => {
    const { view } = look(1580, 880, null);
    const halfW = w / view.zoomX / 2,
      halfH = h / view.zoomY / 2;
    expect(view.x).toBeCloseTo(1600 - halfW, 6);
    expect(view.y).toBeCloseTo(900 + COURT_APRON - halfH, 6);
  });
});

it("puts a lifted focus below the screen's middle, inside the court (a round's end)", () => {
  const camera = new FollowCamera();
  const focus = { x: 800, y: 450, vx: 0, vy: 0 };
  const mid = camera.update(1688, 780, true, focus, "k", 16, true);
  const lifted = new FollowCamera().update(
    1688,
    780,
    true,
    { ...focus, lift: 0.27 },
    "k",
    16,
    true,
  );
  const screenY = (v: typeof mid) => (450 - v.y) * v.zoomY + 780 / 2;
  expect(screenY(mid)).toBeCloseTo(390, 0);
  expect(screenY(lifted) / 780).toBeCloseTo(0.77, 2);
  expect(lifted.zoomY).toBe(mid.zoomY);
});

it("a lifted focus at the court's top may look up past the painted world", () => {
  const focus = { x: 800, y: 20, vx: 0, vy: 0 };
  const args = [1688, 780, true] as const;
  const plain = new FollowCamera().update(
    ...args,
    focus,
    "k",
    16,
    true,
    96,
    1.2,
    0,
    60,
    192,
  );
  const lifted = new FollowCamera().update(
    ...args,
    { ...focus, lift: 0.35 },
    "k",
    16,
    true,
    96,
    1.2,
    0,
    60,
    192,
  );
  const screenY = (v: typeof plain) => (20 - v.y) * v.zoomY + 780 / 2;
  // Played: no further up than the painted world (the fighter high on screen).
  expect(screenY(plain) / 780).toBeLessThan(0.5);
  // After play: where the lift puts it.
  expect(screenY(lifted) / 780).toBeCloseTo(0.85, 2);
});
