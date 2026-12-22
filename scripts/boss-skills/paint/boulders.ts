// What Cragmuff throws and pushes up: great round boulders, the halves they
// break into, and a clump of basalt columns no higher than a raider's feet.
import type { Sculpture } from "./sculptor";
import { INK, STONE } from "./stone";

const ROUND = /* glsl */ `
/** A boulder: a ball the frost has knocked flats and hollows into. */
float boulder(vec3 q,float r){
 float d=length(q*vec3(1.,1.06,.96))-r;
 for(int i=0;i<10;i++){float f=float(i);
  vec3 k=normalize(vec3(h11(f+2.)-.5,h11(f+13.)-.5,h11(f+27.)-.5));
  d=max(d,dot(q,k)-r*(.80+.14*h11(f+31.)));}
 return d+(fbm(q*.09)-.5)*4.;}
/** Two cracks round it, where it will break. */
float seam(vec3 q){return abs(fbm(q*.03+11.)-.49);}
`;
const SIZE = 45;

/** It turns once over its frames as it tumbles. */
export const boulder: Sculpture = {
  name: "boulder",
  width: 104,
  height: 104,
  ax: 52,
  ay: 62,
  ink: INK,
  inkWidth: 1.5,
  frames: Array.from({ length: 6 }, (_, i) => ({ t: i / 6, seed: 91 })),
  form: `${STONE}${ROUND}
vec3 local(vec3 p){p.z-=14.;p=even(p);p.xz=rot(uT*6.28318)*p.xz;p.xy=rot(.6)*p.xy;return p;}
float map(vec3 p){vec3 q=local(p);gId=1.;
 return .75*(boulder(q,${SIZE}.)+(1.-smoothstep(0.,.022,seam(q)))*2.6);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p),c=stone(q*.8,n)*vec3(.90,.86,.86);
 return vec4(c*(1.-.5*(1.-smoothstep(.004,.02,seam(q)))),1.);}`,
};

/** Half of one, lying on its back: a dark rind and a pale clean break. */
export const half: Sculpture = {
  name: "half",
  width: 112,
  height: 104,
  ax: 56,
  ay: 66,
  ink: INK,
  inkWidth: 1.5,
  frames: [0, 1].map((i) => ({ t: i, seed: 93 + i * 3 })),
  form: `${STONE}${ROUND}
vec3 local(vec3 p){p.z-=17.;p.x*=1.-2.*uT;p=even(p);p.yz=rot(-.25)*p.yz;p.xz=rot(.72)*p.xz;return p;}
float map(vec3 p){vec3 q=local(p);
 float d=boulder(q,${SIZE}.),cut=q.x+3.+(fbm(q*.07+uSeed)-.5)*13.+(noise(q*.2)-.5)*2.;
 gId=cut>d-1.2?2.:1.;
 return max(max(d,cut)*.75,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p),c=stone(q*.8,n)*vec3(.90,.86,.86);
 if(id<1.5)return vec4(c,1.);
 // Clean stone: pale at the middle, ringed as it was laid down.
 float r=length(q.yz)/${SIZE}.,l=dot(n,LIGHT)*.5+.5;
 vec3 pale=mix(vec3(1.,.93,.77),vec3(.88,.74,.53),smoothstep(.2,.95,r));
 pale*=mix(.74,1.04,smoothstep(.35,.8,l));
 pale*=1.-.13*smoothstep(.35,.5,abs(fract(r*4.2+noise(q*.05)*.7)-.5));
 return vec4(mix(pale,c*.8,smoothstep(.86,.93,r)),1.);}`,
};

/** A clump of basalt columns, amber still soft between them. */
export const basalt: Sculpture = {
  name: "basalt",
  width: 100,
  height: 112,
  ax: 50,
  ay: 66,
  ink: INK,
  inkWidth: 1.4,
  frames: [0, 1, 2].map((i) => ({ t: i / 3, seed: 5 + i * 11 })),
  form: `${STONE}
const float ACROSS=17.;
float h21(vec2 p){return h11(floor(p.x*3.1+.5)*1.7+floor(p.y*3.1+.5)*23.3);}
/** The nearest column's middle, on a six-sided grid. */
vec2 middle(vec2 p){
 vec2 s=vec2(1.,1.7320508)*ACROSS,a=floor(p/s+.5)*s,b=(floor(p/s)+.5)*s;
 return dot(p-a,p-a)<dot(p-b,p-b)?a:b;}
float tallOf(vec2 c){float r=length(c)/38.;
 return r>1.?-20.:(27.-13.*r)*(.62+.6*h21(c));}
float map(vec3 p){
 vec2 w=p.xy;w=rot(uT*1.4)*w;
 vec2 c=middle(w),o=abs(w-c);
 float hex=max(o.x,o.x*.5+o.y*.8660254)-(ACROSS*.5-.9),top=tallOf(c);
 // Each one's top is a little worn, and slopes its own way.
 float up=p.z-top-dot(w-c,vec2(h21(c+30.),h21(c+80.))-.5)*.34;
 float d=max(hex,up)+smoothstep(-2.5,0.,hex)*smoothstep(-3.,0.,up)*1.6;
 gId=1.;
 float soft=max(length(p.xy)-39.,p.z-5.-3.*noise(p*.12));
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
