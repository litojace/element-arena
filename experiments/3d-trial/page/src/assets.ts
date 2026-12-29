import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const FILES = import.meta.url ? new URL("./", import.meta.url).href : "";

export async function model(name: string) {
  return new GLTFLoader().parseAsync(await unpacked(`${name}.glb`), FILES);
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

/** A binary file that build.mjs packed into JSON, since some hosts serve no .glb or .bin. */
export async function unpacked(file: string) {
  const { gzip } = JSON.parse(new TextDecoder().decode(await bytes(`${file}.json`))) as { gzip: string };
  const packed = Uint8Array.from(atob(gzip), (c) => c.charCodeAt(0));
  return new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

export async function bytes(file: string) {
  const r = await fetch(FILES + file);
  if (!r.ok) throw new Error(`${file}: the server answered ${r.status}`);
  return r.arrayBuffer();
}
