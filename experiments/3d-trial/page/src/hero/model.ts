import * as THREE from "three";
import type { GLTF } from "three/addons/loaders/GLTFLoader.js";
import { outlineMaterial, toonMaterial } from "../render/toon";
import { Brows } from "./brows";
import { Face } from "./face";
import { Hands } from "./hands";
import type { Look } from "./look";

export const CLIPS = [
  "idle",
  "run",
  "attackR",
  "attackL",
  "lance",
  "storm",
  "hit",
  "victory",
] as const;
export type ClipName = (typeof CLIPS)[number];

/** A figure with its materials on, whether or not it has bones. */
export interface Dressed {
  body: THREE.Mesh;
  face: Face;
  ink: { value: number };
  /** Light added over the whole figure (a hit's flash, a charge). */
  flash: THREE.Color;
  glow: { value: number };
}

/** Voltkit as he is drawn: skin, ink, face, bones, clips. What he does is hero.ts's. */
export interface HeroModel extends Omit<Dressed, "body"> {
  look: Look;
  root: THREE.Object3D;
  bones: Map<string, THREE.Bone>;
  /** null for a model whose hands are mitts. */
  hands: Hands | null;
  clips: Record<ClipName, THREE.AnimationClip>;
}

/** Gives the two meshes every Voltkit has, body and face, his skin, his face's pictures and his ink. */
export function dress(
  root: THREE.Object3D,
  skin: THREE.Texture,
  faces: THREE.Texture,
  look: Look,
  bones = new Map<string, THREE.Bone>(),
): Dressed {
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const body = meshes.find((m) => m.name === "voltkit"),
    face3d = meshes.find((m) => m.name === "face");
  if (!body || !face3d)
    throw new Error(
      `${look.files}: found meshes ${meshes.map((m) => m.name)}, wanted voltkit and face`,
    );
  const ink = { value: look.ink.width },
    glow = { value: 1 },
    face = new Face(faces, look.face, Brows.on(bones), bones.get("jaw"));
  body.material = toonMaterial({
    map: skin,
    finish: true,
    rim: look.rim,
    warm: 0.7,
    cel: look.cel,
    uniforms: { glowPower: glow },
  });
  const flash = (body.material as THREE.Material).userData.uniforms.flash
    .value as THREE.Color;
  face.material.userData.uniforms.flash.value = flash;
  face3d.material = face.material;
  const shell = body.clone();
  shell.material = outlineMaterial(skin, ink, look.ink.tint);
  shell.name = "ink";
  body.parent!.add(shell);
  for (const m of [body, face3d, shell]) m.frustumCulled = false;
  body.castShadow = body.receiveShadow = true;
  shell.castShadow = shell.receiveShadow = false;
  face3d.receiveShadow = true;
  face3d.renderOrder = 1;
  return { body, face, ink, flash, glow };
}

export function heroModel(
  gltf: GLTF,
  skin: THREE.Texture,
  faces: THREE.Texture,
  look: Look,
): HeroModel {
  const root = gltf.scene;
  const bones = new Map<string, THREE.Bone>();
  root.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones.set(o.name, o as THREE.Bone);
  });
  const { face, ink, flash, glow } = dress(root, skin, faces, look, bones);
  const clips = {} as Record<ClipName, THREE.AnimationClip>;
  for (const n of CLIPS) {
    const c = THREE.AnimationClip.findByName(gltf.animations, n);
    if (!c)
      throw new Error(
        `hero model: no clip ${n} in ${gltf.animations.map((a) => a.name)}`,
      );
    clips[n] = c;
  }
  return { look, root, bones, hands: Hands.on(bones), clips, face, ink, flash, glow };
}
