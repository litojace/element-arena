// What the twins' current runs through: brass cymbals, iron filings, copper
// hoops, and a cable with its rubber torn.
import type { Sculpture } from "./sculptor";
import { LINE, STORM } from "./storm";

/** The left of a pair of cymbals: held open (0), then turned to meet the other (3). */
export const cymbal: Sculpture = {
  name: "cymbal",
  width: 136,
  height: 132,
  ax: 68,
  ay: 66,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0.95, 0.68, 0.42, 0.2].map((t) => ({ t, seed: 1 })),
  form: `${STORM}
const float R=57.;
/** x along its axis, away from the other one; y how far from its middle. */
vec2 local(vec3 p){vec3 q=facing(p,0.);q.xz=rot(-uT)*q.xz;return vec2(q.x,length(q.yz));}
float map(vec3 p){vec2 q=local(p);gId=1.;
 float bow=-17.*exp(-pow(q.y/15.,2.))-7.*(1.-pow(q.y/R,2.));
 float d=max(abs(q.x-bow)-1.5,q.y-R)*.55;
 // Its strap, behind.
 vec3 s=facing(p,0.);s.xz=rot(-uT)*s.xz;
 float strap=length(vec2(length(s.xy-vec2(-27.,0.))-9.,s.z))-3.4;
 if(strap<d){d=strap;gId=2.;}return d;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(shaded(lightOn(n),RUBBER0,RUBBER1,RUBBER2,RUBBER3),1.);
 vec2 q=local(p);
 // Hammered in rings, and lit along two spokes as spun brass is.
 vec3 s=facing(p,0.);float a=atan(s.y,s.z+s.x),spoke=pow(abs(cos(a-1.0)),7.);
 vec3 c=metal(n,v,BRASS0,BRASS1,BRASS2,BRASS3);
 c=mix(c,BRASS3,spoke*.6*step(15.,q.y));
 c=mix(c,BRASS1,smoothstep(.35,.9,sin(q.y*.95))*.38*step(17.,q.y));
 c=mix(c,BRASS3,smoothstep(R-3.4,R-2.,q.y)*.8);
 return vec4(c,1.);}`,
};

/** Iron filings on the floor, lying the way the pull runs from pole to pole. */
export const filings: Sculpture = {
  name: "filings",
  width: 204,
  height: 204,
  ax: 102,
  ay: 102,
  ink: LINE,
  inkWidth: 0,
  frames: [{ t: 0, seed: 4 }],
  form: `${STORM}
const float APART=8.6;
float map(vec3 p){gId=1.;return max(p.z,length(p.xy)-100.);}
vec2 pull(vec2 p){vec2 a=p-vec2(-44.,0.),b=p-vec2(44.,0.);return normalize(a/dot(a,a)-b/dot(b,b)+1e-6);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float near=9.;vec3 c=NIGHT;
 // The nearest needle: one to a cell, each lying along the pull where it is.
 for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 i=floor(p.xy/APART)+vec2(x,y);
  vec3 w=h33(vec3(i,3.));vec2 o=(i+.5+(w.xy-.5)*.8)*APART,g=p.xy-o;float r=length(o);
  // Fewer in its middle, where whoever is caught stands; none over its edge.
  if(r>91.||w.z<.62-.5*smoothstep(18.,70.,r))continue;
  vec2 to=pull(o),side=vec2(-to.y,to.x);float along=dot(g,to),off=dot(g,side),long_=5.5+3.5*w.x;
  float wide=1.75*(1.-pow(min(1.,abs(along)/long_),2.)),d=abs(off)-wide;
  if(abs(along)<long_&&d<near){near=d;
   // Lit along the side that faces the light.
   float lit=step(0.,-off*dot(side,vec2(.84,.54)));c=mix(IRON1,mix(IRON2,IRON3,w.y),lit);}}
 if(near>1.1)return vec4(0.);
 return vec4(near>-.05?NIGHT:c,near>-.05?.75:1.);}`,
};

const LEANS = [-1, 0, 1];
/** Filings standing on end in a bunch: they lean left, stand, lean right (two of each). */
export const tuft: Sculpture = {
  name: "tuft",
  width: 84,
  height: 74,
  ax: 42,
  ay: 58,
  ink: LINE,
  inkWidth: 1,
  frames: [1, 2].flatMap((seed) => LEANS.map((t) => ({ t, seed }))),
  form: `${STORM}
float map(vec3 p){float d=1e3;gId=1.;
 for(int i=0;i<8;i++){float f=float(i),w=h11(f+1.),x=(f-3.5)*3.1+(w-.5)*2.,y=(h11(f+9.)-.5)*8.;
  vec3 a=vec3(x,y,-1.),b=vec3(x*1.75+uT*15.,y*1.5,24.+13.*h11(f+5.)-abs(x)*.55);
  d=min(d,rod(p,a,b,2.1,.35));}
 return max(min(d,length(p*vec3(.34,.7,1.4))-4.2),-p.z-1.)*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=shaded(min(.999,lightOn(n)*mix(.8,1.12,smoothstep(0.,14.,p.z))),IRON1,IRON2,IRON3,IRON3);
 return vec4(mix(c,BLUE2,smoothstep(9.,24.,p.z)*.75),1.);}`,
};

