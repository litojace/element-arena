// What Lumiwick folds out of its paper: a dart, a sky lantern, one more tier
// of its own shade, and scraps. And the brass snuffer.
import { LANTERN, LINE } from "./lantern";
import type { Sculpture } from "./sculptor";

/** The dart's headings: straight up the court (0) round to straight down (8), its right side. */
const HEADINGS = 9;
/** A paper dart in the air, pointing each way. */
export const dart: Sculpture = {
  name: "dart",
  width: 248,
  height: 284,
  ax: 124,
  ay: 134,
  ink: LINE,
  inkWidth: 1.3,
  frames: Array.from({ length: HEADINGS }, (_, i) => ({
    t: i / (HEADINGS - 1),
    seed: 1,
  })),
  form: `${LANTERN}
const float L=90.,W=52.;
vec3 local(vec3 p){p.xy=rot((uT-.5)*3.14159)*p.xy;return p;}
/** Half its width at x: a long nose, then the wings; the tail is cut in a V. */
float half_(float x){float t=(L-x)/(2.*L);return W*(t*.55+.45*t*t*1.);}
float map(vec3 p){vec3 q=local(p);float y=abs(q.y),w=half_(q.x);
 float tail=-q.x-L+smoothstep(0.,W,y)*0.+(W-y)*.42;
 // Each wing: a slope up from the fold, with its own edge folded over.
 float rise=y*.34-6.,flap=smoothstep(w*.52,w*.52+2.,y)*2.6;
 float d=max(max(abs(q.z-rise-flap)-1.1,(y-w)*.8),max(tail,q.x-L));
 gId=1.;
 float keel=max(max(y-1.3,abs(q.z+15.+(q.x+L)*-.02)-10.*clamp((L-q.x)/(1.2*L),0.,1.)),max(-q.x-L*.9,q.x-L));
 if(keel<d){d=keel;gId=2.;}
 return d*.5;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=local(p);float y=abs(q.y),w=half_(q.x);
 vec3 c=paper(n,p,.12+.5*smoothstep(26.,0.,y));
 // Creases, and a red edge like its own ribbons.
 c=mix(c,PAPER0,smoothstep(1.3,.5,abs(y-w*.52))*.75);
 c=mix(c,PAPER1,smoothstep(1.1,.4,abs(y-w*.26))*.5);
 c=mix(c,mix(RIBBON1,RIBBON2,lightOn(n)),smoothstep(5.4,4.6,w-y));
 return vec4(id>1.5?mix(PAPER1,PAPER0,.35):c,1.);}`,
};

/** A sky lantern with a flame in it; the other two are blown up too full. */
export const lantern: Sculpture = {
  name: "lantern",
  width: 112,
  height: 132,
  ax: 56,
  ay: 116,
  ink: LINE,
  inkWidth: 1.3,
  frames: [0, 0.5, 1].map((t) => ({ t, seed: 1 })),
  form: `${LANTERN}
float girth(float t){float s=mix(24.,45.,uT);return s*(.66+.62*pow(max(0.,sin(3.1416*(t*.8+.13))),.8));}
float map(vec3 p){vec3 q=facing(p,0.);float h=-q.y/.9,H=mix(74.,92.,uT),t=clamp((h-8.)/H,0.,1.);
 float R=girth(t)*.74,a=atan(q.x,q.z),rib=(1.-abs(sin(a*4.)))*mix(1.2,-.6,uT);gId=1.;
 float d=smax((length(q.xz)-R-rib)*.8,max(8.-h,h-H-8.),12.);
 float hoop=max(abs(h-9.)-2.6,length(q.xz)-girth(0.)*.74-1.4);
 if(hoop<d){d=hoop;gId=2.;}return d*.6;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=facing(p,0.);float h=-q.y/.9;
 if(id>1.5)return vec4(metal(n,v,BRASS0,BRASS1,BRASS2,BRASS3),1.);
 float a=atan(q.x,q.z),fire=exp(-pow(length(vec2(q.x,h-26.))/mix(26.,44.,uT),2.));
 float l=clamp(lightOn(n)*.5+fire*.75,0.,.999);
 vec3 c=shaded(l,PAPER1,PAPER2,PAPER3,FLAME3);
 c=mix(c,PAPER0,smoothstep(.16,.06,abs(sin(a*4.)))*.45);
 return vec4(c,1.);}`,
};

/**
 * One more tier of its shade, as it unfolds: the same puffed folds as its
 * body's, each wider than the one over it, down to a brass wire and a singed
 * edge. It hangs behind Lumiwick, so its top is up under the hoop.
 */
