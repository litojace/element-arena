// A recorded raid played in the running client, a server tick at a time, on a
// clock that stands still between frames: the same fight, frame for frame, for
// today's effects and the new ones.
import type { Page } from "playwright";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { drawAttacksAnew } from "../../tests/visual/boss-attacks";
import { launchBrowser } from "./browser";
import { flatCover, type View } from "./flat-cover";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

/** The visual harness (tests/visual/vite.config.ts) this draws in. */
const HARNESS = `http://localhost:${process.env.VISUAL_PORT ?? 4292}`;
/**
 * Pictures that are a flat dark over the court, not an effect in it: Thunder
 * Snore's is as wide as its Quiet Zone allows, which shrinks by the chapter.
 */
const DARKS = ["gloom-0"];
/** The server's ticks a second, and so the film's frames. */
export const FPS = 30;

export type Level = "high" | "medium" | "low" | "reduced";
export interface Size {
  width: number;
  height: number;
  scale: number;
}
/** One moment of the fight as recorded (scripts/game-sfx/boss-stage.ts). */
export interface Recording {
  snaps: unknown[];
  skills: { id: string; name: string; from: number; to: number }[];
  warnings: { attack: string; from: number; at: number }[];
  meta: { boss: RaidBossId };
}
/** More inputs than the client sends between two snapshots. */
const INPUTS_A_PUSH = 100;
/** What one drawn frame cost. */
export interface FrameCost {
  glow: number;
  essential: number;
  smoke: number;
  particles: number;
  /** Painted effect pictures' area, in screens (the engine's and the flipbook's). */
  pictures: number;
  /**
   * What lies over the court in one layer, in screens: flat color
   * (flat-cover.ts), and the part in view of a picture over half the view or
   * more, or of a dark laid over the court (DARKS), however wide.
   */
  flat: number;
  draws: number;
  /** The game's own step, its drawing waited for (ms, this machine's). */
  ms: number;
}

/**
 * Counts draw calls and keeps the real clock, before the game's code runs.
 * `counting` only counts them, many times faster: covers and particles are the
 * same, frame times mean nothing.
 */
function instrument(counting: boolean) {
  const w = window as any;
  w.__realNow = performance.now.bind(performance);
  w.__draws = 0;
  w.__counting = counting;
  for (const type of [WebGLRenderingContext, WebGL2RenderingContext])
    for (const name of ["drawArrays", "drawElements"] as const) {
      const draw = type.prototype[name] as (...args: number[]) => void;
      (type.prototype as any)[name] = function (...args: number[]) {
        w.__draws++;
        if (!w.__counting) draw.apply(this, args);
      };
    }
}
/** Holds the battle at one graphics level (Auto would measure this machine). */
function holdLevel(level: Level) {
  const put = (key: string, value: string) => localStorage.setItem(key, value);
  put("ea-perf", "1");
  put(
    "ea-graphics",
    level === "medium" ? "auto" : level.replace("reduced", "high"),
  );
  if (level === "reduced") put("ea-reduce-motion", "on");
  if (level !== "medium") return;
  put("ea-battle-learned", "2");
  put("ea-battle-quality", "medium");
  put("ea-battle-ceiling", JSON.stringify({ level: "medium", at: Date.now() }));
}

export class RaidPlayer {
  /**
   * The last input the server has answered. The client moves its own fighter
   * ahead by every one it hasn't: resting on a frame would blow it out of a
   * gust more than a second before the gust.
   */
  private answered = 0;
  private constructor(
    private page: Page,
    private recording: Recording,
  ) {}

