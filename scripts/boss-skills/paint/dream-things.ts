// What Snoozaku's dreams are full of: notes, Zs, lamps that are stars, and
// bubbles of night with a sheep to count in each.
import { DREAM, LINE } from "./dream";
import type { Sculpture } from "./sculptor";

/** Upright things face the viewer: q is across, down the screen, and toward it. */
const FACING = `vec3 facing(vec3 p,float up){float s=p.y-(p.z-up)*.86;return vec3(p.x,s*.9,((p.z-up)+p.y*.86)*.78);}`;

/** A music note, stuffed like a toy: one, and two joined. */
export const note: Sculpture = {
  name: "note",
  width: 60,
  height: 66,
  ax: 30,
  ay: 58,
  ink: LINE,
  inkWidth: 1.4,
  frames: [0, 1].map((seed) => ({ t: 0, seed })),
  form: `${DREAM}${FACING}
float map(vec3 p){vec3 q=facing(p,26.);gId=1.;float d;
 if(uSeed<.5){d=ball(vec3(rot(.35)*(q.xy-vec2(-5.,15.)),q.z),vec3(0.),vec3(11.,8.5,7.));
  d=smin(d,rod(q,vec3(4.,13.,0.),vec3(4.,-18.,0.),3.2,3.2),1.5);
  d=smin(d,rod(q,vec3(4.,-17.,0.),vec3(15.,-8.,0.),4.6,3.),2.);d=smin(d,rod(q,vec3(15.,-8.,0.),vec3(15.,0.,0.),3.,1.8),1.5);}
 else{d=ball(vec3(rot(.35)*(q.xy-vec2(-13.,15.)),q.z),vec3(0.),vec3(9.5,7.5,6.5));
  d=min(d,ball(vec3(rot(.35)*(q.xy-vec2(10.,11.)),q.z),vec3(0.),vec3(9.5,7.5,6.5)));
  d=smin(d,rod(q,vec3(-5.5,13.,0.),vec3(-5.5,-14.,0.),2.9,2.9),1.5);d=smin(d,rod(q,vec3(17.5,9.,0.),vec3(17.5,-18.,0.),2.9,2.9),1.5);
  d=smin(d,rod(q,vec3(-5.5,-13.,0.),vec3(17.5,-17.,0.),4.6,4.6),1.5);}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(lamp(n,v,p,1.),1.);}`,
};

/** A Z of cloud, as big as a snore: leaning one way, and the other. */
export const zee: Sculpture = {
  name: "zee",
  width: 112,
  height: 112,
  ax: 56,
  ay: 92,
  ink: LINE,
  inkWidth: 1.6,
  frames: [-1, 1].map((seed) => ({ t: 0, seed })),
  form: `${DREAM}${FACING}
float bead(vec3 q,vec2 a,vec2 b){float d=1e3;for(int i=0;i<5;i++){float f=float(i),w=h31(vec3(f,a.x+a.y,b.y));
  d=smin(d,length(q-vec3(mix(a,b,f/4.),0.))-(9.5+3.5*w),4.);}return d;}
float map(vec3 p){vec3 q=facing(p,44.);q.xy=rot(uSeed*.16)*q.xy;gId=1.;
 float d=bead(q,vec2(-25.,-28.),vec2(25.,-28.));d=smin(d,bead(q,vec2(24.,-26.),vec2(-24.,26.)),2.);
 d=smin(d,bead(q,vec2(-25.,28.),vec2(26.,28.)),2.);return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(cotton(n,p),1.);}`,
};

/** A lamp in the shape of a star: turning as it falls (four), then stuck in the floor, lit and out. */
export const star: Sculpture = {
  name: "star",
  width: 92,
  height: 96,
  ax: 46,
  ay: 70,
  ink: LINE,
  inkWidth: 1.6,
  frames: [0, 1, 2, 3, 4, 5].map((seed) => ({ t: seed === 5 ? 1 : 0, seed })),
  form: `${DREAM}${FACING}
float map(vec3 p){gId=1.;
 if(uSeed>3.5){// One point is down in the floor, and it leans.
  vec3 q=facing(p,21.);q.xz=rot(-.35)*q.xz;q.xy=rot(3.14159+.22)*q.xy;return max(puffStar(q,33.,11.)*.8,-p.z);}
 vec3 q=facing(p,26.);q.xz=rot(-.8+uSeed*.42)*q.xz;q.xy=rot(uSeed*.314)*q.xy;return puffStar(q,33.,11.)*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=lamp(n,v,p,1.-uT);
 return vec4(c,1.);}`,
};

