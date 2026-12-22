import type { Sculpture } from "./sculptor";

/** Cragmuff's outline, and the court's sandstone (its floor's own colours). */
const INK: Sculpture["ink"] = [0.2, 0.13, 0.09, 0.95];

const STONE = /* glsl */ `
const vec3 LIT=vec3(.93,.80,.58),MID=vec3(.74,.58,.38),DARK=vec3(.45,.33,.24),DEEP=vec3(.27,.19,.16);
/** Sandstone: three flat tones by the light, a brushed grain, chips paler. */
vec3 stone(vec3 p,vec3 n){
 float l=clamp(dot(n,LIGHT)*.62+.42,0.,1.);
 l+=(fbm(p*.11)-.5)*.26;
 float s=steps(clamp(l,0.,.999),4.);
 vec3 c=s<.34?mix(DEEP,DARK,s/.34):s<.67?mix(DARK,MID,(s-.34)/.33):mix(MID,LIT,(s-.67)/.33);
 return c*(.94+.12*noise(p*vec3(.5,.5,.16)));}
/** Molten rock showing where it broke: 0 none, 1 white-hot. */
vec3 molten(vec3 c,float h){return mix(c,h<.5?mix(vec3(.78,.22,.05),vec3(1.,.55,.12),h*2.):mix(vec3(1.,.55,.12),vec3(1.,.93,.62),h*2.-1.),smoothstep(0.,.25,h));}
`;

/** A slab of the court heaved up on edge; uT is the way it leans (a turn). */
export const slab: Sculpture = {
  name: "slab",
  width: 132,
  height: 132,
  ax: 66,
  ay: 88,
  ink: INK,
  inkWidth: 1.6,
  frames: Array.from({ length: 8 }, (_, i) => ({ t: i / 8, seed: i + 1 })),
  form: `${STONE}
vec3 local(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;p.z-=16.;p.xz=rot(-.52)*p.xz;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float d=box(q,vec3(9.,38.,44.))-1.;
 for(int i=0;i<7;i++){float f=float(i);
  vec3 n=normalize(vec3((h11(f)-.5)*.5,h11(f+9.)-.5,h11(f+21.)*.9-.12));
  d=max(d,dot(q,n)-(25.+h11(f+33.)*15.));}
 // Chips along its edges, and layers in its broken sides.
 d+=(1.-smoothstep(0.,.35,cells(q*.055).x))*1.6;
 d+=abs(fract(q.x*.16+noise(q*.05)*1.5)-.5)*1.4*smoothstep(26.,36.,max(abs(q.y),q.z));
 d=max(d,-p.z);gId=1.;return d;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p);vec3 m=n;m.xy=rot(-uT*6.28318)*m.xy;m.xz=rot(-.52)*m.xz;
 vec3 c=stone(p,n);
 // Its old top is worn paving, paler, with a carved border; the rest is raw.
 if(m.x>.75){float e=min(38.-abs(q.y),44.-abs(q.z));c=mix(c*1.05,c*.8,smoothstep(2.,0.,abs(e-9.)));}
 else c*=vec3(.92,.88,.9);
 // Lit from the break below it.
 float up=1.-clamp(p.z/26.,0.,1.);
 c=mix(c,c*vec3(1.5,.92,.5),up*.55);
 return vec4(c,1.);}`,
};
