/**
 * How strong the light of skills is: a sample for the owner to choose from, so
 * it is off unless asked for (`ea-skill-light` = "calm" or "rich" saved on this
 * device, as scripts/skill-light does).
 */
export interface LightStrength {
  /** The light on the floor: how bright, and how much wider than its own size. */
  pool: number;
  reach: number;
  /** The rim of light behind what gives it. */
  rim: number;
  /** The light caught by fighters beside it. */
  bodies: number;
  /** How bright a glint on ice is, and how many there are of those named. */
  glint: number;
  glints: number;
}
const STRENGTHS: Readonly<Record<string, LightStrength>> = {
  calm: { pool: 0.62, reach: 1, rim: 0.5, bodies: 0, glint: 0.8, glints: 0.5 },
  rich: { pool: 1, reach: 1.2, rim: 1, bodies: 1, glint: 1, glints: 1 },
};
const SETTING_KEY = "ea-skill-light";

let chosen: LightStrength | undefined | null = null;
/** The strength asked for; undefined: skills are drawn as they are today. */
export function lightStrength(): LightStrength | undefined {
  if (chosen === null) setLightStrength(saved());
  return chosen ?? undefined;
}
export function setLightStrength(name: string | null) {
  chosen = name === null ? undefined : STRENGTHS[name];
}
function saved(): string | null {
  try {
    return localStorage.getItem(SETTING_KEY);
  } catch {
    // Storage is blocked: as if nothing was asked for.
    return null;
  }
}
