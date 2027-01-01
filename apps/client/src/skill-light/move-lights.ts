import { CHARACTERS } from "@arena/shared";
import { basicLight } from "./basic-light";
import { AURA_LIGHTS } from "./lights/aura";
import { EARTH_LIGHTS } from "./lights/earth";
import { ELECTRIC_LIGHTS } from "./lights/electric";
import { FIRE_LIGHTS } from "./lights/fire";
import { LIGHT_LIGHTS } from "./lights/light";
import { NATURE_LIGHTS } from "./lights/nature";
import { PSYCHIC_LIGHTS } from "./lights/psychic";
import { SHADOW_LIGHTS } from "./lights/shadow";
import { WATER_LIGHTS } from "./lights/water";
import type { MoveLights } from "./move-light";

const TABLES: MoveLights = {
  ...ELECTRIC_LIGHTS,
  ...FIRE_LIGHTS,
  ...WATER_LIGHTS,
  ...AURA_LIGHTS,
  ...LIGHT_LIGHTS,
  ...PSYCHIC_LIGHTS,
  ...EARTH_LIGHTS,
  ...SHADOW_LIGHTS,
  ...NATURE_LIGHTS,
};
const BASICS = new Set(Object.values(CHARACTERS).map((c) => c.basic.id));

/**
 * The light of each move, by ability id: calm, as the owner chose it. What
 * gives light in life has its own; ice, water, glass and ink catch a glint;
 * stone, wood and leaves have a little of the day on them. A basic attack has
 * the least (basic-light.ts).
 */
export const MOVE_LIGHTS: MoveLights = Object.fromEntries(
  Object.entries(TABLES).map(([id, light]) => [
    id,
    BASICS.has(id) ? basicLight(light) : light,
  ]),
);
