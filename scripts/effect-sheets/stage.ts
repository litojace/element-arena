/**
 * A real match on the visual harness whose clock moves only in steps, for
 * stills of effects at exact moments (README.md).
 */
import type { Browser, Page } from "@playwright/test";
import {
  ARENAS,
  CHARACTERS,
  ULT_SLOT,
  type Ability,
  type ArenaId,
  type CharacterId,
} from "@arena/shared";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";

export const FPS = 30;
const VIEW = {
  width: Number(process.env.WIDTH) || 844,
  height: Number(process.env.HEIGHT) || 390,
};
/** Everything over the court but the fighters' own plates (HUD=1 keeps it). */
const HIDE_HUD = `#arena-overlay, #battle-hud, #hud, .battle-hud, .touch-pad, .touch-pad * { visibility: hidden !important; }`;

/** Which way a fighter looks, seen from the camera (its angle). */
const FACING = { front: Math.PI / 2, left: Math.PI, back: -Math.PI / 2 };

export interface Seat {
  id: string;
  champion: string;
  /** Where it stands, from the first fighter. */
  dx: number;
  dy: number;
  look?: Record<string, string>;
  skin?: string;
  /** Kept turned this way, whatever it aims at. */
  facing?: keyof typeof FACING;
  /** Its side (default 0). */
  team?: 0 | 1;
  /** Walks to and fro from its spot, turning round after this many seconds. */
  stroll?: number;
  /** It casts whenever the first does, at the first or at `aimsAt`. */
  casts?: boolean;
  /** The id of the fighter it aims at, in place of the first. */
  aimsAt?: string;
  /** The way it walks from the cast on, each from -1 to 1. */
  walk?: [number, number];
  /** Round upgrades it has taken (packages/shared RITES), by id. */
  rites?: string[];
}

/** How far the target stands, by how the ultimate reaches (world units). */
const TARGET_AT: Partial<Record<CharacterId, number>> = {
  auralynx: 120,
  coilemur: 180,
  shadopus: 130,
  pangrove: 130,
  terradon: 170,
};
export const targetDistance = (id: CharacterId) => TARGET_AT[id] ?? 215;

/** What the first fighter casts: a skill's slot, or its basic attack, held. */
export type Slot = number | "basic";
/** A champion's move by its slot. */
export function moveOf(id: CharacterId, slot: Slot): Ability {
  const { basic, skills } = CHARACTERS[id];
  const move = slot === "basic" ? basic : skills[slot];
  if (!move)
    throw new Error(
      `moveOf: ${id} has no move "${slot}" (basic, or 0 to ${skills.length - 1})`,
    );
  return move;
}
/** How far the target stands from a basic or skill: well inside its reach. */
export function moveDistance(id: CharacterId, slot: Slot) {
  const { range, radius } = moveOf(id, slot);
  return Math.round(Math.min(215, Math.max(80, (range || radius) * 0.65)));
}

/** A move's caster and whom it is cast at. */
export function castSeats(
  id: CharacterId,
  dx = targetDistance(id),
  caster: Partial<Seat> = {},
): Seat[] {
  return [
    { id: "me", champion: id, dx: 0, dy: 0, ...caster },
    {
      id: "Target",
      champion: id === "voltkit" ? "cindrake" : "voltkit",
      dx,
      dy: 0,
      // Sunlink heals an ally.
      team: id === "sunbara" ? 0 : 1,
    },
  ];
}

/**
 * Auto stays at the level it learned. It judges a device by its frame times,
 * and `step` moves the page's clock 30 frames a second: slow to Auto, which
 * left Medium for Low part way through a long measurement.
 */
async function holdLevel(page: Page) {
  await page.evaluate(async () => {
    const url = (window as any)
      .__loaded()
      .find((name: string) => /\/battle-quality\.ts(\?|$)/.test(name));
    if (!url) throw new Error("holdLevel: battle-quality.ts was not loaded");
    const { BattleQualityGovernor } = await import(url);
    BattleQualityGovernor.prototype.frame = () => undefined;
  });
}
/** The level Auto last settled on in this page (it writes each change). */
export const learnedLevel = (page: Page) =>
  page.evaluate(() => localStorage.getItem("ea-battle-quality"));

