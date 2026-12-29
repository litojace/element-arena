// The four Voltkits to choose from, side by side on Lily Marsh in the game's own
// light and lens: window.lineup(width, height, nearer, lower) draws one still and says
// where each one's feet are on it.
import * as THREE from "three";
import { View } from "./camera";
import { figure } from "./designs/figure";
import { DESIGN_NAMES } from "./designs/looks";
import { Pipeline } from "./render/pipeline";
import { LEVELS } from "./render/quality";
import { lilyMarsh } from "./world/marsh";

const APART = 1.62;
const MIDDLE = new THREE.Vector3(1.4, 0, 1.75) /* open grass, clear of pond, path and dummies */;

const canvas = document.querySelector("canvas")!;
const gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
const pipe = new Pipeline(gl);
const scene = new THREE.Scene();
const [marsh, ...figures] = await Promise.all([lilyMarsh(scene), ...DESIGN_NAMES.map(figure)]);
figures.forEach(({ root }, i) => {
  const x = MIDDLE.x + (i - (figures.length - 1) / 2) * APART;
  root.position.set(x, marsh.land.height(x, MIDDLE.z), MIDDLE.z);
  scene.add(root);
});
MIDDLE.y = marsh.land.height(MIDDLE.x, MIDDLE.z);
marsh.grass.thickness(LEVELS.High.grass);
marsh.light.sharpness(LEVELS.High.shadow);
marsh.light.follow(MIDDLE);

Object.assign(window, {
  /** nearer: how many times larger than in play; lower: degrees the camera comes down. */
  lineup(width: number, height: number, nearer: number, lower: number) {
    const view = new View();
    view.size(width, height);
    view.camera.zoom = nearer;
    view.camera.updateProjectionMatrix();
    view.turn(0, (-lower * Math.PI) / 180);
    view.snap(MIDDLE);
    view.update(0, MIDDLE, new THREE.Vector3());
    pipe.size(width, height, 1, LEVELS.High.samples);
    pipe.render(scene, view.camera);
    return figures.map(({ root }) => {
      const p = root.position.clone().add(new THREE.Vector3(0, 0, 0.35)).project(view.camera);
      return { x: ((p.x + 1) / 2) * width, y: ((1 - p.y) / 2) * height };
    });
  },
  ready: true,
});
