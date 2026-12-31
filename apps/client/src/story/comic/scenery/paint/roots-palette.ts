/**
 * The Roots' colours (docs/story-scenery.md; the finale's region,
 * docs/story/finale.md section 2): dark warm earth, pale bark the colour of
 * Fawnfare's, the Coliseum's sand stone overhead, the Spire's slate, amber
 * and moss. Never a fighter's colour.
 */
import type { RGB } from "./brush";

export const ROOTS = {
  earth: [104, 78, 64] as RGB,
  earthLit: [164, 126, 92] as RGB,
  earthDeep: [54, 40, 40] as RGB,
  /** What the dark at the back of the hall fades to. */
  dusk: [48, 44, 64] as RGB,
  bark: [172, 142, 108] as RGB,
  barkLit: [242, 216, 170] as RGB,
  barkDeep: [84, 60, 58] as RGB,
  moss: [118, 138, 74] as RGB,
  mossLit: [160, 176, 96] as RGB,
  sand: [184, 158, 120] as RGB,
  sandDeep: [104, 86, 72] as RGB,
  slate: [124, 122, 146] as RGB,
  slateLit: [168, 166, 186] as RGB,
  slateDeep: [70, 66, 90] as RGB,
  gold: [214, 172, 92] as RGB,
  amber: [226, 152, 58] as RGB,
  amberLit: [252, 206, 118] as RGB,
  rust: [168, 98, 58] as RGB,
  rustDeep: [98, 56, 42] as RGB,
  leaf: [156, 128, 66] as RGB,
  leafLit: [196, 170, 92] as RGB,
  leafDeep: [96, 82, 52] as RGB,
} as const;
