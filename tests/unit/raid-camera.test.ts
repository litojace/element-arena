import { describe, expect, it } from "vitest";

import {
  RaidCamera,
  raidCameraView,
  raidFollowCentre,
  raidFollowZoom,
  raidDreaming,
  raidThreatsNear,
  RAID_OVERSCROLL,
  THREAT_REACH,
} from "../../apps/client/src/raid-camera";
import {
  arenaViewport,
  PHONE_PVP_ZOOM,
} from "../../apps/client/src/arena-viewport";
import { edgeSpot } from "../../apps/client/src/ally-bearings";

// A notched phone in landscape (852×393 CSS px) at 2× density, raid HUD 120 px.
const W = 1704,
  H = 786,
  HUD = 120;

function visibleWorld(view: ReturnType<typeof raidCameraView>) {
  return {
    left: view.x - W / view.zoomX / 2,
    right: view.x + W / view.zoomX / 2,
    // Below the HUD only.
    top: view.y + (HUD - H / 2) / view.zoomY,
    bottom: view.y + H / view.zoomY / 2,
  };
}
const follow = (
  cam: RaidCamera,
  focus: { x: number; y: number } | undefined,
  opts: {
    follow?: boolean;
    reduced?: boolean;
    frames?: number;
    key?: string;
  } = {},
) => {
  let view = raidCameraView(W, H, HUD);
  for (let i = 0; i < (opts.frames ?? 1); i++)
    view = cam.update(
      W,
      H,
      HUD,
      opts.follow ?? true,
      focus && { ...focus, vx: 0, vy: 0 },
      { x: 800, y: 300 },
      opts.key ?? "room:1:me",
      16,
      opts.reduced ?? false,
    );
  return view;
};

