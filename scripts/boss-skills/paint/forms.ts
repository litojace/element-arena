// GLSL that several bosses' sculptures share: how a thing is turned to the
// viewer, a rod, and how paint and metal take the light.
import { color } from "./color";

/** Upright things face the viewer: q is across, down the screen, and toward it. */
export const FACING = /* glsl */ `
vec3 facing(vec3 p,float up){float s=p.y-(p.z-up)*.86;return vec3(p.x,s*.9,((p.z-up)+p.y*.86)*.78);}`;
/** A rod from a to b, thick ra at one end and rb at the other. */
export const ROD = /* glsl */ `
float rod(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 g=p-a,e=b-a;float k=clamp(dot(g,e)/dot(e,e),0.,1.);return length(g-e*k)-mix(ra,rb,k);}`;
/** Four shades of one thing, cut into steps, and the shine on metal. */
export const SHADES = /* glsl */ `
float lightOn(vec3 n){return clamp(dot(n,LIGHT)*.5+.5,0.,.999);}
vec3 shaded(float l,vec3 a,vec3 b,vec3 c,vec3 d){float s=steps(l,4.)*3.;
 return s<1.?mix(a,b,s):s<2.?mix(b,c,s-1.):mix(c,d,s-2.);}
vec3 metal(vec3 n,vec3 v,vec3 c0,vec3 c1,vec3 c2,vec3 c3){
 float l=lightOn(n),shine=smoothstep(.4,.55,pow(max(dot(reflect(v,n),LIGHT),0.),16.));
 return mix(shaded(l*l*1.2,c0,c1,c2,c3),c3,shine);}`;
/** A palette's shades as constants: NAME0, NAME1… */
export const ramp = (name: string, shades: readonly number[]) =>
  shades.map((c, i) => `const vec3 ${name}${i}=${color(c)};`).join("\n");