  static async open(
    recording: Recording,
    level: Level,
    size: Size,
    counting: boolean,
    /** The boss's attacks drawn anew, or version 1's. */
    redrawn: boolean,
    work: (player: RaidPlayer) => Promise<void>,
  ) {
    const browser = await launchBrowser();
    try {
      const page = await browser.newPage({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: size.scale,
        isMobile: true,
        hasTouch: true,
        baseURL: HARNESS,
      });
      page.on("pageerror", (e) => console.error("page error:", e.message));
      await work(
        await RaidPlayer.on(page, recording, level, counting, redrawn),
      );
    } finally {
      await browser.close();
    }
  }
  /** The same in a page the caller opened (a phone's, nothing in it yet). */
  static async on(
    page: Page,
    recording: Recording,
    level: Level,
    counting: boolean,
    redrawn: boolean,
  ) {
    await exposeBattleGame(page, "__game");
    // tsx names inner functions through this helper; the page has none.
    await page.addInitScript("window.__name = (f) => f");
    await page.addInitScript(instrument, counting);
    await page.addInitScript(holdLevel, level);
    if (process.env.FIRE_LOOK) await page.addInitScript((look) => localStorage.setItem("ea-fire-look", look), process.env.FIRE_LOOK);
    await page.clock.install();
    await openHub(page);
    await page.evaluate(
      (boss) => (window as any).__room("raid", { boss }),
      recording.meta.boss,
    );
    await drawAttacksAnew(page, recording.meta.boss, redrawn);
    await openPlayPanel(page);
    await createRoom(page);
    // The battle loads for the raid it plays: the harness's own rolls its
    // trait, and Tidelotl's islands would be painted at two sizes.
    await page.evaluate((snap) => {
      (window as any).__snap = snap;
    }, recording.snaps[0]);
    await pushUntilBattle(page);
    // From here on only step() moves the clock: a slow screenshot no longer
    // lets the scene run on by itself.
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
    const player = new RaidPlayer(page, recording);
    await player.timeSteps();
    // The read-outs that measure it stay out of the pictures, and so does
    // the harness's own toast ("Character selection is unavailable").
    await page.addStyleTag({
      content:
        // A won raid's results wait 2.4 s (style.css, raid-victory-reveal), but
        // in real time, which a paused clock lets run out in a few frames.
        "#arena-overlay.raid-victory-reveal { animation: none !important; visibility: hidden !important } " +
        "#toast, .perf-overlay, .perf-panel, [class*=perf-] { display: none !important }",
    });
    return player;
  }
  private timeSteps() {
    return this.page.evaluate(() => {
      const w = window as any,
        { events, renderer } = w.__game,
        pixel = new Uint8Array(4);
      let from = 0,
        drawn = 0;
      w.__steps = [];
      events.on("prestep", () => {
        from = w.__realNow();
        drawn = w.__draws;
      });
      events.on("postrender", () => {
        // Wait for the drawing itself, not only for its commands.
        const { gl } = renderer;
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        w.__steps.push({ ms: w.__realNow() - from, draws: w.__draws - drawn });
      });
      const { list } = w.__game.scene.getScene("arena").children,
        prototype = Object.getPrototypeOf(
          list.find((o: any) => o.commandBuffer),
        ),
        { clear } = prototype;
      prototype.clear = function () {
        this.__wiped = true;
        return clear.call(this);
      };
    });
  }
  private push(frame: number) {
    this.answered += INPUTS_A_PUSH;
    // As text: Playwright packs an object value by value, and a raid with four
    // raiders took a third of a second a frame that way.
    return this.page.evaluate(
      ([snap, ack, frame]) => {
        const w = window as any;
        // The effects roll their bits' sizes and ways: the same for a frame
        // each time it is played, or its cost would differ from run to run.
        let roll = frame + 1;
        Math.random = () => (roll = (roll * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 3; i++) Math.random();
        w.__snap = JSON.parse(snap);
        for (const player of w.__snap.players) player.ack = ack;
        w.__push();
      },
      [
        JSON.stringify(this.recording.snaps[frame]),
        this.answered,
        frame,
      ] as const,
    );
  }
  /** Its attacks drawn anew from the next tick on, or as in version 1. */
  redraw(on: boolean) {
    return drawAttacksAnew(this.page, this.recording.meta.boss, on);
  }
  /** Rests on `frame` until the camera has arrived and its art has loaded. */
  async settle(frame: number) {
    for (let i = 0; i < 45; i++) {
      await this.push(frame);
      await this.page.clock.runFor(1000 / FPS);
      if (i === 5) await this.page.waitForTimeout(1200);
    }
  }
  /** Whether the frames from here on are only counted, not drawn. */
  onlyCount(counting: boolean) {
    return this.page.evaluate((on) => {
      (window as any).__counting = on;
    }, counting);
  }
  private async tick(frame: number) {
    await this.push(frame);
    await this.page.clock.runFor(1000 / FPS);
  }
  /** Plays one tick; returns only how long drawing it took (ms). */
  async time(frame: number): Promise<number> {
    await this.tick(frame);
    return this.page.evaluate(() =>
      Math.max(
        0,
        ...(window as any).__steps.splice(0).map((x: { ms: number }) => x.ms),
      ),
    );
  }
  /** Plays one tick; returns what drawing it cost. */
  async step(frame: number): Promise<FrameCost> {
    await this.tick(frame);
    const { layers, wide, view, ...cost } = await this.page.evaluate(
      (darks) => {
        const w = window as any,
          s = w.__arenaPerf.fx(),
          steps = w.__steps.splice(0),
          scene = w.__game.scene.getScene("arena"),
          { zoom } = scene.cameras.main,
          screen = scene.scale.width * scene.scale.height;
        let pictures = s.pictureCover ?? 0;
        const sight = scene.cameras.main.worldView,
          wide: number[] = [];
        for (const o of scene.children.list) {
          if (
            o.visible &&
            o.texture?.key?.startsWith("boss-skills-") &&
            (darks.includes(o.frame.name) ||
              o.displayWidth * o.displayHeight >
                (sight.width * sight.height) / 2)
          ) {
            pictures -=
              (o.displayWidth * o.displayHeight * zoom * zoom) / screen;
            const box = o.getBounds(),
              seen = (from: number, to: number, a: number, b: number) =>
                Math.max(0, Math.min(to, b) - Math.max(from, a));
            wide.push(
              (seen(box.x, box.right, sight.x, sight.right) *
                seen(box.y, box.bottom, sight.y, sight.bottom)) /
                (sight.width * sight.height),
            );
          }
          if (o.visible && o.texture?.key === "raid-spell-flipbook")
            pictures +=
              (o.displayWidth * o.displayHeight * zoom * zoom) / screen;
        }
        return {
          glow: s.glowCover,
          essential: s.essentialCover,
          smoke: s.softCover,
          particles: s.particles,
          pictures,
          draws: Math.max(0, ...steps.map((x: any) => x.draws)),
          ms: Math.max(0, ...steps.map((x: any) => x.ms)),
          // What is wiped and drawn again every frame: the effects, not the court.
          layers: scene.children.list
            .filter((o: any) => o.visible && o.__wiped)
            .map((o: any) => {
              o.__wiped = false;
              return Array.from(o.commandBuffer, Number);
            }) as number[][],
          wide,
          view: (({ x, y, width, height }) => ({ x, y, width, height }))(
            scene.cameras.main.worldView,
          ) as View,
        };
      },
      DARKS,
    );
    return {
      ...cost,
      flat:
        layers.reduce((sum, layer) => sum + flatCover(layer, view), 0) +
        wide.reduce((sum, cover) => sum + cover, 0),
    };
  }
  /** What every texture of the fight takes in memory (MB). */
  textures(): Promise<number> {
    return this.page.evaluate(() => {
      const { textures } = (window as any).__game,
        seen = new Set<unknown>();
      let bytes = 0;
      for (const key of textures.getTextureKeys())
        for (const source of textures.get(key).source) {
          if (seen.has(source.image)) continue;
          seen.add(source.image);
          bytes += source.width * source.height * 4;
        }
      return bytes / 2 ** 20;
    });
  }
  /** The attacks' pictures on this frame by name, the widest first (screens). */
  parts(): Promise<[name: string, cover: number][]> {
    return this.page.evaluate(() => {
      const scene = (window as any).__game.scene.getScene("arena"),
        { zoom } = scene.cameras.main,
        screen = scene.scale.width * scene.scale.height,
        by: Record<string, number> = {};
      for (const o of scene.children.list)
        if (o.visible && o.texture?.key?.startsWith("boss-skills-"))
          by[o.frame.name] =
            (by[o.frame.name] ?? 0) +
            (o.displayWidth * o.displayHeight * zoom * zoom) / screen;
      return Object.entries(by).sort((a, b) => b[1] - a[1]);
    });
  }
  level(): Promise<string> {
    return this.page.evaluate(() => (window as any).__arenaPerf.quality());
  }
  shot(path: string) {
    return this.page.screenshot({ path, animations: "allow" });
  }
}
