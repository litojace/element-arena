// What Cragmuff brings down and drives up: a dressed block off the roof, a
// cluster of amber, and the meteor, which is a geode once it cracks open.
import type { Sculpture } from "./sculptor";
import { BROKEN, INK, STONE } from "./stone";

const EVEN = /* glsl */ `
/** The court's view draws a ball half again as tall as it is wide: this evens it. */
vec3 even(vec3 p){float along=(p.z-p.y)*.7071;return p+vec3(0.,-.7071,.7071)*along*.36;}
`;

const AMBER = /* glsl */ `
const vec3 HONEY=vec3(.62,.25,.05),AMBER=vec3(1.,.62,.14),GLINT=vec3(1.,.93,.62);
/** A crystal: six sides and a point. */
float crystal(vec3 q,float r,float h){vec2 a=abs(q.xy);
 float across=max(a.x*.866+a.y*.5,a.y);
 return max(max(across-r,(q.z-h)*.5+across*.82-r*.1),-q.z-4.);}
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
  form: `${STONE}${BROKEN}${EVEN}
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
  form: `${STONE}${EVEN}${METEOR}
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
  height: 216,
  ax: 62,
  ay: 176,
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

/** It lies split in two, a geode: a thin rind of stone packed with amber. */
export const geode: Sculpture = {
  name: "geode",
  width: 142,
  height: 142,
  ax: 71,
  ay: 88,
  ink: INK,
  inkWidth: 1.4,
  frames: [0, 1].map((i) => ({ t: i, seed: 71 + i * 4 })),
  form: `${STONE}${BROKEN}${EVEN}${METEOR}${AMBER}
/** Its hollow faces up and to the middle of the break. */
vec3 local(vec3 p){p.z-=25.;p.x*=1.-2.*uT;p=even(p);p.yz=rot(-.35)*p.yz;p.xz=rot(1.02)*p.xz;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float shell=round1(q,51.)+(fbm(q*.1)-.5)*5.;
 shell=max(shell,q.x+(fbm(q*.06+7.+uSeed)-.5)*26.);
 float d=max(shell,41.-length(q));gId=1.;
 d=min(d,max(length(q)-47.,q.x+17.));
 // Amber grown in from all round the rind, shoulder to shoulder.
 float teeth=1e3;
 for(int i=0;i<24;i++){float f=float(i),z=1.-(f+.5)/24.*.94,a=f*2.39996+uSeed,r=sqrt(max(0.,1.-z*z));
  vec3 k=normalize(vec3(-z,cos(a)*r,sin(a)*r)),c=q-k*43.;
  vec3 to=normalize(vec3(.45,0.,0.)-k),u=normalize(cross(to,vec3(.3,.8,.5))),w=cross(to,u);
  teeth=min(teeth,crystal(vec3(dot(c,u),dot(c,w),dot(c,to)),7.+4.5*h11(f+2.),17.+17.*h11(f+3.)));}
 if(teeth<d){d=teeth;gId=2.;}
 return max(d*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 q=local(p);
 // Deeper in it is richer, as if lit through.
 if(id>1.5)return vec4(amber(p,n,v)*mix(vec3(.78,.62,.5),vec3(1.),smoothstep(-34.,-8.,q.x)),1.);
 vec3 c=stone(p*.7,n)*vec3(.70,.63,.64);
 // One pale band where the rind is cut, then dark honey.
 float in1=smoothstep(41.5,42.5,length(q)),band=in1*step(length(q),46.)*step(-24.,q.x);
 c=mix(c,vec3(.93,.80,.58),band*.85*step(-.1,dot(n,v)));
 return vec4(mix(vec3(.30,.12,.03),c,in1),1.);}`,
};