export const tier: Sculpture = {
  name: "tier",
  width: 268,
  height: 256,
  ax: 134,
  ay: 116,
  ink: LINE,
  inkWidth: 1.3,
  frames: [0.12, 0.35, 0.65, 1].map((t) => ({ t, seed: 1 })),
  form: `${LANTERN}
const float IN=22.,FOLDS=4.;
float far(){return mix(26.,104.,uT);}
/** How far out from the hoop (0) to the edge (1) a point is. */
float out_(vec3 p){return (length(p.xy*vec2(1.,1.2))-IN)/far();}
/** How far the burnt edge is eaten in, round it. */
float eaten(vec3 p){vec2 way=normalize(p.xy);return .012+.05*smoothstep(.45,.75,noise(vec3(way*3.4,3.)))+.012*noise(vec3(way*15.,7.));}
float puff(float k){return pow(abs(sin(k*FOLDS*3.14159)),.55);}
float map(vec3 p){float k=out_(p),c=clamp(k,0.,1.);
 float z=38.-c*far()*mix(.3,.62,c)+puff(c)*mix(7.,12.,uT);gId=1.;
 float d=max(abs(p.z-z)-1.4,max(-k,k-1.+eaten(p))*far());
 float wire=length(vec2((k-.9)*far(),p.z-z-1.))-mix(2.2,3.2,uT);
 if(wire<d){d=wire;gId=2.;}
 return d*.32;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float k=out_(p);
 if(id>1.5)return vec4(metal(n,v,BRASS0,BRASS1,BRASS2,BRASS3),1.);
 float l=lightOn(n)*.8+.3*puff(k)-.24+(noise(p*vec3(.5,.12,.5))-.5)*.04;
 vec3 c=shaded(clamp(l,0.,.999),PAPER0,PAPER1,PAPER2,PAPER3);
 c=mix(c,PAPER0*.75,smoothstep(.42,.2,puff(k)));
 float edge=(1.-eaten(p)-k)*far(),burn=smoothstep(7.,2.,edge+5.*(noise(p*.22)-.5));
 c=mix(c,PAPER0*.8,burn*.7);
 c=mix(c,SOOT,smoothstep(.45,.85,burn));
 return vec4(mix(c,FLAME1,smoothstep(1.4,.6,edge)*.45),1.);}`,
};

/** A scrap of its paper with a burning edge, turning over (three). */
export const scrap: Sculpture = {
  name: "scrap",
  width: 34,
  height: 32,
  ax: 17,
  ay: 16,
  ink: LINE,
  inkWidth: 0.9,
  frames: [0, 1, 2].map((seed) => ({ t: seed / 3, seed })),
  form: `${LANTERN}
float map(vec3 p){vec3 q=facing(p,0.);q.xz=rot(uT*2.6-.7)*q.xz;q.xy=rot(uSeed*1.3)*q.xy;q.z+=min(q.x*q.x,100.)*.03;gId=1.;
 float e=noise(vec3(q.xy*.3,uSeed*4.))*4.;return max(max(abs(q.x)-10.+e,abs(q.y)-8.+e*.7),abs(q.z)-1.)*.5;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=facing(p,0.);
 float burn=smoothstep(1.,6.,q.x+q.y*.5+4.*(noise(p*.3)-.5));
 vec3 c=mix(paper(n,p,.2),MELT1,smoothstep(.0,.5,burn));return vec4(mix(c,SOOT,smoothstep(.55,.9,burn)),1.);}`,
};

/** A brass snuffer: a bell on a long handle. */
export const snuffer: Sculpture = {
  name: "snuffer",
  width: 186,
  height: 226,
  ax: 64,
  ay: 168,
  ink: LINE,
  inkWidth: 1.4,
  frames: [{ t: 0, seed: 1 }],
  form: `${LANTERN}
float map(vec3 p){float r=length(p.xy),t=clamp(p.z/88.,0.,1.);gId=1.;
 float R=mix(41.,10.,pow(t,.92))+5.*exp(-p.z*.16);
 float d=max((r-R)*.75,max(-p.z,p.z-88.));
 d=min(d,length(vec2(r-44.,p.z-3.))-3.4);d=min(d,length(vec2(r-26.,p.z-46.))-2.6);
 d=smin(d,length(p-vec3(0.,0.,92.))-9.5,3.);
 // The handle goes up and back, with a ring to hang it by.
 vec3 a=vec3(3.,0.,93.),b=vec3(84.,-6.,130.);
 d=smin(d,rod(p,a,b,3.6,4.4),2.);
 vec3 q=facing(p-vec3(94.,-7.,0.),134.);d=min(d,length(vec2(length(q.xy)-9.,q.z))-2.8);
 return d*.8;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=metal(n,v,BRASS0,BRASS1,BRASS2,BRASS3);
 // Its lip has been in the smoke.
 return vec4(mix(c,SOOT,smoothstep(12.,2.,p.z)*.35*step(length(p.xy),60.)),1.);}`,
};
