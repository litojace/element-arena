// What Cragmuff brings down and drives up: a dressed block off the roof, a
// cluster of amber, and the meteor, which is a geode once it cracks open.
import type { Sculpture } from "./sculptor";
import { BROKEN, INK, STONE } from "./stone";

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
  form: `${STONE}${BROKEN}
const vec3 HALF=vec3(35.,26.,21.);
vec3 local(vec3 p){p.z-=33.;p.xy=rot(.5+uT*1.7)*p.xy;p.xz=rot(-.62)*p.xz;p.yz=rot(.42)*p.yz;return p;}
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
 c=mix(c,LIT,.16*step(.4,n.z));
 // A stain down one side, and the moss it had up there.
 float m=smoothstep(.0,.05,fbm(p*.05+uSeed)+(p.z-58.)*.012-.5)*smoothstep(.0,.3,n.z);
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
/** The court's view draws a ball half again as tall as it is wide: this evens it. */
vec3 even(vec3 p){float along=(p.z-p.y)*.7071;return p+vec3(0.,-.7071,.7071)*along*.36;}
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

/** It lies split in two, a geode: amber teeth inside a shell of stone. */
export const geode: Sculpture = {
  name: "geode",
  width: 132,
  height: 142,
  ax: 66,
  ay: 86,
  ink: INK,
  inkWidth: 1.4,
  frames: [0, 1].map((i) => ({ t: i, seed: 71 + i })),
  form: `${STONE}${BROKEN}${METEOR}${AMBER}
/** Its hollow faces the middle of the break and up, to the light. */
vec3 local(vec3 p){p.z-=24.;p.x*=1.-2.*uT;p=even(p);p.yz=rot(-.62)*p.yz;p.xz=rot(1.02)*p.xz;return p;}
float map(vec3 p){
 vec3 q=local(p);
 float shell=round1(q,50.)+(fbm(q*.12)-.5)*3.;
 shell=max(shell,q.x+(fbm(q*.09+7.)-.5)*9.);
 float d=max(shell,33.-length(q));gId=1.;
 // The bottom of the hollow, which the teeth grow out of.
 d=min(d,max(length(q)-35.,q.x+17.));
 float teeth=1e3;
 for(int i=0;i<16;i++){float f=float(i),z=1.-(f+.5)/16.*.86,a=f*2.39996,r=sqrt(max(0.,1.-z*z));
  vec3 k=normalize(vec3(-z,cos(a)*r,sin(a)*r)),c=q-k*36.;
  // Each grows inward from the shell.
  vec3 u=normalize(cross(k,vec3(.3,.8,.5))),w=cross(k,u);
  teeth=min(teeth,crystal(vec3(dot(c,u),dot(c,w),-dot(c,k)),5.+3.*h11(f+2.),15.+10.*h11(f+3.)));}
 teeth=max(teeth,q.x-3.);
 if(teeth<d){d=teeth;gId=2.;}
 return max(d*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(amber(p,n,v),1.);
 vec3 q=local(p),c=stone(p*.7,n)*vec3(.76,.68,.68);
 // The shell's cut edge shows its bands.
 float cut=smoothstep(-9.,-4.,q.x)*step(33.,length(q)),band=length(q)+fbm(q*.08)*6.;
 vec3 rim=mix(LIT,vec3(.80,.50,.26),step(.55,fract(band*.13)));
 c*=mix(.5,1.,smoothstep(32.,34.,length(q)));
 return vec4(mix(c,rim*(.7+.3*clamp(dot(n,LIGHT),0.,1.)),cut*.8),1.);}`,
};
