import { describe, expect, it, vi } from "vitest";
import {
  blankInput,
  CHARACTERS,
  type CharacterId,
  type Vec,
} from "@arena/shared";
import { Arena } from "../../apps/server/src/simulation.js";
import { fxFor } from "../../apps/client/src/fx-engine";
import { drawLasting } from "../../apps/client/src/skill-fx";
import { holdLiveWire } from "../../apps/client/src/skill-fx/coilemur/live-wire";
import { drawLetGo } from "../../apps/client/src/ultimate-fx/held";
import { hiddenFrom, type Viewer } from "../../apps/client/src/battle/stealth";
import { fakeScene } from "./ultimate-scene";

/*
 * A tether on an enemy who goes into stealth, on its caster's screen: from
 * the server's own match, through what the scene calls, to what is drawn.
 */
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  phaser: () => undefined,
  whenPhaser: () => undefined,
  kit: { fxFor, drawLasting, holdLiveWire },
}));
const { drawTether } = await import("../../apps/client/src/battle/tethers");
const { setState } = await import("../../apps/client/src/app/app-state");

const START = 300,
  /** The tick it hides on, and how long the match goes on after. */
  HIDES = 12,
  LASTS = 45;

/**
 * Its enemy walks down the court, hides, and goes on `way` (1 down, -1 up).
 * What the tether draws on each tick, and where they really stand.
 */
function match(
  caster: CharacterId,
  move: string,
  order: "first" | "last",
  way: 1 | -1,
) {
  const arena = new Arena("HIDE", "duel");
  for (const id of order === "first" ? ["me", "hider"] : ["hider", "me"])
    arena.add(id, id, id === "me" ? caster : "shadopus");
  arena.start();
  arena.phase = "playing";
  arena.deadline = 999;
  arena.obstacles = [];
  const me = arena.players.find((p) => p.id === "me")!,
    hider = arena.players.find((p) => p.id === "hider")!,
    aim = { aimX: 600, aimY: START };
  Object.assign(me, { x: 500, y: START, angle: 0 });
  Object.assign(hider, { x: 600, y: START });
  me.lastInput = { ...blankInput(), ...aim };
  arena.cast(
    me,
    CHARACTERS[caster].skills.find((a) => a.id === move)!,
  );

  const {
      scene: bare,
      outlines,
      lines,
      ellipses,
    } = fakeScene({
      held: true,
    }),
    viewer: Viewer = { id: "me", allied: (p) => p.id === "me" },
    drawnAt = new Map<string, Vec>(),
    scene = new Proxy(bare, {
      get: (it, key) => (key === "positions" ? drawnAt : it[key]),
    }),
    fx = fxFor(scene),
    unseen = new Set<string>(),
    veil = CHARACTERS.shadopus.skills.findIndex((a) => a.kind === "veil");
  fx.setFighters(drawnAt, undefined, unseen);
  return Array.from({ length: LASTS }, (_, i) => {
    hider.lastInput = {
      ...blankInput(),
      ...aim,
      dy: i < HIDES ? 1 : way,
      skill: i === HIDES ? veil : -1,
    };
    arena.tick();
    const state = arena.snapshot(),
      { players } = state;
    setState(state);
    fx.time = 1000 + (i * 1000) / 30;
    for (const all of [outlines, lines, ellipses]) all.length = 0;
    // As the scene does: one place a fighter, moved while it hides too.
    for (const { id, x, y } of players)
      drawnAt.set(id, Object.assign(drawnAt.get(id) ?? {}, { x, y }));
    for (const p of players)
      if (hiddenFrom(viewer, p)) unseen.add(p.id);
      else {
        unseen.delete(p.id);
        const at = { ...drawnAt.get(p.id)! };
        drawTether(scene, { viewer, caster: p, at, lift: 0 });
      }
    drawLetGo(scene);
    return {
      drawn: structuredClone([...outlines, ...lines, ...ellipses]),
      stands: hider.y,
      hidden: unseen.has("hider"),
    };
  });
}

describe.each([
  ["tidefin", "gill-siphon"],
  ["coilemur", "live-wire"],
] as [CharacterId, string][])("%s's %s on an enemy who hides", (id, move) => {
  it.each(["first", "last"] as const)(
    "lets go, and never tells which way they went, its caster moving %s",
    (order) => {
      const down = match(id, move, order, 1),
        up = match(id, move, order, -1),
        hides = down.findIndex((t) => t.hidden);
      expect(hides).toBe(HIDES);
      // It was on them, and they really went two ways.
      expect(down[hides - 1]!.drawn).not.toEqual([]);
      expect(down.at(-1)!.stands - up.at(-1)!.stands).toBeGreaterThan(150);
      expect(down.map((t) => t.drawn)).toEqual(up.map((t) => t.drawn));
      // It takes a moment to let go, then is gone.
      expect(down[hides]!.drawn).not.toEqual([]);
      expect(down.at(-1)!.drawn).toEqual([]);
    },
  );
});