/** A copper hoop round something: its far half, then its near half. */
export const hoop: Sculpture = {
  name: "hoop",
  width: 150,
  height: 72,
  ax: 75,
  ay: 36,
  ink: LINE,
  inkWidth: 1.4,
  frames: [-1, 1].map((t) => ({ t, seed: 1 })),
  form: `${STORM}
float map(vec3 p){vec3 q=facing(p,0.);q.yz=rot(-1.18)*q.yz;gId=1.;
 return length(vec2(length(q.xy)-63.,q.z))-5.2;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=facing(p,0.);
 if(q.y*uT<0.)return vec4(0.,0.,0.,-1.);
 vec3 c=metal(n,v,COPPER0,COPPER1,COPPER2,COPPER3);
 return vec4(c,1.);}`,
};

/** How far each way the thick cable reaches from its middle line (px). */
const CABLE = 40;
const CABLE_FORM = `${STORM}
const float H=${CABLE.toFixed(1)};
/** Its rubber: low and broad, with a rib every so often. */
float hull(vec3 p){float y=abs(p.y)/H,top=11.*pow(max(0.,1.-pow(y,3.)),.6);
 return max(max(p.z-top-1.4*smoothstep(.35,.6,abs(fract(p.x/12.)-.5)*2.),-p.z-.5),abs(p.y)-H)*.6;}
vec3 rubber(vec3 n,vec3 v){float shine=smoothstep(.45,.6,pow(max(dot(reflect(v,n),LIGHT),0.),9.));
 // Darker than the plates it lies on, so that it reads as a thing on them.
 return mix(shaded(lightOn(n)*.62,RUBBER0,RUBBER1,RUBBER2,RUBBER3),RUBBER3,shine*.55);}
`;
/** A length of it: Fizz's gold end, bare rubber, Crackle's blue end. */
export const cable: Sculpture = {
  name: "cable",
  width: 48,
  height: 104,
  ax: 24,
  ay: 54,
  ink: LINE,
  inkWidth: 1.6,
  endless: true,
  frames: [0, 1, 2].map((t) => ({ t, seed: 1 })),
  form: `${CABLE_FORM}
float map(vec3 p){gId=1.;return hull(p);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 c=rubber(n,v);
 if(abs(uT-1.)>.5)c=mix(c,own(lightOn(n),uT*.5),step(.2,abs(fract(p.x/24.+.25)-.5)*2.)*.92);
 return vec4(c,1.);}`,
};
/** The middle of it, its rubber torn open on bare copper: a little, then wide (three). */
export const tear: Sculpture = {
  name: "tear",
  width: 144,
  height: 112,
  ax: 72,
  ay: 58,
  ink: LINE,
  inkWidth: 1.5,
  endless: true,
  frames: [0.3, 0.65, 1].map((t) => ({ t, seed: 2 })),
  form: `${CABLE_FORM}
float lip(vec3 p){float saw=abs(fract(p.y/17.+.2*sign(p.x))-.5)*2.;return mix(14.,47.,uT)+(saw-.5)*17.-abs(p.y)*.12;}
/** Which of its fine wires this is over, wound round it at a slant. */
float wire(vec3 p){return p.y/7.4+p.x/22.;}
float map(vec3 p){float open=lip(p)-abs(p.x),d=max(hull(p),open*.6);gId=1.;
 float y=abs(p.y)/(H-7.),round_=7.*pow(max(0.,1.-pow(y,3.)),.6),f=fract(wire(p))-.5,
  core=max(max(p.z-round_-2.6*sqrt(max(0.,1.-3.6*f*f)),-p.z-.5),abs(p.y)-H+7.)*.5;
 if(core<d){d=core;gId=2.+mod(floor(wire(p)),2.);}
 return d;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5){vec3 c=metal(n,v,COPPER0,COPPER1,COPPER2,COPPER3);
  return vec4(mix(c,SPARK,smoothstep(30.,0.,abs(p.x))*.3*uT)*(id>2.5?.9:1.),1.);}
 vec3 c=rubber(n,v);float in_=abs(p.x)-lip(p);
 return vec4(mix(c,RUBBER3,smoothstep(5.,2.,in_)*.8),1.);}`,
};
