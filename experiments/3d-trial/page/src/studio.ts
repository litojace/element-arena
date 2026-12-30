// A plain stage to judge a model on: window.studio(view, clip, time) draws one still.
import * as THREE from "three";
import { model, picture } from "./assets";
import { figure } from "./designs/figure";
import { DESIGN_LOOKS, type DesignName } from "./designs/looks";
import { type ClipName, heroModel } from "./hero/model";
import type { Grasp } from "./hero/hands";
import type { MoodName } from "./hero/moods";
import type { SoundShape } from "./hero/mouth-shape";
import { LOOKS, type Version } from "./hero/look";
import { Pipeline } from "./render/pipeline";
import { lightRig } from "./render/toon";

const canvas = document.querySelector("canvas")!;
const gl = new THREE.WebGLRenderer({
  canvas,
  antialias: false,
  preserveDrawingBuffer: true,
});
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
const pipe = new Pipeline(gl);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#8fb0c9");
const sun = new THREE.DirectionalLight("#fff6e6", 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.radius = 4;
sun.shadow.normalBias = 0.034;
Object.assign(sun.shadow.camera, {
  left: -1.4,
  right: 1.4,
  top: 1.8,
  bottom: -1.2,
  near: 0.1,
  far: 12,
});
scene.add(
  sun,
  sun.target,
  new THREE.HemisphereLight("#e6f0ff", "#d8b892", 1.75),
);
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(3, 48).rotateX(-Math.PI / 2),
  new THREE.MeshLambertMaterial({ color: "#8fb0c9" }),
);
floor.receiveShadow = true;
scene.add(floor);

/** One who has bones and clips, or a design standing still. */
async function subject(name: string) {
  const look = LOOKS[name as Version];
  if (!look && name in DESIGN_LOOKS)
    return { ...(await figure(name as DesignName)), clips: null, hands: null };
  if (!look) throw new Error(`studio: there is no hero called ${name}`);
  return heroModel(
    await model(look.files),
    await picture(`${look.files}.webp`),
    await picture(`${look.files}-face.png`, { flip: true }),
    look,
  );
}
const hero = await subject(
  new URLSearchParams(location.search).get("hero") ?? "b",
);
scene.add(hero.root);
const mixer = new THREE.AnimationMixer(hero.root);
const VIEWS: Record<string, [number, number]> = {
  front: [0, 4],
  left: [-90, 4],
  back: [180, 4],
  right: [90, 4],
  quarter: [-35, 14],
  game: [-25, 42],
};
/** A named view, or "yaw,pitch" in degrees. */
function viewOf(name: string): [number, number] {
  const view = VIEWS[name] ?? name.split(",").map(Number);
  if (view.length !== 2 || view.some(Number.isNaN))
    throw new Error(`studio: there is no view called ${name}`);
  return view as [number, number];
}

Object.assign(window, {
  studio(
    view: string,
    clip: ClipName | "rest",
    at: number,
    size: number,
    o: {
      mood?: MoodName;
      says?: SoundShape;
      lids?: number;
      grasp?: Grasp;
      zoom?: number;
      y?: number;
      /** A bone to look at, rather than his middle. */
      at?: string;
    } = {},
  ) {
    mixer.stopAllAction();
    if (clip !== "rest" && hero.clips) {
      const a = mixer.clipAction(hero.clips[clip]);
      a.play();
      mixer.setTime(at);
    }
    hero.face.feel(o.mood ?? "calm");
    hero.face.say(o.says ?? null);
    hero.face.update(1); // settled
    hero.hands?.pose(o.grasp ?? (clip === "run" ? "fist" : "rest"));
    if (o.lids !== undefined) hero.face.shut(o.lids);
    const [yaw, pitch] = viewOf(view).map((d) => (d * Math.PI) / 180) as [
      number,
      number,
    ];
    const cam = new THREE.PerspectiveCamera(20 / (o.zoom ?? 1), 1, 0.1, 50);
    const mid = new THREE.Vector3(0, o.y ?? 0.78, 0);
    if (o.at && hero.clips) {
      const b = hero.bones.get(o.at);
      if (!b) throw new Error(`studio: there is no bone called ${o.at}`);
      hero.root.updateMatrixWorld(true);
      b.getWorldPosition(mid);
    }
    cam.position
      .set(
        Math.sin(yaw) * Math.cos(pitch),
        Math.sin(pitch),
        Math.cos(yaw) * Math.cos(pitch),
      )
      .multiplyScalar(5.2)
      .add(mid);
    cam.lookAt(mid);
    // The light keeps to the viewer's upper left, as in the game's drawings.
    const s = new THREE.Vector3(-0.5, 0.95, 0.75)
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
      .normalize();
    lightRig.sun.copy(s);
    sun.position.copy(s).multiplyScalar(5).add(mid);
    sun.target.position.copy(mid);
    pipe.size(size, size, 1, 4);
    pipe.render(scene, cam);
  },
  ready: true,
});
