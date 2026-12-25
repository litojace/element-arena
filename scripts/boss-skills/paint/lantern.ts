// What Lumiwick's sculptures are made of: paper with a light behind it, wax
// that runs and sets, and a candle's flame.
import { LANTERN as COLORS } from "../../../apps/client/src/boss-skills/lumiwick/palette";
import { color, outline } from "./color";
import { FACING, ramp, ROD, SHADES } from "./forms";

export const LINE = outline(COLORS.line, 0.92);

export const LANTERN = /* glsl */ `
const float TURN=6.28318;
${ramp("PAPER", COLORS.paper)}
${ramp("RIBBON", COLORS.ribbon)}
${ramp("WAX", COLORS.wax)}
${ramp("MELT", COLORS.melt)}
${ramp("SEAL", COLORS.seal)}
${ramp("FLAME", COLORS.flame)}
${ramp("BRASS", COLORS.brass)}
const vec3 SOOT=${color(COLORS.soot)};
${FACING}${ROD}${SHADES}
/** Paper, lit from outside and (lit, 0 to 1) from behind; its grain runs across. */
vec3 paper(vec3 n,vec3 p,float lit){
 float l=clamp(lightOn(n)*.86+lit*.3+(noise(p*vec3(.5,.12,.5))-.5)*.03,0.,.999);
 return shaded(l,PAPER1,PAPER2,PAPER3,PAPER4);}
/** Wax: cream where it has set, orange where it still runs (hot, 0 to 1). */
vec3 wax(vec3 n,vec3 v,float hot){
 float l=lightOn(n),shine=smoothstep(.35,.5,pow(max(dot(reflect(v,n),LIGHT),0.),20.));
 vec3 c=mix(shaded(l,WAX0,WAX1,WAX2,WAX3),shaded(min(.999,l+.12),MELT0,MELT1,MELT2,MELT3),hot);
 return mix(c,mix(WAX3,MELT3,hot),shine*.9);}
/** Wax lying hot on the floor: yellow at its heart (1), orange, then set (0). */
vec3 molten(vec3 n,vec3 v,float heat){
 float l=lightOn(normalize(vec3(n.xy*1.9,n.z))),h=heat+(l-.88)*.5,s=steps(clamp(h,0.,.999),5.)*4.;
 vec3 c=s<1.?mix(MELT0,mix(MELT0,MELT1,.5),s):s<2.?mix(mix(MELT0,MELT1,.5),MELT1,s-1.):s<3.?mix(MELT1,MELT2,s-2.):mix(MELT2,MELT3,s-3.);
 return c;}
`;
