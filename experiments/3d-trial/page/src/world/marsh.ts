import * as THREE from "three";
import { model, picture } from "../assets";
import { air } from "./air";
import { backdrop, HAZE } from "./backdrop";
import { Grass } from "./grass";
import { Daylight } from "./light";
import { Pieces } from "./pieces";
import { plants } from "./plants";
import { Terrain } from "./terrain";
import { waters } from "./water";

export interface Marsh {
  land: Terrain;
  grass: Grass;
  light: Daylight;
  pieces: Pieces;
}

/** Lily Marsh, planted into the scene. */
export async function lilyMarsh(scene: THREE.Scene): Promise<Marsh> {
  const [shapes, paint, ground] = await Promise.all([model("marsh"), picture("marsh.webp"), picture("ground.webp")]);
  const land = await Terrain.load(ground),
    pieces = new Pieces(shapes, paint),
    grass = new Grass(land),
    light = new Daylight();
  scene.fog = new THREE.Fog(HAZE, 15, 78);
  scene.add(light.sun, light.sun.target, light.sky, backdrop(), land.mesh, ...waters(land), pieces.scenery(land), grass.group, plants(land), ...air());
  return { land, grass, light, pieces };
}
