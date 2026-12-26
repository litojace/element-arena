// A tooth of Cragmuff's closing jaw: a pale, curved fang of stone that comes up
// out of a dark socket it broke in the court, its shadow short on the floor.
import type { Sculpture } from "./sculptor";
import { BROKEN, INK, STONE } from "./stone";

/** uT is the way it points (a turn). */
export const fang: Sculpture = {
  name: "fang",
  width: 176,
  height: 176,
  ax: 88,
  ay: 102,
  ink: INK,
  inkWidth: 1.4,
  frames: Array.from({ length: 8 }, (_, i) => ({ t: i / 8, seed: i + 71 })),
  form: `${STONE}${BROKEN}
const float LONG=72.,ROOT=17.,SOCKET=25.;
/** What lies on the floor and gets no outline: the ink takes it for empty. */
const float FLOOR=-1.;
/** One that points at the viewer leans further over, or it would look like a stub. */
float lean(){return -.86-.3*max(0.,-sin(uT*6.28318));}
/** In its own frame: \`z\` runs from its root to its tip, \`x\` is the way it curves. */
vec3 local(vec3 p){p.xy=rot(-uT*6.28318)*p.xy;p.xz=rot(lean())*p.xz;p.x-=.003*p.z*p.z;return p;}
float tooth(vec3 p){
 vec3 q=local(p);
 float u=clamp(q.z/LONG,0.,1.),r=ROOT*pow(1.-u,.72),d=-1e3;
 // Six cut faces that meet at its tip.
 for(int i=0;i<6;i++){float a=(float(i)+.5+.25*h11(float(i)))*1.0472;d=max(d,dot(q.xy,vec2(cos(a),sin(a)))-r);}
 return max(d,q.z-LONG)*.72+(fbm(q*.12)-.5)*1.6;}
/** The paving it came through, tipped up round it in broken pieces. */
float paving(vec3 p){
 float d=1e3;
 for(int i=0;i<8;i++){float f=float(i)+3.,a=(float(i)+.5*h11(f))/8.*6.28318;
  vec3 c=p;c.xy=rot(-a)*c.xy;c-=vec3(SOCKET+4.+3.*h11(f+4.),0.,1.);
  c.xz=rot(.34+.3*h11(f+8.))*c.xz;
  d=min(d,max(box(c,vec3(5.+3.*h11(f+2.),7.+4.*h11(f+6.),2.6)),dot(c.xy,normalize(vec2(.5,h11(f+9.)-.5)))-5.));}
 return d+(fbm(p*.2)-.5)*1.4;}
float map(vec3 p){
 float d=tooth(p),s=paving(p),floor0=max(p.z-.2,length(p.xy)-70.);
 gId=2.;
 if(s<d){d=s;gId=1.;}
 d=max(d,-p.z);
 if(floor0<d){d=floor0;gId=FLOOR;}
 return d;}
/** How much of the light the tooth keeps from the floor here: short, gone well before its tip's. */
float shade(vec3 p){
 float open=1.;
 for(float t=2.;t<46.;t+=2.)open=min(open,.5+tooth(p+LIGHT*t)*.22);
 return (1.-smoothstep(0.,1.,open))*(1.-smoothstep(26.,54.,length(p.xy)));}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id<0.){
  float hole=1.-smoothstep(SOCKET-1.,SOCKET+1.,length(p.xy)+(noise(p*.16)-.5)*9.);
  return vec4(mix(vec3(.2,.13,.1),vec3(.11,.07,.06),hole),max(hole,shade(p)*.55));}
 vec3 c=stone(p,n);
 if(id<1.5)return vec4(mix(c,LIT,.25*smoothstep(.6,.9,n.z)),1.);
 // Pale as a tooth on its lit faces; brown, then dark, where it goes into the ground.
 float l=dot(n,LIGHT)*.5+.5,u=clamp(local(p).z/LONG,0.,1.);
 vec3 bone=l<.42?vec3(.55,.43,.34):l<.68?vec3(.84,.73,.55):vec3(1.,.95,.82);
 return vec4(mix(c,bone*(.94+.1*noise(p*.2)),.35+.6*smoothstep(.1,.42,u))*mix(.42,1.,smoothstep(0.,15.,p.z)),1.);}`,
};