describe("raid camera on phones", () => {
  it("sits halfway between the whole court and a PvP match's zoom (owner, 16 Dec 2026)", () => {
    const overview = raidCameraView(W, H, HUD).zoomX;
    const pvp = arenaViewport(W, H, true).zoomX * PHONE_PVP_ZOOM;
    const view = follow(new RaidCamera(), { x: 300, y: 700 });
    expect(view.zoomX).toBeCloseTo(Math.sqrt(overview * pvp), 6);
    // Fighters bigger than the whole court shows them, not as close as PvP.
    expect(view.zoomX / overview).toBeGreaterThan(1.2);
    expect(pvp / view.zoomX).toBeGreaterThan(1.2);
  });

  it("keeps the raider well inside the view and stays on the court", () => {
    for (const p of [
      { x: 20, y: 20 },
      { x: 1580, y: 880 },
      { x: 800, y: 450 },
      { x: 60, y: 870 },
    ]) {
      const r = visibleWorld(follow(new RaidCamera(), p));
      expect(p.x).toBeGreaterThan(r.left);
      expect(p.x).toBeLessThan(r.right);
      expect(p.y).toBeGreaterThan(r.top);
      expect(p.y).toBeLessThan(r.bottom);
      // Past the walls by at most RAID_OVERSCROLL (the painted world shows).
      expect(r.left).toBeGreaterThanOrEqual(-RAID_OVERSCROLL - 0.01);
      expect(r.right).toBeLessThanOrEqual(1600 + RAID_OVERSCROLL + 0.01);
      expect(r.top).toBeGreaterThanOrEqual(-RAID_OVERSCROLL - 0.01);
      expect(r.bottom).toBeLessThanOrEqual(900 + RAID_OVERSCROLL + 0.01);
    }
  });

  it("a raider by a wall stands well in from the screen's edge", () => {
    for (const p of [
      { x: 20, y: 450 },
      { x: 1580, y: 450 },
      { x: 800, y: 880 },
    ]) {
      const view = follow(new RaidCamera(), p);
      const sx = (p.x - view.x) * view.zoomX + W / 2,
        sy = (p.y - view.y) * view.zoomY + H / 2;
      const inset = 100 * view.zoomX;
      expect(sx).toBeGreaterThan(inset);
      expect(sx).toBeLessThan(W - inset);
      expect(sy).toBeLessThan(H - inset);
    }
  });

  it("leans toward the boss, but not past the raider's margin", () => {
    // Closer than the court's width (as a tablet-sized phone can be), so
    // there is room to lean.
    const zoom = Math.max(W / 1600, (H - HUD) / 900) * 1.3;
    const alone = raidFollowCentre(
      W,
      H,
      HUD,
      zoom,
      { x: 700, y: 600 },
      { x: 0, y: 0 },
    );
    const leaning = raidFollowCentre(
      W,
      H,
      HUD,
      zoom,
      { x: 700, y: 600 },
      { x: 0, y: 0 },
      { x: 1300, y: 600 },
    );
    expect(leaning.x).toBeGreaterThan(alone.x);
    const halfW = W / zoom / 2;
    expect(leaning.x - 700).toBeLessThanOrEqual(halfW * 0.62 + 0.01);
  });

  it("keeps what a story's Keeper wears over its head below the HUD, while the raider still fits", () => {
    const zoom = raidFollowZoom(W, H, HUD);
    const top = (raider: { x: number; y: number }, headroom?: number) => {
      const c = raidFollowCentre(
        W,
        H,
        HUD,
        zoom,
        raider,
        { x: 0, y: 0 },
        {
          x: 800,
          y: 200,
          headroom,
        },
      );
      return c.y - H / 2 / zoom + HUD / zoom;
    };
    // The whole court's top, unlike a view that only leans toward the boss.
    expect(top({ x: 800, y: 640 })).toBeGreaterThan(200 - 128);
    expect(top({ x: 800, y: 640 }, 128)).toBeCloseTo(200 - 128, 3);
    // You come first: never pushed out of the view for it.
    const height = (H - HUD) / zoom;
    expect(top({ x: 800, y: 880 }, 128)).toBeGreaterThan(200 - 128);
    expect(top({ x: 800, y: 880 }, 128) + height).toBeGreaterThan(880);
  });

  it("keeps one zoom while the raider moves: a cast never pulls it out (owner, 16 Dec 2026)", () => {
    const cam = new RaidCamera();
    const zoom = raidFollowZoom(W, H, HUD);
    for (const p of [
      { x: 300, y: 700 },
      { x: 1500, y: 100 },
      { x: 800, y: 450 },
    ])
      expect(follow(cam, p, { frames: 60 }).zoomX).toBe(zoom);
  });

  it("keeps its zoom when the HUD grows a line for a cast's callout; a resize changes it", () => {
    const cam = new RaidCamera();
    const step = (hud: number, w = W, h = H) =>
      cam.update(
        w,
        h,
        hud,
        true,
        { x: 300, y: 700, vx: 0, vy: 0 },
        { x: 800, y: 300 },
        "room:1:me",
        16,
        false,
      );
    let view = step(HUD);
    const zoom = view.zoomX;
    for (let i = 0; i < 200; i++) view = step(HUD + 40);
    expect(view.zoomX).toBe(zoom);
    for (let i = 0; i < 400; i++) view = step(HUD, W * 1.2, H);
    expect(view.zoomX).toBeCloseTo(raidFollowZoom(W * 1.2, H, HUD), 6);
  });

  it("holds its view between chapters and at the end, instead of pulling out", () => {
    const cam = new RaidCamera();
    const playing = follow(cam, { x: 300, y: 700 }, { frames: 200 });
    // Nobody to follow (the phase is not "playing"): the view stays put.
    expect(follow(cam, undefined, { frames: 200 })).toEqual(playing);
    // A new fight with nobody to follow yet starts on the overview.
    expect(follow(new RaidCamera(), undefined, { key: "room:2:me" })).toEqual(
      raidCameraView(W, H, HUD),
    );
  });

  it("keeps the overview on desktop and with reduced motion", () => {
    const overview = raidCameraView(W, H, HUD);
    expect(
      follow(new RaidCamera(), { x: 300, y: 700 }, { follow: false }),
    ).toEqual(overview);
    expect(
      follow(new RaidCamera(), { x: 300, y: 700 }, { reduced: true }),
    ).toEqual(overview);
  });
});

