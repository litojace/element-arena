import { HERO_SQUAD } from "../../apps/client/src/skins/tailored/hero-squad";
import { holdOneLightEach } from "./steady-lights";

holdOneLightEach("Hero Squad", Object.keys(HERO_SQUAD), {
  // The two lenses of its goggles.
  "pyranda-hero-squad down": 2,
  "pyranda-hero-squad left": 2,
});