/** A bubble with the night in it. Its film turns (three). */
export const dream: Sculpture = {
  name: "dream",
  width: 64,
  height: 64,
  ax: 32,
  ay: 32,
  ink: LINE,
  inkWidth: 1.3,
  frames: [0, 1 / 3, 2 / 3].map((t) => ({ t, seed: 1 })),
  form: `${DREAM}
float map(vec3 p){gId=1.;return (length(even(p-vec3(0.,0.,30.)-vec3(0.,25.8,0.)))-24.-.5*sin(p.x*.2+uT*TURN))*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float face=abs(dot(n,-v)),edge=1.-face;vec2 s=vec2(p.x,p.y-25.8-(p.z-30.)*.86);
 vec3 c=mix(DUSK,NIGHT,smoothstep(.1,.75,face));
 // Stars in it, and a pale ground of cloud to stand on.
 for(int i=0;i<7;i++){float f=float(i);vec2 o=vec2(h11(f)-.5,h11(f+20.)-.62)*34.;c=mix(c,GOLD3,smoothstep(1.5,.7,length(s-o)));}
 float ground=smoothstep(0.,1.2,s.y-11.-2.*sin(s.x*.4));c=mix(c,mix(MID,HIGH,smoothstep(20.,11.,s.y)),ground);
 // The film: rose and lilac run round its rim, one window of light.
 float band=sin(atan(s.y,s.x)*2.+uT*TURN+edge*7.);
 c=mix(c,mix(ROSE,HIGH,smoothstep(-.4,.4,band)),smoothstep(.42,.8,edge)*.85);
 float shine=smoothstep(3.2,2.,length((s-vec2(-10.,-12.))*mat2(.8,-.6,.6,.8)*vec2(.55,1.)));
 return vec4(mix(c,WHITE,shine),mix(.9,1.,edge));}`,
};

/** The sheep in it, mid-leap and landing; and the moon it leaps over. */
export const sheep: Sculpture = {
  name: "sheep",
  width: 44,
  height: 40,
  ax: 22,
  ay: 22,
  ink: LINE,
  inkWidth: 1.1,
  frames: [0, 1].map((t) => ({ t, seed: 1 })),
  form: `${DREAM}${FACING}
float map(vec3 p){vec3 q=facing(p,0.);float d=1e3;gId=1.;
 for(int i=0;i<8;i++){float a=float(i)/8.*TURN;d=smin(d,length(q-vec3(cos(a)*7.5-1.5,sin(a)*4.5-1.,0.))-4.6,1.2);}
 d=smin(d,ball(q,vec3(-1.5,-1.,1.),vec3(9.,6.5,6.)),1.);
 float face=ball(q,vec3(10.5,-2.,3.),vec3(4.4,5.,4.));face=min(face,ball(q,vec3(7.6,-5.,3.),vec3(3.,1.7,2.)));
 float kick=mix(.8,-.1,uT);
 for(int i=0;i<2;i++){float s=float(i)*2.-1.,x=s*5.5-1.5;face=min(face,rod(q,vec3(x,5.,1.),vec3(x+s*kick*6.,10.5-2.*kick,1.),1.7,1.6));}
 if(face<d){d=face;gId=2.;}return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id<1.5)return vec4(cotton(n,p),1.);
 vec2 s=vec2(p.x,p.y-p.z*.86)-vec2(11.6,-2.6);
 // Its eye is shut: it sleeps as it leaps.
 float lid=smoothstep(.8,.3,abs(length(s-vec2(0.,-1.2))-1.9))*step(-.6,s.y);
 return vec4(mix(mix(NIGHT,DUSK,steps(clamp(dot(n,LIGHT)*.5+.5,0.,.99),2.)),CREAM,lid),1.);}`,
};

/** Down from a burst pillow, turning over as it floats. */
export const down: Sculpture = {
  name: "down",
  width: 44,
  height: 30,
  ax: 22,
  ay: 15,
  ink: LINE,
  inkWidth: 0.9,
  frames: [0, 1].map((seed) => ({ t: 0, seed })),
  // Curled along its quill and round at the tip.
  form: `${DREAM}${FACING}
vec3 curled(vec3 p){vec3 q=facing(p,0.);q.y+=(q.x*q.x-40.)*(uSeed<.5?.022:-.018);return q;}
float map(vec3 p){vec3 q=curled(p);gId=1.;
 float x=(q.x-3.)/12.5,w=5.4*sqrt(max(0.,1.-x*x))*(.8+.28*x);
 float d=max(max(abs(q.y)-w,abs(q.x-3.)-12.4),abs(q.z)-1.4);
 return min(d,rod(q,vec3(-17.,0.,0.),vec3(-8.,0.,0.),.9,1.1))*.4;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=curled(p);
 vec3 c=mix(WHITE,HIGH,smoothstep(-1.,4.,q.y));return vec4(mix(c,MID,smoothstep(.9,.4,abs(q.y))*.8),1.);}`,
};
