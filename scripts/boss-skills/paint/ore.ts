// What Cragmuff brings down and drives up: a dressed block off the roof, a
// cluster of amber, and the meteor, whole and split.
import { CRYSTAL } from "./crystal";
import type { Sculpture } from "./sculptor";
import { BROKEN, INK, STONE } from "./stone";

const AMBER = /* glsl */ `${CRYSTAL}
const vec3 HONEY=vec3(.62,.25,.05),AMBER=vec3(1.,.62,.14),GLINT=vec3(1.,.93,.62);
/** Cut faces: honey in the shade, amber, and a glint where the light meets one. */
vec3 amber(vec3 p,vec3 n,vec3 v){
 float l=dot(n,LIGHT)*.5+.5;
 vec3 c=l<.42?HONEY:l<.7?mix(HONEY,AMBER,.72):AMBER;
 c=mix(c,GLINT,smoothstep(.86,.93,l)*.9);
 // Light held inside it, brighter toward the edges it leaves by.
 c+=vec3(.42,.2,.03)*pow(1.-abs(dot(n,v)),2.)*.6;
 return c*(.93+.14*noise(p*.16));}
`;

/** A block off the arena's roof, one corner down; three different ones. */
export const block: Sculpture = {
  name: "block",
  width: 126,
  height: 144,
  ax: 63,
  ay: 102,
  ink: INK,
  inkWidth: 1.3,
  frames: [0, 1, 2].map((i) => ({ t: i / 3, seed: i + 41 })),
  form: `${STONE}${BROKEN}
const vec3 HALF=vec3(31.,27.,25.);
vec3 local(vec3 p){p.z-=38.;p=even(p);p.xz=rot(-.3+uT*.55)*p.xz;p.yz=rot(.22-uT*.2)*p.yz;p.xy=rot(.62+uT*.5)*p.xy;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float d=broken(q,HALF,3.,4.,.8);
 // A mason's margin cut round each face.
 vec3 a=HALF-abs(q);
 float in1=a.x<a.y&&a.x<a.z?min(a.y,a.z):a.y<a.z?min(a.x,a.z):min(a.x,a.y);
 d+=(1.-smoothstep(1.,2.2,abs(in1-6.)))*1.6;
 gId=1.;return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p),c=stone(p*.7,n);
 // Each face its own shade, so that it reads as a block from far off.
 c*=mix(.62,1.12,smoothstep(-.5,.75,dot(n,LIGHT)));
 c=mix(c,LIT,.3*smoothstep(.5,.8,n.z));
 // A stain down one side, and the moss it had up there.
 float m=smoothstep(.0,.05,fbm(p*.05+uSeed)+(p.z-66.)*.014-.5)*smoothstep(.0,.3,n.z);
 return vec4(mix(c,mix(vec3(.36,.43,.19),vec3(.58,.64,.30),step(.6,dot(n,LIGHT)*.5+.5)),m*.85),1.);}`,
};

/** Amber driven up through the floor: one tall crystal and those round it. */
export const cluster: Sculpture = {
  name: "cluster",
  width: 158,
  height: 190,
  ax: 79,
  ay: 130,
  ink: INK,
  inkWidth: 1.3,
  frames: [51, 52, 57].map((seed, i) => ({ t: i / 3, seed })),
  form: `${STONE}${BROKEN}${AMBER}
float map(vec3 p){
 float d=1e3;
 // Five of near one size, fanned out like a hand; small ones between.
 for(int i=0;i<11;i++){float f=float(i),big=i<5?1.:0.;
  float a=big>.5?(f/5.)*6.28318+uT*4.+h11(f)*.5:f*2.4+uT*6.,far=big>.5?9.+6.*h11(f):20.+9.*h11(f);
  vec3 q=p-vec3(cos(a)*far,sin(a)*far*.9,0.);
  q.xy=rot(-a)*q.xy;q.xz=rot((big>.5?.24:.55)+.34*h11(f+4.))*q.xz;q.xy=rot(h11(f+7.)*6.)*q.xy;
  d=min(d,crystal(q,big>.5?9.+4.*h11(f+2.):5.+3.*h11(f+2.),big>.5?66.+34.*h11(f+3.):28.+16.*h11(f+3.)));}
 gId=2.;
 float s=heap(p,vec2(35.,30.),14.);
 if(s<d){d=s;gId=1.;}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(amber(p,n,v),1.);
 vec3 c=stone(p,n);float up=1.-clamp(p.z/26.,0.,1.);
 return vec4(mix(c,c*vec3(1.4,.96,.62),up*.4),1.);}`,
};

const METEOR = /* glsl */ `
/** A round stone with its flats knocked off. */
float round1(vec3 q,float r){
 float d=length(q)-r;
 for(int i=0;i<11;i++){float f=float(i);
  vec3 k=normalize(vec3(h11(f)-.5,h11(f+9.)-.5,h11(f+21.)-.5));
  d=max(d,dot(q,k)-r*(.8+.14*h11(f+33.)));}
 return d;}
/** How near a vein in its skin is: 0 on one. */
float vein(vec3 q){return min(abs(fbm(q*.034+3.)-.5),abs(fbm(q*.03+19.)-.47));}
`;

