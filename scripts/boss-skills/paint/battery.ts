// The twins' batteries: a + half and a − half that snap into a whole one, the
// dock that holds a half's other, and the spring out of a flat one.
import type { Sculpture } from "./sculptor";
import { LINE, STORM } from "./storm";

const BATTERY = `${STORM}
/** How far along a cell facing us: from its − foot (0) to its + top. */
const float R=17.,TALL=56.;
`;
/** The + half, the − half, and both as one. */
export const battery: Sculpture = {
  name: "battery",
  width: 56,
  height: 80,
  ax: 28,
  ay: 42,
  ink: LINE,
  inkWidth: 1.6,
  frames: [0, 1, 2].map((t) => ({ t, seed: 1 })),
  form: `${BATTERY}
/** Each half is drawn about its own middle. */
float highOf(vec3 q){return -q.y+TALL*.5+(uT<.5?TALL*.25:uT<1.5?-TALL*.25:0.);}
float map(vec3 p){vec3 q=facing(p,0.);q.yz=rot(-.3)*q.yz;float h=highOf(q),r=length(q.xz);
 float a=uT<.5?TALL*.5:0.,b=uT>.5&&uT<1.5?TALL*.5:TALL;gId=1.;
 float d=max(r-R,max(a-h,h-b))+0.;d=smax(r-R,max(a-h,h-b),2.);
 // Its button, its steel foot, and the bare core where the other half goes.
 if(uT<.5||uT>1.5){float nub=smax(r-7.,abs(h-b-3.)-3.6,1.6);if(nub<d){d=nub;gId=2.;}}
 if(uT>.5){float foot=smax(r-R-.8,abs(h-2.5)-2.8,1.4);if(foot<d){d=foot;gId=2.;}}
 if(uT<1.5){float at=uT<.5?a-3.:b+3.,core=smax(r-R*.62,abs(h-at)-4.,1.4);if(core<d){d=core;gId=3.;}}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=facing(p,0.);q.yz=rot(-.3)*q.yz;float h=highOf(q),l=lightOn(n);
 if(id>2.5)return vec4(metal(n,v,COPPER0,COPPER1,COPPER2,COPPER3),1.);
 if(id>1.5)return vec4(metal(n,v,IRON0,IRON1,IRON2,IRON3),1.);
 float up=step(TALL*.5,h);vec3 c=own(min(.999,l*1.05),1.-up);
 // Nothing written where only its end shows.
 if(q.z>4.){float s=signOn(vec2(q.x,h-TALL*(up>.5?.75:.27)),10.6,3.3,up);
  c=s>1.5?NIGHT:s>.5?CREAM:c;}
 if(uT>1.5)c=mix(c,SPARK,smoothstep(1.6,.8,abs(h-TALL*.5)));
 return vec4(c,1.);}`,
};

/** Where a lone raider takes a half: the dock, + and then −, 58 from its middle to its rim. */
export const dock: Sculpture = {
  name: "dock",
  width: 124,
  height: 126,
  ax: 62,
  ay: 64,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0, 1].map((t) => ({ t, seed: 1 })),
  form: `${STORM}
float map(vec3 p){float r=length(p.xy);gId=1.;
 float d=max(smax(r-58.,p.z-3.,1.5),-p.z);
 float rim=length(vec2(r-53.,p.z-3.))-3.6;if(rim<d){d=rim;gId=2.;}
 // A coil of spring under whatever is set down on it.
 float a=atan(p.y,p.x)/TURN,coil=length(vec2(abs(fract((r-26.)/7.-a+.5)-.5)*7.,p.z-3.5))-1.5;
 coil=max(coil,max(28.-r,r-46.));if(coil<d){d=coil;gId=3.;}
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float l=lightOn(n);
 if(id>2.5)return vec4(metal(n,v,COPPER0,COPPER1,COPPER2,COPPER3),1.);
 if(id>1.5)return vec4(own(l,uT),1.);
 vec3 c=shaded(l*.8,RUBBER0,RUBBER1,RUBBER2,RUBBER3);
 float s=signOn(p.xy,19.,5.6,1.-uT);
 return vec4(s>1.5?NIGHT:s>.5?own(.8,uT):c,1.);}`,
};

/** The spring out of a flat battery: pressed, then sprung. */
export const spring: Sculpture = {
  name: "spring",
  width: 48,
  height: 70,
  ax: 24,
  ay: 58,
  ink: LINE,
  inkWidth: 1.2,
  frames: [16, 44].map((t) => ({ t, seed: 1 })),
  form: `${STORM}
float map(vec3 p){vec3 q=facing(p,0.);q.yz=rot(-.42)*q.yz;float h=-q.y,a=atan(q.z,q.x)/TURN,pitch=uT/4.5,d=1e3;gId=1.;
 float k=clamp(round(h/pitch-a),0.,4.);
 for(int i=-1;i<=1;i++){float at=clamp((k+float(i)+a)*pitch,0.,uT);d=min(d,length(vec2(length(q.xz)-10.+3.*at/uT,h-at)));}
 return (d-2.3)*.75;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(metal(n,v,IRON0,IRON1,IRON2,IRON3),1.);}`,
};
