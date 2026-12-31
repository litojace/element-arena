// The hot air under Lumiwick as its burner roars for a new chapter: a glow
// that stands up from the floor with no edge to it, and the streaks and sparks in it.
import { LANTERN as COLORS } from "../../../apps/client/src/boss-skills/lumiwick/palette";
import { color } from "./color";
import { LINE } from "./lantern";
import type { Sculpture } from "./sculptor";

const HIGH = 230,
  HALF = 120;
/** About the floor under its middle: brightest low down, thinning to nothing. */
export const updraft: Sculpture = {
  name: "updraft",
  width: HALF * 2,
  height: HIGH + 26,
  ax: HALF,
  ay: HIGH,
  ink: LINE,
  inkWidth: 0,
  flat: true,
  frames: [{ t: 0, seed: 1 }],
  form: /* glsl */ `
vec4 flatAt(vec2 s){
 float h=clamp(s.y/${HIGH}.,0.,1.);
 // It wavers as it goes up, and spreads a little.
 float x=s.x+sin(h*8.)*5.*h,half_=mix(74.,108.,h);
 float e=clamp(abs(x)/half_,0.,1.),side=pow(1.-e*e,2.2);
 float foot=smoothstep(-26.,70.,s.y-14.*e*e),top=1.-smoothstep(.45,1.,h);
 vec3 c=mix(${color(COLORS.flame[1])},${color(COLORS.flame[2])},smoothstep(.1,.6,side));
 c=mix(c,${color(COLORS.flame[3])},smoothstep(.55,1.,side)*(1.-h)*.7);
 return vec4(c,side*foot*top*.6);}`,
};
/** One breath of it: a bright thread, thin at both ends, each bent its own way. */
export const streak: Sculpture = {
  name: "streak",
  width: 26,
  height: 92,
  ax: 13,
  ay: 46,
  ink: LINE,
  inkWidth: 0,
  flat: true,
  frames: [1, 2, 3].map((seed) => ({ t: 0, seed })),
  form: /* glsl */ `
vec4 flatAt(vec2 s){
 float k=clamp((s.y+44.)/88.,0.,1.),thick=sin(k*3.14159);
 float x=s.x-sin(k*(2.6+uSeed*.9)+uSeed*2.)*5.;
 float a=smoothstep(1.,0.,abs(x)/(.8+5.4*thick));
 return vec4(mix(${color(COLORS.flame[1])},${color(COLORS.flame[2])},a*a),pow(a,.7)*pow(thick,.7));}`,
};
/** A spark in it: a bright grain in its own small light. */
export const spark: Sculpture = {
  name: "spark",
  width: 14,
  height: 14,
  ax: 7,
  ay: 7,
  ink: LINE,
  inkWidth: 0,
  flat: true,
  frames: [{ t: 0, seed: 1 }],
  form: /* glsl */ `
vec4 flatAt(vec2 s){
 float r=length(s),core=smoothstep(2.6,1.6,r),halo=pow(clamp(1.-r/6.6,0.,1.),1.6);
 return vec4(mix(${color(COLORS.flame[1])},${color(COLORS.flame[3])},core),max(core,halo*.7));}`,
};