/** The meteor as it falls, turning: magma in its veins. */
export const meteor: Sculpture = {
  name: "meteor",
  width: 132,
  height: 132,
  ax: 66,
  ay: 66,
  ink: INK,
  inkWidth: 1.4,
  frames: Array.from({ length: 6 }, (_, i) => ({ t: i / 6, seed: 61 })),
  form: `${STONE}${METEOR}
vec3 local(vec3 p){p=even(p);p.xz=rot(uT*6.28318)*p.xz;p.xy=rot(.5)*p.xy;return p;}
float map(vec3 p){vec3 q=local(p);gId=1.;
 return .7*(round1(q,52.)+(1.-smoothstep(0.,.03,vein(q)))*3.4+(fbm(q*.12)-.5)*3.);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p),c=stone(q*.7,n)*vec3(.72,.62,.62);
 float w=vein(q);
 c=mix(c,vec3(.95,.33,.05),(1.-smoothstep(.012,.05,w))*.55);
 c=mix(c,vec3(1.,.62,.16),1.-smoothstep(.006,.024,w));
 return vec4(mix(c,vec3(1.,.95,.7),1.-smoothstep(.002,.011,w)),1.);}`,
};

/** Fire drawn out above it as it drops; its foot is the meteor's middle. */
export const fire: Sculpture = {
  name: "fire",
  width: 124,
  height: 244,
  ax: 62,
  ay: 204,
  ink: [0.62, 0.16, 0.04, 0.9],
  inkWidth: 1,
  frames: [0, 1, 2].map((i) => ({ t: i / 3, seed: 81 + i })),
  form: `
float map(vec3 p){
 // Upright, as seen: \`h\` up the picture, \`p.x\` across it.
 float h=(p.z-p.y)*.7071,away=(p.z+p.y)*.7071,d=1e3;
 for(int i=0;i<7;i++){float f=float(i),k=f-3.,far=(i==3?130.:122.-abs(k)*19.)*(.8+.3*h11(f+2.)),
  u=clamp((h+20.)/(far+20.),0.,1.),
  x=k*12.*(1.-.2*u)+sin(u*7.+f*2.1+uT*6.28318)*7.*u,
  r=(k==0.?20.:13.)*pow(1.-u,.8);
  d=smin(d,length(vec2(p.x-x,away*.8))-r+max(0.,h-far)+max(0.,-20.-h),3.);}
 gId=1.;return d*.6;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Hottest down the middle and at its foot, in four flat bands.
 float h=clamp((p.z-p.y)*.7071/135.,0.,1.),heat=abs(dot(n,v))*(1.05-.8*h)+.2*(1.-h)-.12+(fbm(vec3(p.x*.06,h*7.-uT*4.,1.))-.5)*.5;
 vec3 c=heat<.3?vec3(.86,.27,.07):heat<.55?vec3(1.,.50,.12):heat<.98?vec3(1.,.77,.27):vec3(1.,.96,.74);
 return vec4(c,1.);}`,
};

/**
 * It lies split in two: a thick dark crust, molten within. The first pair is
 * as it opens, the second when its heat has gone.
 */
export const split: Sculpture = {
  name: "split",
  width: 142,
  height: 142,
  ax: 71,
  ay: 88,
  ink: INK,
  inkWidth: 1.4,
  frames: [0, 1, 2, 3].map((i) => ({ t: i, seed: 71 + (i % 2) * 4 })),
  form: `${STONE}${BROKEN}${METEOR}
float side(){return 1.-2.*mod(uT,2.);}
/** Its broken face looks up and to the middle of the break. */
vec3 local(vec3 p){p.z-=20.;p.x*=side();p=even(p);p.yz=rot(-.3)*p.yz;p.xz=rot(.95)*p.xz;return p;}
float cut(vec3 q){return q.x+(fbm(vec3(q.yz*.05,uSeed))-.5)*15.;}
float map(vec3 p){
 vec3 q=local(p);
 float d=round1(q,52.)+(1.-smoothstep(0.,.03,vein(q)))*2.6+(fbm(q*.12)-.5)*4.,c=cut(q);
 // The crust stands a little proud of what it holds.
 c+=4.*(1.-smoothstep(33.,38.,length(q.yz)));
 gId=c>d-1.?2.:1.;
 return max(max(d,c)*.65,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p),c=stone(q*.7,n)*vec3(.60,.52,.53);
 float cold=step(2.,uT),r=length(q.yz)+5.*(fbm(q*.08)-.5);
 if(id<1.5)return vec4(c,1.);
 // The break: crust, then melt that is whiter the deeper in it was.
 float heat=1.-smoothstep(4.,40.,r);
 vec3 melt=heat<.16?vec3(.72,.18,.04):heat<.42?vec3(.95,.40,.07):heat<.74?vec3(1.,.67,.18):vec3(1.,.92,.60);
 // Skin already setting on it, in a few dark rafts.
 float raft=smoothstep(.52,.56,fbm(q*.075+uSeed+4.))*(1.-smoothstep(.7,.9,heat));
 melt=mix(melt,vec3(.34,.10,.05),raft*.8);
 vec3 set=mix(vec3(.25,.19,.19),vec3(.40,.33,.32),smoothstep(.3,.75,fbm(q*.075+uSeed+4.)));
 melt=mix(melt,set*(.7+.5*clamp(dot(n,LIGHT)*.5+.5,0.,1.)),cold);
 return vec4(mix(melt,c*.9,smoothstep(38.,41.,r)),1.);}`,
};