describe("a dream on a phone", () => {
  const dream = { until: 20 } as never;
  it("is a running dream or a dream's warning, nothing else", () => {
    const none = { warnings: [] };
    expect(raidDreaming(none, 10)).toBe(false);
    expect(raidDreaming({ ...none, dream }, 10)).toBe(true);
    expect(raidDreaming({ ...none, dream }, 25)).toBe(false);
    for (const kind of ["dream-sequence", "twin-dream", "dream-tide"])
      expect(raidDreaming({ warnings: [{ kind }] } as never, 30)).toBe(true);
    for (const kind of ["hightide", "volley", "wave", "breaker"])
      expect(raidDreaming({ warnings: [{ kind }] } as never, 30)).toBe(false);
  });
  it("shows the whole court for the dream, eased out once and back in once", () => {
    const cam = new RaidCamera();
    const overview = raidCameraView(W, H, HUD);
    const steady = raidFollowZoom(W, H, HUD);
    const step = (dreaming: boolean) =>
      cam.update(
        W,
        H,
        HUD,
        true,
        { x: 300, y: 700, vx: 0, vy: 0 },
        { x: 800, y: 300 },
        "room:1:me",
        16,
        false,
        undefined,
        dreaming,
      );
    let view = step(false);
    expect(view.zoomX).toBe(steady);
    let last = view.zoomX,
      biggest = 0;
    for (let i = 0; i < 300; i++) {
      view = step(true);
      biggest = Math.max(biggest, last / view.zoomX);
      last = view.zoomX;
    }
    expect(view).toEqual(overview);
    // No jump: at most a few per cent a frame.
    expect(biggest).toBeLessThan(1.06);
    for (let i = 0; i < 300; i++) view = step(false);
    expect(view.zoomX).toBe(steady);
  });
});

describe("a Keeper's phase on a phone: its stage in view", () => {
  // The three rings of chapter 6's "A Place to Land" (world px).
  const STAGE = { left: 535, top: 195, right: 1065, bottom: 625 };
  // CSS px; the HUD with its callout line; the joystick's and the skill
  // buttons' columns, as measured in the game at each size.
  const PHONES = [
    { w: 667, h: 375, top: 48, left: 128, right: 238 },
    { w: 844, h: 390, top: 48, left: 165, right: 250 },
    { w: 852, h: 393, top: 48, left: 205, right: 280 },
  ];
  const tag = 64;
  const run = (
    cam: RaidCamera,
    { w, h, top, left, right }: (typeof PHONES)[number],
    raider: { x: number; y: number },
    stage: typeof STAGE | undefined,
    frames = 600,
  ) => {
    let view = raidCameraView(w, h, top);
    for (let i = 0; i < frames; i++)
      view = cam.update(
        w,
        h,
        top,
        true,
        { ...raider, vx: 0, vy: 0 },
        { x: 800, y: 660 },
        "k",
        16,
        false,
        { left, right },
        false,
        [],
        stage && { ...stage, tag },
      );
    const x = (at: number) => (at - view.x) * view.zoomX + w / 2,
      y = (at: number) => (at - view.y) * view.zoomY + h / 2;
    return { view, x, y };
  };
  it("shows all of it under the HUD with room for a name tag, clear of the controls, wherever in it you stand", () => {
    for (const phone of PHONES)
      for (const raider of [
        { x: 800, y: 260 },
        { x: 600, y: 560 },
        { x: 1000, y: 560 },
        { x: 760, y: 700 },
      ]) {
        const { view, x, y } = run(new RaidCamera(), phone, raider, STAGE);
        expect(x(STAGE.left)).toBeGreaterThanOrEqual(phone.left);
        expect(x(STAGE.right)).toBeLessThanOrEqual(phone.w - phone.right);
        expect(y(STAGE.top) - tag).toBeGreaterThanOrEqual(phone.top);
        expect(y(STAGE.bottom)).toBeLessThanOrEqual(phone.h);
        expect(view.zoomX).toBeLessThanOrEqual(
          raidFollowZoom(phone.w, phone.h, phone.top),
        );
      }
  });
  it("a whole gust out of the outer edge of your ring leaves you and the far ring clear of the controls", () => {
    // 220 px out from the hover, from the left ring and from the right one.
    for (const phone of PHONES)
      for (const x of [338, 1262]) {
        const { view, x: at } = run(
          new RaidCamera(),
          phone,
          { x, y: 440 },
          STAGE,
        );
        for (const edge of [x, STAGE.left, STAGE.right]) {
          expect(at(edge)).toBeGreaterThanOrEqual(phone.left - 0.5);
          expect(at(edge)).toBeLessThanOrEqual(phone.w - phone.right + 0.5);
        }
        // A touch further out, no more: never a jump to the whole court.
        expect(view.zoomX).toBeGreaterThan(
          raidFollowZoom(phone.w, phone.h, phone.top) * 0.85,
        );
      }
  });
  it("still keeps you in sight and clear of the controls when you walk away from it", () => {
    const [, phone] = PHONES;
    for (const raider of [
      { x: 60, y: 850 },
      { x: 1540, y: 850 },
      { x: 60, y: 60 },
    ]) {
      const { x, y } = run(new RaidCamera(), phone!, raider, STAGE);
      expect(x(raider.x)).toBeGreaterThanOrEqual(phone!.left - 0.5);
      expect(x(raider.x)).toBeLessThanOrEqual(phone!.w - phone!.right + 0.5);
      expect(y(raider.y)).toBeGreaterThan(phone!.top);
      expect(y(raider.y)).toBeLessThan(phone!.h);
    }
  });
  it("glides to it, never in a jump", () => {
    const [phone] = PHONES;
    const cam = new RaidCamera();
    let last = run(cam, phone!, { x: 600, y: 560 }, undefined).view;
    for (let i = 0; i < 300; i++) {
      const { view } = run(cam, phone!, { x: 600, y: 560 }, STAGE, 1);
      const slid = Math.hypot(view.x - last.x, view.y - last.y) * view.zoomX;
      expect(slid).toBeLessThan(5);
      expect(last.zoomX / view.zoomX).toBeLessThan(1.03);
      last = view;
    }
  });
});

