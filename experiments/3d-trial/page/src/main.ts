import * as THREE from "three";
import type { Attack } from "./combat/kit";
import { Game } from "./game";
import { Controls } from "./hud/controls";
import { LOOKS, type Version } from "./hero/look";
import { Hud, loading, trouble } from "./hud/hud";
import { Quality } from "./render/quality";
import { LINES } from "./talk/lines";
import { Sound } from "./sound";

const canvas = document.querySelector<HTMLCanvasElement>("#view")!;
const asked = new URLSearchParams(location.search);
/** The tests move time themselves. */
const byHand = asked.has("by-hand");
/** The design the owner chose, unless the address asks for another: ?hero=a, ?hero=b. */
const look = LOOKS[(asked.get("hero") ?? "anime") as Version] ?? LOOKS.anime;

async function start() {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: byHand });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFShadowMap;
  const sound = new Sound();
  let done = 0;
  loading(0.06);
  const game = await Game.load(gl, sound, look, () => loading(++done / 5));

  // ?view=usual starts with the game's higher camera.
  if (asked.get("view") === "usual") game.view.stand("usual");
  game.view.snap(game.hero.at);

  // Any first touch, on a button too: phones let a page sound only from there.
  for (const touch of ["pointerdown", "pointerup", "keydown"]) addEventListener(touch, () => void sound.wake(), true);
  const quality = new Quality(() => resize());
  const hud = new Hud({
    level: () => (quality.next(), hud.reading(quality.fps, quality.level, quality.auto)),
    sound: () => (sound.on = !sound.on),
    center: () => (game.view.reset(), (turned = 0), hud.turned(false)),
    height: () => (game.view.stand(game.view.height === "low" ? "usual" : "low"), game.view.height),
    chat: () => (hud.seenHint(), game.chat.ask()),
  });
  let turned = 0;
  /** An attack tapped a moment too early: it goes off as soon as it can. */
  let early: { what: Attack; left: number } | null = null;
  const controls = new Controls(canvas, {
    turn(dx, dy) {
      game.view.turn(dx, dy);
      turned += Math.abs(dx) + Math.abs(dy);
      if (turned > 0.25) {
        hud.seenHint();
        hud.turned(true);
      }
    },
    zoom: (k) => (game.view.zoom(k), hud.turned(true)),
    press: (what) => void (early = game.use(what) ? null : { what, left: 0.35 }),
  });

  function resize() {
    game.setLevel(quality.level, innerWidth, innerHeight, devicePixelRatio);
  }
  addEventListener("resize", resize);
  resize();

  const step = (dt: number) => {
    if (early && (game.use(early.what) || (early.left -= dt) <= 0)) early = null;
    if (controls.held) game.use(controls.held);
    game.update(dt, controls.push);
    hud.waits(game.combat.wait);
  };
  // Every shader is made before the curtain goes up: the storm's first bolt must not stutter.
  game.update(0.016, controls.push);
  await gl.compileAsync(game.scene, game.view.camera);
  game.render();
  loading(1);
  hud.show(game.view.height);
  Object.assign(window, { trial: { game, step, draw: () => game.render(), push: controls.push, quality, ready: true } });
  if (byHand) return;
  setTimeout(() => game.talk.now || game.talk.say(LINES.hello), 900);

  let last = performance.now();
  gl.setAnimationLoop((now: number) => {
    const real = (now - last) / 1000;
    last = now;
    if (quality.frame(real)) hud.reading(quality.fps, quality.level, quality.auto);
    step(Math.min(0.05, real));
    game.render();
  });
}

start().catch((e) => {
  console.error("the trial couldn't start:", e);
  trouble(e);
});
