import type { Sculpture } from "./sculptor";

/** Cragmuff's outline, and the court's sandstone (its floor's own colors). */
const INK: Sculpture["ink"] = [0.2, 0.13, 0.09, 0.92];

const STONE = /* glsl */ `
const vec3 LIT=vec3(.93,.80,.58),MID=vec3(.74,.58,.38),DARK=vec3(.45,.33,.24),DEEP=vec3(.27,.19,.16);
/** Sandstone: three flat tones by the light, a brushed grain, chips paler. */
vec3 stone(vec3 p,vec3 n){
 float l=clamp(dot(n,LIGHT)*.62+.42,0.,1.);
 l+=(fbm(p*.05)-.5)*.2;
 float s=steps(clamp(l,0.,.999),4.);
 vec3 c=s<.34?mix(DEEP,DARK,s/.34):s<.67?mix(DARK,MID,(s-.34)/.33):mix(MID,LIT,(s-.67)/.33);
 return c*(.94+.12*noise(p*vec3(.5,.5,.16)));}
/** Molten rock showing where it broke: 0 none, 1 white-hot. */
vec3 molten(vec3 c,float h){return mix(c,h<.5?mix(vec3(.78,.22,.05),vec3(1.,.55,.12),h*2.):mix(vec3(1.,.55,.12),vec3(1.,.93,.62),h*2.-1.),smoothstep(0.,.25,h));}
`;

/** Rock cut by planes: `q` in its own frame, a block of half size `b`. */
const BROKEN = /* glsl */ `
float broken(vec3 q,vec3 b,float n,float rough){
 float d=box(q,b),R=length(b);
 for(int i=0;i<9;i++){float f=float(i);if(f>=n)break;
  vec3 k=normalize(vec3((h11(f)-.5)*.8,h11(f+9.)-.5,h11(f+21.)-.35));
  float reach=abs(k.x)*b.x+abs(k.y)*b.y+abs(k.z)*b.z;
  d=max(d,dot(q,k)-reach*(.52+h11(f+33.)*.3));}
 // Bites out of its edges, and the beds the stone was laid down in.
 float edge=smoothstep(-5.,0.,d);
 d+=edge*(fbm(q*.13)-.35)*rough;
 return d;}
`;

/** A slab of the court heaved up on edge; uT is the way it leans (a turn). */
export const slab: Sculpture = {
  name: "slab",
  width: 132,
  height: 128,
  ax: 66,
  ay: 86,
  ink: INK,
  inkWidth: 1.2,
  frames: Array.from({ length: 8 }, (_, i) => ({ t: i / 8, seed: i + 1 })),
  form: `${STONE}${BROKEN}
const float LEAN=-.5;
vec3 local(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;p.z-=18.;p.xz=rot(LEAN)*p.xz;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float d=broken(q,vec3(11.,40.,46.),7.,7.);
 // The groove its mason cut round its face, and the beds in its broken sides.
 float in1=min(40.-abs(q.y),46.-q.z);
 d+=(1.-smoothstep(1.2,2.6,abs(in1-9.)))*1.8*step(8.,q.x);
 d+=smoothstep(.3,.5,abs(fract(q.x*.13+noise(q*.04)*.8)-.5))*1.5*(1.-smoothstep(7.,10.,abs(q.x)));
 d=max(d,-p.z);gId=1.;return d;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 m=n;m.xy=rot(-uT*6.28318)*m.xy;m.xz=rot(LEAN)*m.xz;
 vec3 q=local(p),c=stone(p,n);
 // Its old top is worn paving, paler; the rest is raw and darker.
 if(m.x>.7&&q.x>7.)c=mix(c,LIT,.32);else c*=vec3(.88,.84,.86);
 // A few hairline breaks across it.
 float w=abs(fbm(q*.045+4.)-.47);
 c*=1.-.34*(1.-smoothstep(.004,.012,w));
 // Lit from the break it came out of.
 float up=1.-clamp(p.z/22.,0.,1.);
 return vec4(mix(c,c*vec3(1.6,.95,.55),up*.6),1.);}`,
};

