import * as THREE from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { outlineMaterial, toonMaterial } from "../render/toon";
import { Face } from "./face";

export const CLIPS = ["idle", "run", "attackR", "attackL", "lance", "storm", "hit", "victory"] as const;
export type ClipName = (typeof CLIPS)[number];

/** Voltkit as he is drawn: skin, ink, face, bones, clips. What he does is hero.ts's. */
export interface HeroModel {
  root: THREE.Object3D;
  bones: Map<string, THREE.Bone>;
  clips: Record<ClipName, THREE.AnimationClip>;
  face: Face;
  ink: { value: number };
  /** Light added over the whole figure (a hit's flash, a charge). */
  flash: THREE.Color;
  glow: { value: number };
}

export function heroModel(gltf: GLTF, skin: THREE.Texture, faces: THREE.Texture): HeroModel {
  const root = gltf.scene;
  const bones = new Map<string, THREE.Bone>();
  const meshes: THREE.SkinnedMesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.set(o.name, o as THREE.Bone);
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(o as THREE.SkinnedMesh);
  });
  const body = meshes.find((m) => m.name === "voltkit"),
    face3d = meshes.find((m) => m.name === "face");
  if (!body || !face3d) throw new Error(`hero model: found meshes ${meshes.map((m) => m.name)}, wanted voltkit and face`);
  const ink = { value: 0.0017 },
    glow = { value: 1 },
    face = new Face(faces);
  body.material = toonMaterial({ map: skin, finish: true, rim: 0.62, warm: 0.7, uniforms: { glowPower: glow } });
  const flash = (body.material as THREE.Material).userData.uniforms.flash.value as THREE.Color;
  face.material.userData.uniforms.flash.value = flash;
  face3d.material = face.material;
  const shell = new THREE.SkinnedMesh(body.geometry, outlineMaterial(skin, ink));
  shell.name = "ink";
  shell.bind(body.skeleton, body.bindMatrix);
  body.parent!.add(shell);
  for (const m of [body, face3d, shell]) m.frustumCulled = false;
  body.castShadow = body.receiveShadow = true;
  face3d.receiveShadow = true;
  face3d.renderOrder = 1;
  const clips = {} as Record<ClipName, THREE.AnimationClip>;
  for (const n of CLIPS) {
    const c = THREE.AnimationClip.findByName(gltf.animations, n);
    if (!c) throw new Error(`hero model: no clip ${n} in ${gltf.animations.map((a) => a.name)}`);
    clips[n] = c;
  }
  return { root, bones, clips, face, ink, flash, glow };
}
