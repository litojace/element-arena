/** How far each reaches from where it stands, for holes.ts. */
import type { Size } from "./holes";

/** Measured on the films' pictures, from 0.35 to 0.42 to each side. */
const CHAMPION: Size = { half: 0.36, high: 1 };
/** (Whatever is smaller isn't looked for: it hides behind an arm.) */
const NOTHING: Size = { half: 0, high: 0 };
const SIZES: Readonly<Record<string, Size>> = {
  ...{ voltkit: CHAMPION, pyranda: CHAMPION, mossloth: CHAMPION },
  ...{ coilemur: CHAMPION, glacelle: CHAMPION, shadopus: CHAMPION },
  cindrake: CHAMPION,
  box: { half: 0.42, high: 0.65 },
};
export const sizeOf = (who: string) => SIZES[who] ?? NOTHING;