describe("edgeSpot", () => {
  const box = { left: 10, top: 60, right: 410, bottom: 260 };
  it("puts an off-screen point's marker on the box edge, toward it", () => {
    const right = edgeSpot(1000, 160, box);
    expect(right.x).toBeCloseTo(410);
    expect(right.y).toBeCloseTo(160);
    expect(right.angle).toBeCloseTo(0);
    const up = edgeSpot(210, -500, box);
    expect(up.y).toBeCloseTo(60);
    expect(up.x).toBeCloseTo(210);
    const corner = edgeSpot(5000, 5000, box);
    expect(corner.x).toBeLessThanOrEqual(410.01);
    expect(corner.y).toBeLessThanOrEqual(260.01);
  });
});

describe("clear of the touch controls", () => {
  // The joystick reaches 30% in from the left, the skill buttons 30% from the right.
  const SIDES = { left: W * 0.3, right: W * 0.3 };
  const settle = (
    cam: RaidCamera,
    raider: { x: number; y: number },
    boss: { x: number; y: number } | undefined,
    threats: { x: number; y: number }[] = [],
  ) => {
    let view = raidCameraView(W, H, HUD);
    for (let i = 0; i < 300; i++)
      view = cam.update(
        W,
        H,
        HUD,
        true,
        { ...raider, vx: 0, vy: 0 },
        boss,
        "k",
        16,
        false,
        SIDES,
        false,
        threats,
      );
    return view;
  };
  const screenX = (view: ReturnType<typeof raidCameraView>, x: number) =>
    (x - view.x) * view.zoomX + W / 2;
  it("keeps your raider between the joystick and the buttons, even at a wall", () => {
    for (const x of [20, 300, 800, 1300, 1580]) {
      const view = settle(new RaidCamera(), { x, y: 600 }, undefined);
      const sx = screenX(view, x);
      expect(sx).toBeGreaterThanOrEqual(SIDES.left - 0.5);
      expect(sx).toBeLessThanOrEqual(W - SIDES.right + 0.5);
    }
  });
  it("keeps the boss clear too when both fit", () => {
    const view = settle(
      new RaidCamera(),
      { x: 600, y: 500 },
      { x: 1000, y: 450 },
    );
    const bx = screenX(view, 1000);
    // With a fighter's half-width (55 world px) to spare.
    expect(bx).toBeLessThanOrEqual(W - SIDES.right - 55 * view.zoomX + 0.5);
    expect(screenX(view, 600)).toBeGreaterThanOrEqual(SIDES.left - 0.5);
  });
});

