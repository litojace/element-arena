import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const FILES = import.meta.url ? new URL("./", import.meta.url).href : "";

export async function model(name: string) {
  return new GLTFLoader().loadAsync(`${FILES}${name}.glb`);
}

/** A picture as the models' UVs read it: glTF's v runs down. */
export async function picture(file: string, o: { color?: boolean; repeat?: boolean; flip?: boolean } = {}) {
  const t = await new THREE.TextureLoader().loadAsync(FILES + file);
  t.flipY = o.flip ?? false;
  if (o.color !== false) t.colorSpace = THREE.SRGBColorSpace;
  if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export async function bytes(file: string) {
  const r = await fetch(FILES + file);
  if (!r.ok) throw new Error(`${file}: the server answered ${r.status}`);
  return r.arrayBuffer();
}
