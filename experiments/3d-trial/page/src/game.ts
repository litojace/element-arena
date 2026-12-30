import * as THREE from "three";
import { model, picture } from "./assets";
import { View } from "./camera";
import { Combat } from "./combat/combat";
import { Dummy } from "./combat/dummy";
import { Effects } from "./combat/effects";
import type { Attack } from "./combat/kit";
import { Hero } from "./hero/hero";
import type { Look } from "./hero/look";
import { heroModel } from "./hero/model";
import { Marks } from "./hud/marks";
import { Pipeline } from "./render/pipeline";
import { LEVELS, type Level } from "./render/quality";
import type { Sound } from "./sound";
import { layout } from "./world/layout";
import { lilyMarsh, type Marsh } from "./world/marsh";
import { moment } from "./world/moment";
import { Bubble } from "./hud/bubble";
import { Chat } from "./talk/chat";
import { LINES } from "./talk/lines";
import { Talk } from "./talk/talk";
import { Voice } from "./talk/voice";

/** The whole trial, one step at a time. */
export class Game {
  readonly view = new View();
  readonly scene: THREE.Scene;
  private level: Level = "High";
  private pipe: Pipeline;
  private want = new THREE.Vector3();
  private flash = 0;

  static async load(gl: THREE.WebGLRenderer, sound: Sound, look: Look, step: () => void) {
    const track = <T>(p: Promise<T>) => p.then((v) => (step(), v));
    const scene = new THREE.Scene();
    const [marsh, shape, skin, faces] = await Promise.all([track(lilyMarsh(scene)), track(model(look.files)), track(picture(`${look.files}.webp`)), track(picture(`${look.files}-face.png`, { flip: true }))]);
    return new Game(gl, scene, marsh, heroModel(shape, skin, faces, look), sound);
  }

  readonly hero: Hero;
  readonly dummies: Dummy[];
  readonly combat: Combat;
  readonly marks: Marks;
  private fx: Effects;
  readonly talk: Talk;
  readonly chat: Chat;
  private bubble = new Bubble();
  private step: THREE.Mesh;

  private constructor(
    private gl: THREE.WebGLRenderer,
    scene: THREE.Scene,
    private marsh: Marsh,
    shape: ReturnType<typeof heroModel>,
    sound: Sound,
  ) {
    this.scene = scene;
    this.pipe = new Pipeline(gl);
    const floor = (x: number, z: number) => marsh.land.height(x, z);
    this.hero = new Hero(shape, floor);
    this.fx = new Effects(scene, floor);
    this.dummies = layout.dummies.map((d) => new Dummy(marsh.pieces, d, floor(d.x, d.z), shape.ink));
    this.marks = new Marks(this.dummies);
    this.combat = new Combat(this.hero, this.dummies, this.fx, {
      damage: (at, n, big) => this.marks.damage(at, n, big),
      sound: (name, volume) => sound.play(name, volume),
      punch: (k) => this.view.punch(k),
      storm: () => this.talk.now || this.talk.say(LINES.storm),
      flash: (k) => (this.flash = Math.max(this.flash, k)),
    });
    this.talk = new Talk(this.hero, new Voice(sound));
    this.chat = new Chat(this.hero, this.view, this.talk);
    this.step = foothold();
    scene.add(shape.root, this.step, ...this.dummies.map((d) => d.root));
    this.view.snap(this.hero.at);
  }

  use(what: Attack) {
    this.chat.leave();
    return this.combat.use(what);
  }

  setLevel(level: Level, width: number, height: number, pixels: number) {
    this.level = level;
    const l = LEVELS[level];
    this.pipe.bloomOn = l.bloom;
    this.pipe.size(width, height, Math.min(pixels, l.ratio), l.samples);
    this.marsh.grass.thickness(l.grass);
    this.marsh.light.sharpness(l.shadow);
    this.fx.plenty = l.plenty;
    this.view.size(width, height);
    this.marks.size(width, height);
  }

  /** push: the stick, right and down on the screen. */
  update(dt: number, push: { x: number; y: number }) {
    moment.time.value += dt;
    const { yaw } = this.view;
    this.want.set(push.x * Math.cos(yaw) + push.y * Math.sin(yaw), 0, push.y * Math.cos(yaw) - push.x * Math.sin(yaw));
    const foot = this.hero.update(dt, this.want, this.view.camera.position);
    if (foot) this.fx.dust(this.hero.at, 2, 0.5, 0.17);
    moment.hero.value.copy(this.hero.at);
    this.combat.update(dt);
    this.talk.update(dt);
    this.chat.update(push.x !== 0 || push.y !== 0);
    this.view.update(dt, this.hero.at, this.want);
    this.fx.update(dt, this.view.camera, this.combat.draw);
    this.marsh.light.follow(this.hero.at);
    this.marks.update(dt, this.view.camera);
    this.bubble.update(this.talk.now, this.hero.mouthpiece(this.view.yaw), this.view.camera, this.marks);
    this.step.position.set(this.hero.at.x, this.hero.at.y + 0.05, this.hero.at.z);
    this.flash *= Math.exp(-dt * 11);
    this.pipe.flash.value = this.flash;
    this.pipe.dusk.value = this.combat.dusk;
  }

  render() {
    this.pipe.render(this.scene, this.view.camera);
  }

  /** For measuring: what one frame drew. */
  get load() {
    const { calls, triangles } = this.gl.info.render;
    return { calls, triangles, level: this.level };
  }
}

/** The soft dark spot right under him, which the sun's shadow alone leaves out. */
function foothold() {
  const m = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 24).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }",
      fragmentShader: "varying vec2 vUv; void main() { gl_FragColor = vec4( 0.05, 0.06, 0.03, 0.42 * pow( max( 0.0, 1.0 - 2.0 * length( vUv - 0.5 ) ), 1.3 ) ); }",
    }),
  );
  m.renderOrder = 1;
  return m;
}