describe("landing circles near you, clear of the touch controls", () => {
  // A 667x375 phone at 2x (game px), as measured in the visual harness: the
  // joystick's right edge 148 CSS px in, the buttons' left edge at 426.
  const PW = 1334,
    PH = 750,
    PHUD = 90;
  const SIDES = { left: 148 * 2, right: (667 - 426) * 2 };
  const settle = (
    raider: { x: number; y: number },
    boss: { x: number; y: number },
    threats: { x: number; y: number }[],
  ) => {
    const cam = new RaidCamera();
    let view = raidCameraView(PW, PH, PHUD);
    for (let i = 0; i < 300; i++)
      view = cam.update(
        PW,
        PH,
        PHUD,
        true,
        { ...raider, vx: 0, vy: 0 },
        boss,
        "k",
        16,
        false,
        SIDES,
        false,
        threats,
      );
    return view;
  };
  const screenX = (view: ReturnType<typeof raidCameraView>, x: number) =>
    (x - view.x) * view.zoomX + PW / 2;
  // Issue #1427: Shade Pounce's copies chase you away from the boss, the
  // side the camera's lean toward the boss pushes to the screen's edge; at
  // 667x375 a circle at you had its paw (22 world px) under a skill button.
  it("keeps a chasing circle's paw clear of the buttons, and you too", () => {
    const raider = { x: 583, y: 523 },
      boss = { x: 560, y: 300 },
      circle = { x: 800, y: 640 };
    // Without the rule its paw sat about 13 CSS px under the buttons here.
    const view = settle(raider, boss, [circle]);
    expect(screenX(view, circle.x) + 22 * view.zoomX).toBeLessThanOrEqual(
      PW - SIDES.right,
    );
    expect(screenX(view, raider.x)).toBeGreaterThanOrEqual(SIDES.left);
    expect(screenX(view, raider.x)).toBeLessThanOrEqual(PW - SIDES.right);
  });
  it("puts you first: a circle that can't fit with you is left", () => {
    const raider = { x: 400, y: 450 },
      far = { x: 400 + THREAT_REACH, y: 450 };
    const view = settle(raider, { x: 300, y: 450 }, [
      far,
      { x: 400 - THREAT_REACH, y: 450 },
    ]);
    expect(screenX(view, raider.x)).toBeGreaterThanOrEqual(SIDES.left);
    expect(screenX(view, raider.x)).toBeLessThanOrEqual(PW - SIDES.right);
  });
  it("counts only landing circles within reach, nearest first", () => {
    const me = { x: 500, y: 500 };
    expect(
      raidThreatsNear(
        [
          { kind: "pounce", x: 700, y: 500 },
          { kind: "pounce", x: 560, y: 500 },
          { kind: "pounce", x: 500 + THREAT_REACH + 1, y: 500 },
          { kind: "lunge", x: 520, y: 500 },
        ],
        me,
      ),
    ).toEqual([
      { x: 560, y: 500 },
      { x: 700, y: 500 },
    ]);
  });
});

describe("underControls", () => {
  it("is true in the joystick's and the buttons' columns only", async () => {
    const { underControls } = await import("../../apps/client/src/raid-camera");
    const sides = { left: 300, right: 500 };
    expect(underControls(100, 1700, sides)).toBe(true);
    expect(underControls(800, 1700, sides)).toBe(false);
    expect(underControls(1300, 1700, sides)).toBe(true);
    expect(underControls(100, 1700, { left: 0, right: 0 })).toBe(false);
  });
});

describe("the controls' sides before they are laid out", () => {
  it("measures again at most every quarter second, and keeps the first full measure", async () => {
    const { controlSidesRetry } =
      await import("../../apps/client/src/raid-camera");
    let calls = 0,
      sides = { left: 0, right: 0 };
    const kept: { left: number; right: number }[] = [];
    const now = controlSidesRetry(
      () => (calls++, sides),
      (s) => kept.push(s),
    );
    // Every frame of a briefing (60 fps for a second): layout reads at
    // most four times, not sixty (CLAUDE.md: never read layout every frame).
    for (let t = 0; t < 1000; t += 1000 / 60) now(t);
    expect(calls).toBeLessThanOrEqual(4);
    sides = { left: 300, right: 460 };
    now(1300);
    expect(now(1301)).toEqual(sides);
    expect(kept).toEqual([sides]);
  });
});
