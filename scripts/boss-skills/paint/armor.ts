// Plates of Cragmuff's own armor: thick curved stone, the brown its new body
// shakes out of its fleece (boss-redesign/cragmuff/palette.ts, "stone"), with
// a bead of amber along the edge they were seated by.
import type { Sculpture } from "./sculptor";
import { INK } from "./stone";

const ARMOR = /* glsl */ `
const vec3 PALE=vec3(.90,.72,.53),MID=vec3(.65,.46,.31),DIM=vec3(.43,.285,.185),NIGHT=vec3(.23,.15,.10);
/** A plate in its own frame, its outer face up: \`q.z\` through it. */
float plateAt(vec3 q){
 float bow=min(9.,dot(q.xy,q.xy)*.0062);
 vec2 a=abs(q.xy);
 // A shield's outline: broad at the shoulder, drawn in at the foot.
 float edge=max(max(a.y-27.,a.x-31.+max(0.,q.y)*.42),(a.x*.72+a.y*.72)-33.5);
 edge+=(noise(q*.11+uSeed)-.5)*3.4;
 float face=abs(q.z+bow)-9.;
 float d=max(edge,face)+smoothstep(-5.,0.,edge)*smoothstep(-4.,0.,face)*2.6;
 // One bold groove inside its edge, and a chip out of it.
 d+=(1.-smoothstep(1.2,2.6,abs(edge+8.)))*1.9*step(0.,q.z+bow);
 return max(d,14.-length(q-vec3(35.*(h11(1.)>.5?1.:-1.),-22.,4.)));}
vec3 armor(vec3 q,vec3 n){
 float bow=min(9.,dot(q.xy,q.xy)*.0062),l=steps(clamp(dot(n,LIGHT)*.62+.42+(fbm(q*.05)-.5)*.16,0.,.999),4.);
 vec3 c=l<.34?mix(NIGHT,DIM,l/.34):l<.67?mix(DIM,MID,(l-.34)/.33):mix(MID,PALE,(l-.67)/.33);
 // The amber it was seated in, all along its broken rim.
 float inside=1.-smoothstep(2.2,4.,abs(q.z+bow+2.));
 vec2 a=abs(q.xy);
 float rim=smoothstep(-3.5,-1.,max(max(a.y-27.,a.x-31.+max(0.,q.y)*.42),(a.x*.72+a.y*.72)-33.5));
 c=mix(c,vec3(1.,.66,.18),inside*rim*.95);
 return c*(.94+.12*noise(q*.4));}
`;

/** As it hangs in the air, facing four ways out from the ram. */
export const plate: Sculpture = {
  name: "plate",
  width: 92,
  height: 92,
  ax: 46,
  ay: 46,
  ink: INK,
  inkWidth: 1.5,
  frames: Array.from({ length: 6 }, (_, i) => ({ t: i / 6, seed: 7 + i * 5 })),
  form: `${ARMOR}
vec3 local(vec3 p){p=even(p);p.xy=rot(-(uT*6.28318+.4))*p.xy;p.xz=rot(-.95)*p.xz;p.xy=rot(1.5708)*p.xy;return p;}
float map(vec3 p){gId=1.;return plateAt(local(p))*.7;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(armor(local(p),n),1.);}`,
};

/** As it lies: on its hollow side, tipped a little one way or the other. */
export const laid: Sculpture = {
  name: "laid",
  width: 96,
  height: 84,
  ax: 48,
  ay: 50,
  ink: INK,
  inkWidth: 1.5,
  frames: [0, 1, 2].map((i) => ({ t: i / 2, seed: 31 + i * 7 })),
  form: `${ARMOR}
vec3 local(vec3 p){p.z-=12.;p.xz=rot((uT-.5)*.5)*p.xz;p.yz=rot(-.16)*p.yz;p.xy=rot((uT-.5)*1.1)*p.xy;return p;}
float map(vec3 p){gId=1.;return max(plateAt(local(p))*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(armor(local(p),n),1.);}`,
};
