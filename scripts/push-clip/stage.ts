/**
 * A scene's fight in the page: the game's server on Playwright's clock, and
 * frames drawn when asked. The clips (push-clip.spec.ts) and the test
 * (tests/visual/push-slide.spec.ts) both play it.
 */
import type { Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { pauseClock } from "../../tests/visual/paused-clock";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import type { Scene } from "./scenes";

/** How the snapshots travel: ms each way, and how much later some come. */
export interface Wire {
  latency: number;
  jitter: number;
}

/** What `__drawn()` tells of the pushed fighter. */
export interface Drawn {
  x: number;
  y: number;
  /** The way it is drawn, and what its rig is doing. */
  view: string;
  state: string;
  /** How far left or right the last hit's number stands of its body (px). */
  number: number | null;
  /** From where you are drawn to where it is (world px). */
  apart: number;
  server: [number, number];
  phase: string;
}

/**
 * The scene's fight, the server on the page's clock. It ticks from the start,
 * so the client settles on its beat; `__begin()` starts the scene.
 */
async function setUp(page: Page, scene: Scene, wire: Wire) {
  await page.evaluate(
    async ({ scene, species, latency, jitter }) => {
      const w = window as any,
        m = await import("/rooms.ts" as string);
      const a = new m.Arena("PVP123", scene.mode);
      a.serial = 10_000;
      scene.fighters.forEach((f, i) =>
        a.add(
          i ? `p${i}` : "me",
          f.hero[0].toUpperCase() + f.hero.slice(1),
          f.hero,
        ),
      );
      a.start();
      a.arenaId = "classic";
      a.phase = "playing";
      a.deadline = a.time + 170;
      a.players.forEach((p: any, i: number) => {
        const f = scene.fighters[i];
        if (scene.mode === "teams") p.team = i < 2 ? 0 : 1;
        [p.x, p.y] = f.at;
        p.ult = 100;
        if (f.hp) p.hp = f.hp;
        if (f.pet)
          p.pet = {
            species: species[f.pet],
            skin: f.pet,
            power: false,
          };
        for (const kind of f.suffers ?? []) a.status(p, kind, 60, "me");
      });
      const me = a.players[0],
        foe = a.players[scene.foe],
        full = me.hp;
      let tick = -Infinity,
        last = 0,
        s = 0x5eed;
      const chance = () =>
        (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      /** What `who` presses this tick: the scene's ability, aimed at the foe. */
      const doing = (who: number) => {
        const d = scene.does.find((d) => d.who === who && d.tick === tick),
          kit = m.CHARACTERS[scene.fighters[who].hero],
          skill = kit.skills.findIndex((s: any) => s.id === d?.ability),
          basic = kit.basic.id === d?.ability;
        if (d && !basic && skill < 0)
          throw new Error(`push-clip: ${kit.id} has no "${d.ability}"`);
        // Everyone aims at the foe, and the foe at you.
        const aim = who === scene.foe ? me : foe;
        return { aimX: aim.x, aimY: aim.y, basic, skill };
      };
      // You stand still; the scene presses your buttons.
      let mine: object | undefined;
      w.__emit = (ev: string, d: any) => {
        if (ev !== "input") return;
        setTimeout(() => {
          a.enqueue(me, { ...d, ...(mine ?? { basic: false, skill: -1 }) });
          mine = undefined;
        }, latency);
      };
      const send = (snap: unknown, after: number) => {
        // Late ones keep their order, as on the wire.
        last = Math.max(last, performance.now() + after);
        setTimeout(() => {
          w.__snap = snap;
          w.__push();
        }, last - performance.now());
      };
      const play = () => {
        tick++;
        me.hp = full;
        const now = doing(0);
        if (now.basic || now.skill >= 0) mine = now;
        a.players.forEach((p: any, i: number) => {
          if (i)
            a.submit(p, {
              ...m.blankInput(),
              seq: p.ack + 1,
              dx: tick >= 0 ? (scene.fighters[i].runs ?? 0) : 0,
              ...doing(i),
            });
        });
        a.drainInputs();
        a.tick();
        send(
          JSON.parse(JSON.stringify(m.packSnapshot(a.snapshot()))),
          latency + chance() * jitter,
        );
      };
      w.__begin = () => (tick = -1);
      setInterval(play, 1000 / 30);
      w.__drawn = () => {
        const battle = w.__clipGame.scene.getScene("arena"),
          at = battle.positions.get(foe.id),
          you = battle.positions.get("me"),
          rig = battle.rigs.get(foe.id),
          number = battle.children.list
            .filter((o: any) => o.type === "Text" && /^[−-]\d+$/.test(o.text))
            .at(-1);
        return {
          x: at.x,
          y: at.y,
          view: rig.dir,
          state: rig.controller.state,
          number: number ? number.getCenter().x - at.x : null,
          apart: Math.hypot(at.x - you.x, at.y - you.y),
          server: [foe.x, foe.y],
          phase: a.phase,
        };
      };
    },
    {
      scene,
      species: Object.fromEntries(
        scene.fighters.flatMap(({ pet }) =>
          pet ? [[pet, PET_SKIN_BY_ID[pet]!.species]] : [],
        ),
      ),
      latency: wire.latency,
      jitter: wire.jitter,
    },
  );
}

/**
 * From here on a frame is drawn when `step` says, not on the fake clock's
 * own 16 ms: so 30 and 120 Hz screens can be measured too.
 */
async function holdFrames(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    let queue = new Map<number, FrameRequestCallback>(),
      id = 1e6;
    window.requestAnimationFrame = (cb) => (queue.set(++id, cb), id);
    window.cancelAnimationFrame = (n) => void queue.delete(n);
    w.__frame = () => {
      const due = queue;
      queue = new Map();
      for (const cb of due.values()) cb(performance.now());
    };
  });
}

/** The clock moves on `ms`, then one frame is drawn. */
export async function step(page: Page, ms: number) {
  await page.clock.runFor(ms);
  await page.evaluate(() => (window as any).__frame());
}

/** From a page with its clock installed to the scene about to begin. */
export async function openStage(page: Page, scene: Scene, wire: Wire) {
  await exposeBattleGame(page, "__clipGame");
  await openHub(page);
  await page.evaluate(
    (mode) => (window as any).__room("pvp", { mode, phase: "playing" }),
    scene.mode,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await pauseClock(page);
  await setUp(page, scene, wire);
  await holdFrames(page);
  // The fighters' art loads (real time), and the client's playback settles
  // on this server's beat (120 snapshots).
  for (let i = 0; i < 130; i++) {
    await step(page, 33);
    if (i % 3 === 0) await page.waitForTimeout(50);
  }
  await page.evaluate(() => (window as any).__begin());
}

/** Plays the scene at `fps`, and says where each frame drew the pushed one. */
export async function play(
  page: Page,
  scene: Scene,
  fps: number,
  drew: (frame: number) => Promise<unknown> = async () => undefined,
) {
  const drawn: (Drawn & { at: number })[] = [];
  // Whole milliseconds, as the clock steps, on the frame rate's own beat.
  let at = 0;
  for (let f = 1; f <= (scene.ticks / 30) * fps; f++) {
    const to = Math.round((f * 1000) / fps);
    await step(page, to - at);
    at = to;
    drawn.push({
      at,
      ...(await page.evaluate(() => (window as any).__drawn() as Drawn)),
    });
    await drew(f - 1);
  }
  return drawn;
}
