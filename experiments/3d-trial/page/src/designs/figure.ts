import * as THREE from "three";
import { model, picture } from "../assets";
import { type Dressed, dress } from "../hero/model";
import { velvet } from "../render/velvet";
import { DESIGN_LOOKS, type DesignName } from "./looks";

export interface Figure extends Dressed {
  root: THREE.Object3D;
}

/** One of the Voltkits to choose from, standing still; one with bones stands as he does in play. */
export async function figure(name: DesignName): Promise<Figure> {
  const look = DESIGN_LOOKS[name];
  const [shape, skin, faces] = await Promise.all([
    model(look.files),
    picture(`${look.files}.webp`),
    picture(`${look.files}-face.png`, { flip: true }),
  ]);
  const root = shape.scene,
    dressed = dress(root, skin, faces, look);
  if (look.velvet)
    velvet(dressed.body, { map: skin, rim: look.rim * 1.6, warm: 0.7 }, look.velvet);
  dressed.face.show("open", "rest");
  dressed.face.update(1); // settled
  const idle = THREE.AnimationClip.findByName(shape.animations, "idle");
  if (idle) {
    const mixer = new THREE.AnimationMixer(root);
    mixer.clipAction(idle).play();
    mixer.setTime(0);
  }
  return { root, ...dressed };
}
