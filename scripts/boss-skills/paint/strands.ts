// The twins' current as things that can be held: a rope of two strands, the
// knot that runs along it, a chain's links, and a hand to slap.
import type { Sculpture } from "./sculptor";
import { LINE, STORM } from "./storm";

const TURNS = 4;
/** One turn of a rope of gold and blue; its strands move along it (four). */
export const rope: Sculpture = {
  name: "rope",
  width: 56,
  height: 40,
  ax: 28,
  ay: 20,
  ink: LINE,
  inkWidth: 1.3,
  endless: true,
  frames: Array.from({ length: TURNS }, (_, i) => ({ t: i / TURNS, seed: 1 })),
  form: `${STORM}
float strand(vec3 p,float half_){float a=(p.x/56.-uT+half_)*TURN;
 return (length(vec2(p.y-cos(a)*5.6,p.z-sin(a)*5.6))-5.4)*.78;}
float map(vec3 p){float a=strand(p,0.),b=strand(p,.5);gId=a<b?1.:2.;return min(a,b);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(current(n,v,id-1.),1.);}`,
};

/** A quarter of a turn of it, and a little over at each end: laid where it bends. */
export const bit: Sculpture = {
  ...rope,
  name: "bit",
  width: 20,
  ax: 10,
  form: rope.form.replace("p.x/56.-uT", "p.x/56.-uT-.375"),
};

/** Where it snapped: its last turn, the two strands sprung apart to their tips. */
export const fray: Sculpture = {
  ...rope,
  name: "fray",
  height: 56,
  ay: 28,
  form: `${STORM}
float strand(vec3 p,float half_){float u=clamp((p.x+28.)/50.,0.,1.),
  a=(p.x/56.-uT+half_)*TURN,side=cos((-.1-uT+half_)*TURN)<0.?-1.:1.,loose=smoothstep(.34,.95,u);
 vec2 c=mix(vec2(cos(a),sin(a))*5.6,vec2(side*(3.+15.*u*u),0.),loose);
 return max(length(p.yz-c)-mix(5.4,2.2,loose),length(vec3(p.x-20.,p.yz-c))*step(20.,p.x)-2.2)*.6;}
float map(vec3 p){float a=strand(p,0.),b=strand(p,.5);gId=a<b?1.:2.;return min(a,b);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(current(n,v,id-1.),1.);}`,
};

/** The knot in it: both strands tied round one white heart. */
export const knot: Sculpture = {
  name: "knot",
  width: 48,
  height: 46,
  ax: 24,
  ay: 23,
  ink: LINE,
  inkWidth: 1.2,
  frames: [0, 1, 2].map((i) => ({ t: i / 3, seed: 1 })),
  form: `${STORM}
float loop_(vec3 p,float turn){p.xz=rot(turn)*p.xz;p.xy=rot(turn*1.7+uT*2.1)*p.xy;
 return length(vec2(length(p.xy)-11.5,p.z))-3.6;}
float map(vec3 p){float a=loop_(p,.5),b=loop_(p,2.2),c=length(p)-12.4;
 gId=a<b?1.:2.;float d=min(a,b);if(c<d){d=c;gId=3.;}return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(id>2.5?SPARK:current(n,v,id-1.),1.);}`,
};

/** A chain's link: seen open, seen from its side; gold, then blue. */
export const link: Sculpture = {
  name: "link",
  width: 50,
  height: 38,
  ax: 25,
  ay: 19,
  ink: LINE,
  inkWidth: 1.3,
  frames: [0, 1, 2, 3].map((i) => ({ t: i % 2, seed: i < 2 ? 0 : 1 })),
  form: `${STORM}
float map(vec3 p){vec3 q=facing(p,0.);q.yz=rot(mix(.25,1.22,uT))*q.yz;
 gId=1.;q.x-=clamp(q.x,-8.,8.);return (length(vec2(length(q.xy)-8.4,q.z))-3.7)*.85;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(current(n,v,uSeed),1.);}`,
};

/** A hand of current held up, its palm to the right: gold, then blue. */
export const hand: Sculpture = {
  name: "hand",
  width: 84,
  height: 116,
  ax: 42,
  ay: 60,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0, 1].map((t) => ({ t, seed: 1 })),
  form: `${STORM}
float map(vec3 p){vec3 q=facing(p,0.);q.xz=rot(-.62)*q.xz;
 // Four fingers and a thumb round a cushion of a palm.
 float d=box(q-vec3(0.,6.,0.),vec3(4.,13.,13.))-6.;
 for(int i=0;i<4;i++){float f=float(i)-1.5;
  d=smin(d,rod(q,vec3(0.,-8.,f*9.2),vec3(1.,-31.+2.6*f*f,f*11.4),5.8,5.4),3.);}
 d=smin(d,rod(q,vec3(2.,10.,15.),vec3(5.,-6.,29.),5.8,5.2),4.);
 gId=1.;
 // Its cuff: a short sleeve, rolled over at its end.
 float round=length(q.xz*vec2(1.2,1.)),sleeve=smax(round-14.,abs(q.y-28.)-6.,3.);if(sleeve<d){d=sleeve;gId=2.;}
 float roll=length(vec2(round-13.5,q.y-34.))-4.4;if(roll<d){d=roll;gId=2.;}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(shaded(lightOn(n),IRON1,CREAM*.86,CREAM,SPARK),1.);
 return vec4(mix(own(min(.999,lightOn(n)*1.08),uT),SPARK,smoothstep(.93,.985,dot(n,-v))*.7),1.);}`,
};