/** A lump thrown from the break; code turns it as it flies. */
export const chunk: Sculpture = {
  name: "chunk",
  width: 44,
  height: 44,
  ax: 22,
  ay: 32,
  ink: INK,
  inkWidth: 1.2,
  frames: Array.from({ length: 6 }, (_, i) => ({ t: i / 6, seed: i + 11 })),
  form: `${STONE}${BROKEN}
float map(vec3 p){p.z-=12.;p.xy=rot(uSeed*1.9)*p.xy;p.xz=rot(uSeed*1.3)*p.xz;gId=1.;
 return broken(p,vec3(12.,14.,11.)*(.75+.35*h11(1.)),9.,4.);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(stone(p*1.6,n),1.);}`,
};

/** A spire driven out of the ground, amber in its breaks; uT is its lean's way. */
export const spire: Sculpture = {
  name: "spire",
  width: 128,
  height: 186,
  ax: 64,
  ay: 140,
  ink: INK,
  inkWidth: 1.3,
  frames: Array.from({ length: 8 }, (_, i) => ({ t: i / 8, seed: i + 21 })),
  form: `${STONE}${BROKEN}
const vec3 AMBER=vec3(1.,.70,.22),HONEY=vec3(.80,.36,.06),GLINT=vec3(1.,.95,.68);
vec3 local(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;p.xz=rot(.32)*p.xz;return p;}
/** A crystal: six sides and a point. */
float crystal(vec3 q,float r,float h){vec2 a=abs(q.xy);
 float side=max(a.x*.866+a.y*.5,a.y)-r;
 return max(side,(q.z-h)*.42+max(a.x*.866+a.y*.5,a.y)*.9-r*.1);}
float horn(vec3 q,float r,float h,float k){
 float t=clamp(q.z/h,0.,1.);
 vec2 c=q.xy;c=rot(k)*c;
 float w=r*(1.-pow(t,1.35))+.5;
 // Faces, stepped where layers have split off.
 float s=floor(t*4.+h11(k*7.)*.9)/4.;w*=1.-.12*fract(t*4.+h11(k*7.)*.9);
 float d=max(max(abs(c.x)*.92+c.y*.36,abs(c.y)*.95-c.x*.24),-c.x*.9-c.y*.4)-w;
 return max(d*.8,q.z-h);}
float map(vec3 p){
 vec3 q=local(p);
 float d=horn(q,25.,132.,uSeed);
 d=min(d,horn(q-vec3(4.,21.,0.),16.,74.+20.*h11(3.),uSeed+1.7));
 d=min(d,horn(q-vec3(-6.,-20.,0.),15.,54.+24.*h11(5.),uSeed+3.1));
 d+=(fbm(q*.1)-.5)*4.5;gId=1.;
 vec3 e=q-vec3(17.,3.,8.);e.xz=rot(.42)*e.xz;
 float a=crystal(e,8.,58.);
 e=q-vec3(13.,-13.,2.);e.xz=rot(.62)*e.xz;a=min(a,crystal(e,6.,40.));
 e=q-vec3(12.,18.,2.);e.xz=rot(.55)*e.xz;e.yz=rot(.25)*e.yz;a=min(a,crystal(e,5.5,36.));
 if(a<d){d=a;gId=2.;}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float up=1.-clamp(p.z/34.,0.,1.);
 if(id>1.5){float l=steps(clamp(dot(n,LIGHT)*.55+.5,0.,.999),3.);
  vec3 c=mix(HONEY,AMBER,l);c=mix(c,GLINT,smoothstep(.62,.8,l)*.9+up*.2);return vec4(c,1.);}
 vec3 c=stone(p,n);
 return vec4(mix(c,c*vec3(1.7,1.,.5),up*.65),1.);}`,
};
