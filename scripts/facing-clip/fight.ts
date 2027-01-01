/**
 * Opens a fight in the page and hands over its clock: `__begin()` starts it,
 * 30 ticks a second, and `__drawn()` says how each fighter is drawn now.
 */
import type { Page } from "@playwright/test";
import {
  createRoom,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import type { OPTIONS } from "./options";

type Options = typeof OPTIONS;

/** You watch, unless you play: the page draws "me" from its own inputs. */
export const watched = (o: Options) =>
  ["bots", "parade", "posed"].includes(o.who);

/** Nobody's room but theirs: you watch it (as watch-countdown.spec.ts does). */
async function watchRoom(page: Page) {
  await page.evaluate(() => {
    const w = window as any,
      reply = w.__reply;
    w.__snap.code = "WATCH1";
    for (const p of w.__snap.players) if (p.id === "me") p.id = "p0";
    w.__reply = (ev: string, d: unknown) =>
      ev === "watch" ? { ok: true, code: w.__snap.code } : reply(ev, d);
  });
  await page.fill("#code", "WATCH1");
  await page.click("#watch");
}

export async function openFight(page: Page, o: Options) {
  await page.evaluate(
    ([mode, arena, boss]) =>
      mode === "raid"
        ? (window as any).__room("raid", { boss, phase: "playing" })
        : (window as any).__room("pvp", { mode, arena, phase: "playing" }),
    [o.mode, o.court, o.boss] as const,
  );
  await openPlayPanel(page);
  if (watched(o)) await watchRoom(page);
  else await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(
    async ({ o, watched }) => {
      const w = window as any,
        m = await import("/rooms.ts" as string),
        raid = o.mode === "raid",
        code = watched ? "WATCH1" : "PVP123",
        a = raid ? m.createRaidArena(code, o.boss) : new m.Arena(code, o.mode),
        scene = w.__battle.scene.getScene("arena");
      // Past every event the page has seen: it skips ids it knows.
      a.serial = 10_000;
      o.heroes
        .slice(0, o.mode === "duel" ? 2 : 4)
        .forEach((hero: string, i: number) => {
          const id = i || watched ? `p${i + 1}` : "me";
          a.add(id, hero[0]!.toUpperCase() + hero.slice(1), hero);
          const skin = o.skins[i];
          if (skin)
            a.players[i].championLooks = {
              [hero]: { skin: `${hero}-${skin}`, stage: 3 },
            };
          if (o.who === "bots")
            a.bots.set(id, new m.BotBrain(id, o.bot, o.seed + i));
        });
      if (raid) {
        a.configure(1);
        a.raid.seed = o.seed;
      }
      a.start();
      if (!raid) a.arenaId = o.court;
      a.phase = "playing";
      a.deadline = a.time + 170;
      const people = a.players.filter((p: any) => !p.raidBoss);
      // On the classic court, where nothing stands between them.
      const spots: Record<string, number[][]> = {
        // The foe stands below your line, clear of your name and the scoreboard.
        person: [
          [200, 330],
          [410, 480],
        ],
        flee: [
          [830, 350],
          [960, 350],
        ],
        cast: [
          [830, 350],
          [960, 350],
        ],
        circle: [
          [500, 450],
          [690, 450],
        ],
        // Rows apart, on a court with nothing standing on it (cloud-deck).
        parade: [
          [1000, 230],
          [1180, 380],
          [1000, 530],
          [1180, 680],
        ],
        posed: [
          [560, 300],
          [1040, 300],
          [560, 600],
          [1040, 600],
        ],
        bots:
          o.mode === "teams"
            ? [
                [520, 370],
                [520, 500],
                [860, 370],
                [860, 500],
              ]
            : [
                [520, 370],
                [860, 370],
              ],
      };
      // (A run without attacks starts where the one with them does.)
      const starts = spots[o.who === "run" ? "person" : o.who]!;
      people.forEach((p: any, i: number) => {
        if (o.mode === "teams") p.team = i < 2 ? 0 : 1;
        if (!raid) [p.x, p.y] = starts[i]!;
      });
      w.__emit = (ev: string, d: unknown) => {
        if (ev === "input" && !watched) a.enqueue(people[0], d);
      };
      const full = new Map(a.players.map((p: any) => [p.id, p.hp]));
      let tick = 0;
      const send = () => {
        w.__snap = JSON.parse(JSON.stringify(m.packSnapshot(a.snapshot())));
        w.__push();
      };
      const walksBackwards = (p: any) =>
        a.submit(p, {
          ...m.blankInput(),
          seq: p.ack + 1,
          dx: -1,
          dy: 0,
          aimX: p.x + 400,
          aimY: p.y,
          basic: true,
        });
      // One of them: the way it looks, and whether it walks there or attacks.
      // Where it started, unless it walks.
      const poses = () => {
        const { who, x, y, ...does } = w.__does;
        people.forEach((p: any, i: number) => {
          const mine = p.character === who,
            walks = mine && does.walks;
          if (!walks) [p.x, p.y] = starts[i]!;
          a.submit(p, {
            ...m.blankInput(),
            seq: p.ack + 1,
            dx: walks ? x : 0,
            dy: walks ? y : 0,
            aimX: p.x + x * 400,
            aimY: p.y + y * 400,
            basic: mine && !!does.attacks,
          });
        });
      };
      const play = () => {
        const visual = Math.random;
        let s = 0x51a7 + o.seed * 104729 + ++tick * 7919;
        Math.random = () =>
          (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
        // Nobody falls: the fight goes on.
        for (const p of a.players) p.hp = full.get(p.id) ?? p.hp;
        if (o.who === "cast") people[0].ult = 100;
        if (o.who === "parade") people.forEach(walksBackwards);
        if (o.who === "posed") poses();
        // Your inputs arrive in a queue; the server takes them before each tick.
        a.drainInputs();
        a.tick();
        // Your hits push: the one you play against goes back to its spot.
        if (!raid && !watched) [people[1].x, people[1].y] = starts[1]!;
        Math.random = visual;
        send();
      };
      w.__begin = () => setInterval(play, 1000 / 30);
      send();
      const steady = scene.steadyFacing;
      if (o.drawn.before && steady)
        steady.angleOf = (_: string, _now: number, h: any) =>
          h.attacking ? h.aim : (h.walk ?? h.aim);
      const byFace = (rig: any) => {
        if (!o.drawn.trailByFace || !rig || rig.trailByFace) return;
        const render = rig.render.bind(rig);
        rig.trailByFace = true;
        rig.render = (pose: any, ...rest: unknown[]) =>
          render({ ...pose, moveAngle: undefined }, ...rest);
      };
      w.__drawn = () =>
        people.map((p: any) => {
          const rig = scene.rigs.get(p.id),
            seen = scene.cameras.main.worldView;
          byFace(rig);
          return {
            id: p.id,
            hero: p.character,
            view: rig?.dir ?? null,
            state: rig?.controller.state ?? null,
            aim: p.angle,
            vx: p.vx,
            vy: p.vy,
            dash: p.dashUntil > a.time,
            // Where it stands in the picture, 0 to 1.
            at: rig && [
              (rig.root.x - seen.x) / seen.width,
              (rig.root.y - seen.y) / seen.height,
            ],
          };
        });
    },
    { o, watched: watched(o) },
  );
}
