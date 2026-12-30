import * as THREE from "three";

export interface Screen {
  width: number;
  height: number;
}

/** Where a spot of the world shows on the screen, in pixels; null behind the camera. */
export function onScreen(p: THREE.Vector3, camera: THREE.Camera, { width, height }: Screen) {
  const s = p.clone().project(camera);
  return s.z < 1 ? { x: (s.x * 0.5 + 0.5) * width, y: (0.5 - s.y * 0.5) * height } : null;
}
