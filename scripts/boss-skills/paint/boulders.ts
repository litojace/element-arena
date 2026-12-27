// What Cragmuff throws and pushes up: great angular rocks, how they lie sunk
// in the floor they broke, and three thick basalt columns, low as feet.
import type { Sculpture } from "./sculptor";
import { BROKEN, INK, STONE } from "./stone";

const CRAG = /* glsl */ `
/** A great rock, split off along its flats. */
float crag(vec3 q){return broken(q,vec3(32.,35.,32.),9.,5.,.6);}
/** Raw stone, each of its faces its own shade. */
vec3 raw(vec3 q,vec3 n){
 return stone(q*.8,n)*vec3(.90,.86,.86)*mix(.66,1.1,smoothstep(-.4,.75,dot(n,LIGHT)));}
`;

/** It turns once over its frames as it tumbles. */
export const boulder: Sculpture = {
  name: "boulder",
  width: 112,
  height: 112,
  ax: 56,
  ay: 66,
  ink: INK,
  inkWidth: 1.5,
  frames: Array.from({ length: 6 }, (_, i) => ({ t: i / 6, seed: 91 })),
  form: `${STONE}${BROKEN}${CRAG}
vec3 local(vec3 p){p.z-=14.;p=even(p);p.xz=rot(uT*6.28318)*p.xz;p.xy=rot(.6)*p.xy;return p;}
float map(vec3 p){gId=1.;return .75*crag(local(p));}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(raw(local(p),n),1.);}`,
};

/** Where it came down: more than half of it is in the floor, which broke round
 * it, so what is left is low, and never looks like something to hide behind. */
export const sunk: Sculpture = {
  name: "sunk",
  width: 136,
  height: 136,
  ax: 68,
  ay: 74,
  ink: INK,
  inkWidth: 1.5,
  frames: [0, 1, 2].map((i) => ({ t: i / 3, seed: 91 + i * 4 })),
  form: `${STONE}${BROKEN}${CRAG}
vec3 local(vec3 p){p.z+=19.;p.xz=rot(.35+uT)*p.xz;p.xy=rot(.6+uT*4.)*p.xy;return p;}
const float RIM=1.;
/** The court's floor, tipped up all round it: its broken edge hides the foot. */
float rim(vec3 p){
 float d=1e3;
 for(int i=0;i<9;i++){float f=float(i)+3.,a=(float(i)+.5*h11(f))/9.*6.28318;
  vec3 c=p;c.xy=rot(-a)*c.xy;c-=vec3(36.+3.*h11(f+4.),0.,1.5);
  c.xz=rot(RIM*(.3+.22*h11(f+8.)))*c.xz;
  vec3 b=vec3(9.+4.*h11(f+2.),11.+5.*h11(f+6.),3.2);
  d=min(d,max(box(c,b),dot(c.xy,normalize(vec2(.5,h11(f+9.)-.5)))-7.));}
 return d+(fbm(p*.2)-.5)*1.6;}
float map(vec3 p){
 float d=crag(local(p)),r=rim(p);gId=1.;
 if(r<d){d=r;gId=2.;}
 return max(d*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(mix(stone(p,n),LIT,.3*smoothstep(.6,.9,n.z)),1.);
 // Dark where it goes into the ground.
 return vec4(raw(local(p),n)*mix(.55,1.,smoothstep(0.,13.,p.z)),1.);}`,
};

/** A clump of basalt columns, amber still soft between them. */
export const basalt: Sculpture = {
  name: "basalt",
  width: 108,
  height: 116,
  ax: 54,
  ay: 70,
  ink: INK,
  inkWidth: 1.4,
  frames: [0, 1, 2].map((i) => ({ t: i / 3, seed: 5 + i * 11 })),
  form: `${STONE}
const float ACROSS=39.;
// The clump's middle is where three of them meet.
const vec2 MEET=vec2(.5,.2886751)*ACROSS;
float h21(vec2 p){return h11(floor(p.x*3.1+.5)*1.7+floor(p.y*3.1+.5)*23.3);}
/** The nearest column's middle, on a six-sided grid. */
vec2 middle(vec2 p){
 vec2 s=vec2(1.,1.7320508)*ACROSS,a=floor(p/s+.5)*s,b=(floor(p/s)+.5)*s;
 return dot(p-a,p-a)<dot(p-b,p-b)?a:b;}
/** Three, one of each height: which is which turns with the clump. */
float tallOf(vec2 c){vec2 o=c-MEET;
 if(length(o)>ACROSS*.7)return -20.;
 float k=mod(floor(atan(o.y,o.x)/2.0943951+1.5+uT*3.),3.);
 return k<.5?32.:k<1.5?20.:11.;}
float map(vec3 p){
 vec2 w=p.xy;w=rot(uT*1.4)*w+MEET;
 vec2 c=middle(w),o=abs(w-c);
 float hex=max(o.x,o.x*.5+o.y*.8660254)-(ACROSS*.5-1.7),top=tallOf(c);
 // Each one's top is a little worn, and slopes its own way.
 float up=p.z-top-dot(w-c,vec2(h21(c+30.),h21(c+80.))-.5)*.22;
 float d=max(hex,up)+smoothstep(-2.5,0.,hex)*smoothstep(-3.,0.,up)*1.6;
 gId=1.;
 float soft=max(length(p.xy)-35.,p.z-5.-3.*noise(p*.12));
 if(soft<d){d=soft;gId=2.;}
 return max(d*.5,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(mix(vec3(.80,.30,.05),vec3(1.,.72,.25),smoothstep(.3,.7,noise(p*.1))),1.);
 float l=clamp(dot(n,LIGHT)*.6+.42,0.,1.);
 vec3 c=l<.36?vec3(.17,.14,.16):l<.62?vec3(.29,.25,.27):vec3(.47,.42,.42);
 // Paler on top, warm at the foot where the amber lights it.
 c=mix(c,vec3(.62,.56,.53),.55*smoothstep(.7,.95,n.z));
 c=mix(c,vec3(.80,.36,.10),.55*(1.-smoothstep(3.,15.,p.z))*(1.-smoothstep(.5,.9,n.z)));
 return vec4(c*(.92+.16*noise(p*vec3(.4,.4,.1))),1.);}`,
};
