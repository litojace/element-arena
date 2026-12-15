// Sheet-only: lets a real battle draw a Founder aura candidate. The sheet
// spec patches collection-fx.ts to call this for "founder-aura-<option>".
import { heartAura, keystoneAura, sproutAura } from "./aura-options";
import { PALETTES } from "./aura-sheet-page";

const OPTIONS = {
  keystone: keystoneAura,
  heart: heartAura,
  sprout: sproutAura,
} as const;
(globalThis as any).__founderAura = (
  g: any,
  id: string,
  now: number,
  reduced: boolean,
  front: any,
  flat: number,
) => {
  const option = id.replace("founder-aura-", "") as keyof typeof OPTIONS;
  OPTIONS[option](PALETTES[option])(g, now, reduced, front, flat, true);
};
(globalThis as any).__founderAuraReady = true;
