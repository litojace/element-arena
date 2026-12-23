import type { Sculpture } from "./sculptor";

/** Cragmuff's outline, and the court's sandstone (its floor's own colors). */
export const INK: Sculpture["ink"] = [0.2, 0.13, 0.09, 0.92];

export const STONE = /* glsl */ `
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
export const BROKEN = /* glsl */ `
float broken(vec3 q,vec3 b,float n,float rough,float keep){
 float d=box(q,b),R=length(b);
 for(int i=0;i<9;i++){float f=float(i);if(f>=n)break;
  vec3 k=normalize(vec3((h11(f)-.5)*.8,h11(f+9.)-.5,h11(f+21.)-.35));
  float reach=abs(k.x)*b.x+abs(k.y)*b.y+abs(k.z)*b.z;
  d=max(d,dot(q,k)-reach*(keep+h11(f+33.)*.3));}
 // Bites out of its edges, and the beds the stone was laid down in.
 float edge=smoothstep(-5.,0.,d);
 d+=edge*(fbm(q*.13)-.35)*rough;
 return d;}
/** The heap round the foot of what came up, so it grows out of the floor. */
float heap(vec3 p,vec2 wide,float size){
 float d=1e3;
 for(int i=0;i<9;i++){float f=float(i)+40.,a=(float(i)+h11(f)*.7)/9.*6.28318;
  vec3 c=p-vec3(cos(a)*wide.x,sin(a)*wide.y,1.);c.xy=rot(h11(f+3.)*6.)*c.xy;c.xz=rot(h11(f+5.)*1.4)*c.xz;
  float s=size*(.6+.7*h11(f+7.));
  d=min(d,max(box(c,vec3(s,s*.8,s*.7)),dot(c,normalize(vec3(.6,.5,.7)))-s*.7));}
 return d+(fbm(p*.2)-.5)*2.;}
`;

/** A slab of the court heaved up on edge; uT is the way it leans (a turn). */
export const slab: Sculpture = {
  name: "slab",
  width: 164,
  height: 164,
  ax: 82,
  ay: 104,
  ink: INK,
  inkWidth: 1.2,
  frames: Array.from({ length: 8 }, (_, i) => ({ t: i / 8, seed: i + 1 })),
  form: `${STONE}${BROKEN}
const float LEAN=-.8;
vec3 rotated(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;return p;}
vec3 local(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;p.z-=18.;p.xz=rot(LEAN)*p.xz;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float d=broken(q,vec3(11.,42.,44.),5.,6.,.66);
 // The groove its mason cut round its face, and the beds in its broken sides.
 float in1=min(40.-abs(q.y),46.-q.z);
 d+=(1.-smoothstep(1.2,2.6,abs(in1-9.)))*1.8*step(8.,q.x);
 d+=smoothstep(.3,.5,abs(fract(q.x*.13+noise(q*.04)*.8)-.5))*1.5*(1.-smoothstep(7.,10.,abs(q.x)));
 d=min(d,heap(rotated(p),vec2(17.,38.),10.));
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
 return vec4(mix(c,c*vec3(1.45,.95,.62),up*.42),1.);}`,
};

/** A lump thrown from the break; code turns it as it flies. */
export const chunk: Sculpture = {
  name: "chunk",
  width: 60,
  height: 60,
  ax: 30,
  ay: 42,
  ink: INK,
  inkWidth: 1.2,
  frames: Array.from({ length: 6 }, (_, i) => ({ t: i / 6, seed: i + 11 })),
  form: `${STONE}${BROKEN}
float map(vec3 p){p.z-=12.;p.xy=rot(uSeed*1.9)*p.xy;p.xz=rot(uSeed*1.3)*p.xz;gId=1.;
 return broken(p,vec3(12.,14.,11.)*(.75+.35*h11(1.)),9.,4.,.52);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(stone(p*1.6,n),1.);}`,
};

/** A tooth of the closing jaw, pale and curved; uT is the way it points (a turn). */
export const fang: Sculpture = {
  name: "fang",
  width: 164,
  height: 164,
  ax: 82,
  ay: 96,
  ink: INK,
  inkWidth: 1.4,
  frames: Array.from({ length: 8 }, (_, i) => ({ t: i / 8, seed: i + 71 })),
  form: `${STONE}${BROKEN}
const float LONG=68.,ROOT=17.;
/** In its own frame: \`z\` runs from its root to its tip, \`x\` is the way it curves. */
vec3 local(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;p.xz=rot(-.98)*p.xz;p.x-=.003*p.z*p.z;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float u=clamp(q.z/LONG,0.,1.),r=ROOT*pow(1.-u,.72),d=-1e3;
 // Six cut faces that meet at its tip.
 for(int i=0;i<6;i++){float a=(float(i)+.5+.25*h11(float(i)))*1.0472;d=max(d,dot(q.xy,vec2(cos(a),sin(a)))-r);}
 d=max(d,q.z-LONG)*.72+(fbm(q*.12)-.5)*1.6;
 gId=2.;
 float s=heap(p,vec2(19.,16.),7.5);
 if(s<d){d=s;gId=1.;}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=stone(p,n);
 if(id<1.5)return vec4(c*vec3(.9,.86,.86),1.);
 // Pale as a tooth on its lit faces, brown at its root.
 float l=dot(n,LIGHT)*.5+.5,u=clamp(local(p).z/LONG,0.,1.);
 vec3 bone=l<.42?vec3(.55,.43,.34):l<.68?vec3(.84,.73,.55):vec3(1.,.95,.82);
 return vec4(mix(c,bone*(.94+.1*noise(p*.2)),.35+.6*smoothstep(.06,.4,u)),1.);}`,
};