/** `baseURL`: another checkout's harness (default: this one's). */
export async function openMatch(
  browser: Browser,
  baseURL?: string,
): Promise<Page> {
  const context = await browser.newContext({
    ...(baseURL ? { baseURL } : {}),
    viewport: VIEW,
    deviceScaleFactor: Number(process.env.DSF) || 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript(
    ([graphics, reduced]) => {
      // Medium is only ever Auto's choice: let it have learned it, as a phone
      // that settled there keeps it.
      if (graphics === "medium") {
        (window as any).__graphicsAuto = true;
        localStorage.setItem("ea-battle-learned", "2");
        localStorage.setItem("ea-battle-quality", "medium");
        localStorage.setItem(
          "ea-battle-ceiling",
          JSON.stringify({ level: "medium", at: Date.now() }),
        );
      } else localStorage.setItem("ea-graphics", graphics as string);
      if (reduced) localStorage.setItem("ea-reduce-motion", "on");
    },
    [process.env.GRAPHICS ?? "high", process.env.MOTION === "reduced"] as const,
  );
  // Real time and what was loaded, for measuring: the page's own clock moves
  // only in steps and knows neither.
  await page.addInitScript(() => {
    (window as any).__realNow = performance.now.bind(performance);
    // A browser remembers 250 loads unless told to; the harness makes more.
    performance.setResourceTimingBufferSize(20_000);
    (window as any).__loaded = () =>
      real("resource").map((r: PerformanceEntry) => r.name);
    const real = performance.getEntriesByType.bind(performance);
  });
  await exposeBattleGame(page, "__battle");
  await page.clock.install();
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "teams", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (process.env.GRAPHICS === "medium") await holdLevel(page);
  if (!process.env.HUD) await page.addStyleTag({ content: HIDE_HUD });
  return page;
}

/**
 * One frame: the arena's tick, then the game's. With `parts`, the game's
 * time moves on in that many smaller steps, `each` called after every one:
 * slow motion, for what is over in a frame or two.
 */
export async function step(
  page: Page,
  frames = 1,
  parts = 1,
  each?: (part: number) => Promise<void>,
) {
  for (let i = 0; i < frames; i++) {
    await page.evaluate(() => (window as any).__tick());
    for (let part = 0; part < parts; part++) {
      await page.clock.runFor(1000 / FPS / parts);
      await each?.(part);
    }
  }
}

/**
 * Where on a court two fighters `dx` apart have the most clear floor round
 * them, away from what blocks and what hurts: a planter in the lane hides
 * the caster and stops a throw.
 */
export function clearLane(court: string, dx: number): [number, number] {
  const arena = ARENAS[court as ArenaId];
  if (!arena)
    throw new Error(
      `clearLane: no court "${court}" (courts: ${Object.keys(ARENAS).join(", ")})`,
    );
  const blocks = [
    ...arena.obstacles,
    ...arena.hazards.map(
      (h) =>
        h.rect ?? {
          x: h.x - h.radius,
          y: h.y - h.radius,
          w: h.radius * 2,
          h: h.radius * 2,
        },
    ),
  ];
  const clear = (x: number, y: number) =>
    Math.min(
      ...blocks.map((o) => {
        const across = Math.max(o.x - (x + dx), x - (o.x + o.w), 0),
          down = Math.max(o.y - y, y - (o.y + o.h), 0);
        return Math.hypot(across, down);
      }),
    );
  let best: [number, number] = [0, 0],
    room = -1;
  for (let x = 260; x + dx <= 1340; x += 20)
    for (let y = 360; y <= 600; y += 20)
      if (clear(x, y) > room) [best, room] = [[x, y], clear(x, y)];
  return best;
}

/** Far off to the right on side 1: without a foe the round would end by
 * itself, seconds before it is filmed. */
const FOE: Seat = { id: "foe", champion: "mossloth", dx: 0, dy: 0, team: 1 };
const FOE_AT = [1500, 610];

/**
 * Seat a new match of teams. All on side 0 unless a seat says otherwise, so
 * all of them celebrate a won round.
 */
export async function seat(
  page: Page,
  wanted: Seat[],
  { court = "classic", at = [640, 470] } = {},
) {
  const seats = wanted.some((s) => s.team === 1)
    ? wanted
    : [...wanted, { ...FOE, dx: FOE_AT[0] - at[0]!, dy: FOE_AT[1] - at[1]! }];
  await page.evaluate(
    async ({ seats, court, at, facing, fps, called }) => {
      const w = window as any;
      const m = await import("/rooms.ts" as string);
      const a = new m.Arena("PVP123", "teams");
      // Carry on the event numbering (the client skips events it has passed).
      a.serial = w.__arena?.serial ?? 0;
      for (const s of seats) a.add(s.id, called ?? s.id, s.champion);
      a.start();
      a.arenaId = court;
      a.phase = "playing";
      a.deadline = a.time + 185;
      a.players.forEach((p: any, i: number) => {
        const s = seats[i];
        p.x = at[0] + s.dx;
        p.y = at[1] + s.dy;
        p.team = s.team ?? 0;
        if (s.look) p.raidLook = s.look;
        if (s.rites) p.rites = s.rites;
        if (s.skin)
          p.championLooks = { [s.champion]: { skin: s.skin, stage: 3 } };
      });
      w.__arena = a;
      w.__casting = undefined;
      // The client's own inputs count as answered: with them outstanding it
      // draws wind-ups and foes' zones as if the server were far behind it.
      const emit = w.__emit;
      w.__emit = (ev: string, data: any) => {
        if (ev === "input") w.__sentSeq = data?.seq ?? w.__sentSeq;
        // A seat kept turned one way aims that way too: the client turns your
        // own fighter from its own input, at the foe, and the two would take
        // turns, picture by picture.
        const held = facing[seats[0]!.facing!];
        if (ev === "input" && held !== undefined) {
          const { x, y } = a.players[0];
          data.aimX = x + Math.cos(held) * 200;
          data.aimY = y + Math.sin(held) * 200;
        }
        emit?.(ev, data);
      };
      let strolled = 0;
      w.__tick = () => {
        // The first fighter's ultimate (and any seat's that casts too), its
        // aim held on the second: a slow cast lands where the aim is when it
        // ends. From then on whoever walks, walks. A basic attack is held.
        if (w.__casting) {
          const slot = w.__casting.cast;
          if (slot !== "basic") w.__casting = {};
          seats.forEach((s, i) => {
            const p = a.players[i],
              casts = i === 0 || s.casts,
              // A spot on the court given by aimAtSpot, or a fighter.
              aim =
                (i === 0 && w.__aimSpot) ||
                (a.players.find((q: any) => q.id === s.aimsAt) ??
                  a.players[i ? 0 : 1]);
            if (!casts && !s.walk) return;
            if (casts && slot === m.ULT_SLOT) p.ult = 100;
            const [dx, dy] = s.walk ?? [0, 0];
            a.submit(p, {
              ...m.blankInput(),
              seq: p.ack + 1,
              dx,
              dy,
              aimX: aim.x,
              aimY: aim.y,
              ...(!casts || slot === undefined
                ? {}
                : slot === "basic"
                  ? { basic: true }
                  : { skill: slot }),
            });
          });
        }
        strolled++;
        seats.forEach((s, i) => {
          if (!s.stroll) return;
          const p = a.players[i];
          const dx = Math.floor(strolled / (s.stroll * fps)) % 2 ? -1 : 1;
          const aim = { aimX: p.x + dx * 200, aimY: p.y };
          a.submit(p, { ...m.blankInput(), seq: p.ack + 1, dx, ...aim });
        });
        for (const p of a.players) p.hp = Math.max(p.hp, 100);
        a.tick();
        seats.forEach((s, i) => {
          if (s.facing) a.players[i].angle = facing[s.facing];
        });
        const snap = a.snapshot();
        const mine = snap.players.find((p: any) => p.id === "me");
        if (mine && w.__sentSeq) mine.ack = w.__sentSeq;
        w.__snap = structuredClone(m.packSnapshot(snap));
        w.__push();
      };
    },
    { seats, court, at, facing: FACING, fps: FPS, called: process.env.CALLED },
  );
  // The fighters' art loads in real time.
  for (let i = 0; i < 3; i++) {
    await step(page, 8);
    await page.waitForTimeout(700);
  }
  // From here time moves only in steps; the camera comes to rest first.
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  await step(page, 45);
}

/** Start a phase of the round: its greeting or its celebration. */
export const startPhase = (page: Page, phase: "countdown" | "intermission") =>
  page.evaluate((phase) => {
    const a = (window as any).__arena;
    a.phase = phase;
    a.deadline = a.time + 30;
    if (phase === "intermission") a.roundWinnerTeam = 0;
  }, phase);

/** The first fighter casts a move at the second on the next frame. */
export const cast = (page: Page, slot: Slot) =>
  page.evaluate(
    (slot) => void ((window as any).__casting = { cast: slot }),
    slot,
  );
/** From now on the first fighter aims at a spot on the court (null: at the second). */
export const aimAtSpot = (page: Page, spot: { x: number; y: number } | null) =>
  page.evaluate((spot) => void ((window as any).__aimSpot = spot), spot);
export const castUltimate = (page: Page) => cast(page, ULT_SLOT);

/** Which way each fighter is drawn at this moment, by its id. */
export const drawnFacings = (
  page: Page,
): Promise<Record<string, string | undefined>> =>
  page.evaluate(() => {
    const scene = (window as any).__battle.scene.scenes.find(
      (s: any) => s.positions,
    );
    return Object.fromEntries(
      [...scene.positions].map(([id, at]: [string, any]) => [id, at.looks]),
    );
  });

/** Where a fighter's feet are on the page, and page pixels per world unit. */
export const onPage = (page: Page, id: string) =>
  page.evaluate((id) => {
    const w = window as any;
    const p = w.__arena.players.find((p: any) => p.id === id);
    const cam = w.__battle.scene.scenes
      .map((s: any) => s.cameras?.main)
      .find(Boolean);
    const box = w.__battle.canvas.getBoundingClientRect();
    const v = cam.worldView;
    return {
      x: box.x + ((p.x - v.x) / v.width) * box.width,
      y: box.y + ((p.y - v.y) / v.height) * box.height,
      unit: box.width / v.width,
      unitY: box.height / v.height,
    };
  }, id);
