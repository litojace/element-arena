// What Lumiwick's sculptures are made of: paper with a light behind it, wax
// that runs and sets, and a candle's flame.
import { LANTERN as COLORS } from "../../../apps/client/src/boss-skills/lumiwick/palette";
import { color, outline } from "./color";

export const LINE = outline(COLORS.line, 0.92);

const ramp = (name: string, shades: readonly number[]) =>
  shades.map((c, i) => `const vec3 ${name}${i}=${color(c)};`).join("\n");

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
/** Upright things face the viewer: q is across, down the screen, and toward it. */
vec3 facing(vec3 p,float up){float s=p.y-(p.z-up)*.86;return vec3(p.x,s*.9,((p.z-up)+p.y*.86)*.78);}
float rod(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 g=p-a,e=b-a;float k=clamp(dot(g,e)/dot(e,e),0.,1.);return length(g-e*k)-mix(ra,rb,k);}
float lightOn(vec3 n){return clamp(dot(n,LIGHT)*.5+.5,0.,.999);}
/** Four shades of one thing, cut into steps. */
vec3 shaded(float l,vec3 a,vec3 b,vec3 c,vec3 d){float s=steps(l,4.)*3.;
 return s<1.?mix(a,b,s):s<2.?mix(b,c,s-1.):mix(c,d,s-2.);}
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
vec3 metal(vec3 n,vec3 v,vec3 c0,vec3 c1,vec3 c2,vec3 c3){
 float l=lightOn(n),shine=smoothstep(.4,.55,pow(max(dot(reflect(v,n),LIGHT),0.),16.));
 return mix(shaded(l*l*1.2,c0,c1,c2,c3),c3,shine);}
`;
