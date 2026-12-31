// What every painted fire is made of: how hot it is at a place, 0 (its edge,
// where the outline is) to 1 (its pale heart), written as a gray. The game
// gives it its colors (apps/client/src/fire/fire-sheet.ts).
import type { Sculpture } from "../../boss-skills/paint/sculptor";

/** Frames of a flame's loop. */
export const BEATS = 10;

/** Helpers every flame uses; NOISE of the sculptor's is there already. */
export const FLAMES = /* glsl */ `
const float TAU=6.2831853;
/** How far up it is from its own round foot. */
float gUp=0.;
float lattice(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031+uSeed*.137);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
/** Noise that comes round again every per cells, so a loop has no seam. */
float loops(vec2 p,vec2 per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(lattice(mod(i,per)),lattice(mod(i+vec2(1,0),per)),f.x),
  mix(lattice(mod(i+vec2(0,1),per)),lattice(mod(i+vec2(1,1),per)),f.x),f.y);}
/** Heat cut into n tones, their edges soft by this much of a tone. */
float tones(float v,float n,float soft){float x=v*n,i=floor(x);return (i+smoothstep(0.,soft,fract(x)))/n;}
`;

/**
 * A picture of `heat`: GLSL `float heat(vec2 s)`, s.y up from its foot, less
 * than 0 where there is no fire. Its foot melts into the floor, with no line.
 */
const burning = (heat: string, alpha: string) => `${FLAMES}${heat}
vec4 flatAt(vec2 s){gUp=s.y;float v=heat(s);if(v<=0.)return vec4(0.);
 ${alpha}
 return vec4(vec3(clamp(v,.2,1.)),a);}`;
const FOOT =
  "float a=smoothstep(-7.,-.5,gUp);gLine=smoothstep(1.,8.,gUp);v-=.24*(1.-smoothstep(-4.,16.,gUp))*smoothstep(.45,.9,v);if(a<=0.)return vec4(0.);";
/** Melts into the fire it stands in over so many px, and is no paler there. */
const melts = (px: number) =>
  `float a=smoothstep(0.,${px.toFixed(1)},gUp);v-=.34*(1.-smoothstep(0.,${(2.2 * px).toFixed(1)},gUp))*smoothstep(.35,.9,v);if(a<=0.)return vec4(0.);`;
const NO_FOOT = "float a=1.;";

interface Box {
  name: string;
  width: number;
  height: number;
  /** Clear px under its foot. */
  under?: number;
  seed: number;
  heat: string;
}
const INK: Sculpture["ink"] = [0, 0, 0, 1];
const loop = (seed: number) =>
  Array.from({ length: BEATS }, (_, i) => ({ t: i / BEATS, seed }));

/** A flame that stands on its own, its outline round all of it. */
export const alone = ({ under = 14, ...b }: Box, line = 1): Sculpture => ({
  name: b.name,
  width: b.width,
  height: b.height,
  ax: b.width / 2,
  ay: b.height - under,
  flat: true,
  form: burning(b.heat, FOOT),
  frames: loop(b.seed),
  ink: INK,
  inkWidth: line,
});
/**
 * One of many that burn together: the fire with no line, its foot melting into
 * the fire round it. `edged` also makes the dark shape that goes behind them
 * all, so only the whole has an outline.
 */
export const together = ({
  under = 6,
  melt,
  edged,
  ...b
}: Box & { melt: number; edged: boolean }): Sculpture[] => {
  const box = { ...b, under },
    fire = {
      ...alone(box, 0),
      form: burning(b.heat, melts(melt)),
    };
  if (!edged) return [fire];
  return [
    fire,
    {
      ...alone({ ...box, name: `${b.name}-ink` }, 1.2),
      form: burning(
        b.heat,
        `float a=smoothstep(${(0.5 * melt).toFixed(1)},${(1.3 * melt).toFixed(1)},gUp);if(a<=0.)return vec4(0.);`,
      ).replace("clamp(v,.2,1.)", "0."),
    },
  ];
};
/** Fire that streams from a round head: a line round all of it. */
export const streaming = (b: Box, line = 1): Sculpture => ({
  ...alone(b, line),
  form: burning(b.heat, NO_FOOT),
});
/** Fire blown along the floor from its mouth: a line round all but that. */
export const blown = (b: Box): Sculpture => ({
  ...alone(b),
  form: burning(
    b.heat,
    "float a=smoothstep(0.,22.,gUp);gLine=smoothstep(8.,40.,gUp);if(a<=0.)return vec4(0.);",
  ),
});
/** A stretch of a column that goes on for ever, a little over at both ends. */
export const OVER = 2;
export const stretch = (b: Box): Sculpture => ({
  ...alone({ ...b, under: 0 }),
  height: b.height + 2 * OVER,
  ay: b.height + OVER,
  form: burning(b.heat, NO_FOOT),
  endless: true,
});
/** The column's foot: open at its top, where the next stretch goes on. */
export const footing = ({ under = 20, ...b }: Box): Sculpture => ({
  ...alone({ ...b, height: b.height + under + OVER, under }),
  endless: true,
});
/** The column's end when it is off the floor: open at its top, torn below. */
export const torn = ({ under = 10, ...b }: Box): Sculpture => ({
  ...footing({ ...b, under }),
  form: burning(b.heat, NO_FOOT),
});
/** Fire lying on the floor, seen from above: no line, its own ragged edge. */
export const floor = (b: Box): Sculpture => ({
  ...alone({ ...b, under: b.height / 2 }, 0),
  form: burning(b.heat, NO_FOOT),
  frames: loop(b.seed).filter((_, i) => i % 2 === 0),
});
