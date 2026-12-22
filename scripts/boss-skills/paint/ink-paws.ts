// Inkpurr's paws and small bodies of ink: the ones that grab from the floor,
// the one that leads its lunge, the kittens of a split, the curse's ghost.
import { INK, LINE } from "./ink";
import type { Sculpture } from "./sculptor";

/**
 * A mitt of ink out of the floor. Up to t = .5 it rises, by .7 it has slapped
 * down in front of itself, then it melts.
 */
export const mitt: Sculpture = {
  name: "mitt",
  width: 124,
  height: 160,
  ax: 62,
  ay: 92,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0.12, 0.25, 0.37, 0.5, 0.6, 0.7, 0.82, 0.93].map((t) => ({
    t,
    seed: 1,
  })),
  form: `${INK}
float up(){return smoothstep(0.,.5,uT);}
float slap(){return smoothstep(.5,.68,uT);}
float melt(){return smoothstep(.72,1.,uT);}
/** Where the mitt is, and which way its palm looks. */
vec3 hand(){float s=slap();return mix(vec3(0.,2.,8.+58.*up()),vec3(0.,26.,11.),s)+vec3(0.,0.,16.*sin(s*3.14159))-vec3(0.,0.,9.*melt());}
vec3 toLocal(vec3 p){vec3 q=p-hand();q.yz=rot(-1.35*slap())*q.yz;return q;}
float map(vec3 p){
 vec3 h=hand();float m=melt(),big=1.-.35*m,grown=.5+.5*smoothstep(0.,.3,uT);
 // The arm bends over as it slaps.
 vec3 e=mix(vec3(0.,0.,h.z*.6),vec3(0.,4.,27.),slap())*vec3(1.,1.,1.-.8*m);
 float d=smin(rod(p,vec3(0.,0.,-6.),e,13.*big,10.*big),rod(p,e,h,10.*big,12.*big),9.);
 vec3 q=toLocal(p)/grown;
 float mit=ball(q,vec3(0.,0.,3.),vec3(20.,14.,18.)*big);
 for(int i=0;i<4;i++){float x=(float(i)-1.5);mit=smin(mit,ball(q,vec3(x*10.5,3.,19.-2.6*x*x*.9),vec3(6.6,8.,8.)*big),3.5);}
 d=smin(d,mit*grown,8.);gId=1.;
 // The pool it came out of.
 float a=atan(p.y,p.x),R=(26.+4.*sin(a*3.+1.)+2.5*sin(a*7.))*(.55+.45*up())*(1.+.35*m);
 float pool=length(vec2(max(0.,length(p.xy*vec2(1.,1.1))-R),p.z*1.4))-3.;
 d=smin(d,pool*.8,9.);
 if(slap()>.3){float k=clamp((uT-.6)/.4,0.,1.);vec3 g=p-vec3(0.,28.,0.);d=min(d,drops(g,16.,26.,34.,k));}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=ink(n,v,p),q=toLocal(p)/(.5+.5*smoothstep(0.,.3,uT));
 // Pads on the palm: one broad, four small.
 if(q.y>4.&&melt()<.5){float f=length((q.xz-vec2(0.,-1.))/vec2(8.5,6.5));
  for(int i=0;i<4;i++){float x=(float(i)-1.5);f=min(f,length((q.xz-vec2(x*10.5,19.-2.6*x*x*.9))/vec2(3.5,4.2)));}
  c=mix(c,PAD*mix(.7,1.05,clamp(dot(n,LIGHT)*.5+.6,0.,1.)),smoothstep(1.08,.95,f));}
 return vec4(c,1.);}`,
};

/** The paw that runs ahead of its lunge, seen from above, reaching right. */
export const reach: Sculpture = {
  name: "reach",
  width: 190,
  height: 100,
  ax: 125,
  ay: 50,
  ink: LINE,
  inkWidth: 1.6,
  frames: [
    { t: 0.2, seed: 1 },
    { t: 0.7, seed: 2 },
  ],
  form: `${INK}
float map(vec3 p){
 p.z=max(p.z,-.1);vec3 q=vec3(p.xy,p.z*2.2);
 float s=sin(p.x*.06+uSeed*3.)*4.;
 float d=rod(q,vec3(-118.,s,0.),vec3(0.,0.,0.),20.,24.);
 d=smin(d,ball(q,vec3(14.,0.,2.),vec3(29.,30.,16.)),14.);
 gId=1.;
 for(int i=0;i<4;i++){float x=float(i)-1.5;vec3 o=vec3(37.-3.4*x*x,x*14.5,1.);
  d=smin(d,ball(q,o,vec3(13.,8.4,11.)),4.);
  // A claw from each toe, hooked inward.
  vec3 a=o+vec3(9.,0.,3.),b=a+vec3(13.,-x*2.2,0.);float claw=rod(q,a,b,3.6,.6);
  if(claw<d){d=claw;gId=2.;}}
 // Bristle marks where it is dragged thin.
 float hair=noise(vec3(p.y*.32,1.+uSeed,p.x*.012));
 if(p.x<-20.)d=smax(d,(hair-.95+.55*smoothstep(-20.,-115.,p.x))*16.,3.);
 return max(d*.6,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(mix(MOON,GLOSS,.4),1.);
 float edge=smoothstep(.75,.25,n.z),line=noise(vec3(p.x*.03,p.y*.35,4.));
 vec3 c=mix(mix(DARK,BODY,smoothstep(.45,.62,line)),DEEP,.35*edge);
 c=mix(c,LILAC,smoothstep(.45,.7,edge)*.75);
 float shine=smoothstep(.62,.7,noise(vec3(p.x*.025+3.,p.y*.22,9.)))*smoothstep(.86,.97,n.z);
 return vec4(mix(c,GLOSS,shine*.8),smoothstep(-122.,-85.,p.x));}`,
};

/** A kitten of ink in mid-leap, to the right: ears, a tail, drops behind it. */
export const kitten: Sculpture = {
  name: "kitten",
  width: 140,
  height: 120,
  ax: 76,
  ay: 80,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0.2, 0.5, 0.8].map((t) => ({ t, seed: 1 })),
  form: `${INK}
float map(vec3 p){
 // It hangs in the air at its middle: up is up.
 p.z-=30.;float s=(uT-.5)*2.;p.xz=rot(-.35*s)*p.xz;
 float d=ball(p,vec3(-6.,0.,0.),vec3(25.,15.,15.));
 d=smin(d,ball(p,vec3(20.,2.,5.),vec3(16.,15.,14.)),7.);
 for(int i=0;i<2;i++){float y=i==0?-7.:8.;d=smin(d,rod(p,vec3(16.,y,15.),vec3(13.,y*1.25,27.),5.5,1.),3.);
  d=smin(d,rod(p,vec3(14.,y,-9.),vec3(34.,y,-14.+5.*s),6.,5.),4.);
  d=smin(d,rod(p,vec3(-20.,y,-7.),vec3(-39.,y,-13.-4.*s),6.,4.),5.);}
 vec3 a=vec3(-27.,0.,5.),b=vec3(-44.,0.,15.),c=vec3(-50.,0.,31.);
 d=smin(d,min(rod(p,a,b,6.,5.),rod(p,b,c,5.,4.)),5.);
 for(int i=0;i<4;i++){float f=float(i),w=h31(vec3(f,2.,uT*9.));d=min(d,length(p-vec3(-48.-9.*w-3.*f,6.*w-3.,-10.+18.*fract(w*5.)))-(2.2+2.4*w));}
 gId=1.;return d;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=ink(n,v,p);p.z-=30.;p.xz=rot(-.7*(uT-.5))*p.xz;
 float e=min(length((p.xz-vec2(20.,8.))/vec2(3.2,4.6)),length((p.xz-vec2(29.5,8.))/vec2(2.6,4.4)));
 return vec4(p.y>3.?mix(c,GOLD,smoothstep(1.1,.9,e)):c,1.);}`,
};

/** The curse: a small ghost of ink with cat's ears, that bobs and looks at you. */
export const ghost: Sculpture = {
  name: "ghost",
  width: 76,
  height: 92,
  ax: 38,
  ay: 62,
  ink: LINE,
  inkWidth: 1.5,
  frames: [0, 0.33, 0.66].map((t) => ({ t, seed: 1 })),
  form: `${INK}
float map(vec3 p){
 p.z-=22.;float w=uT*TURN;
 float a=atan(p.y,p.x),hem=-19.+4.*sin(a*5.+w)+2.*sin(a*3.-w);
 float d=ball(p,vec3(0.,0.,6.),vec3(19.,16.,20.));
 d=smin(d,length(vec3(p.x*.95,p.y*1.1,p.z-clamp(p.z,-18.,6.)))-(17.-2.*smoothstep(0.,-18.,p.z)),6.);
 d=smax(d,hem-p.z,4.);
 for(int i=0;i<2;i++){float x=i==0?-1.:1.;d=smin(d,rod(p,vec3(x*10.,0.,20.),vec3(x*15.,0.,33.),6.,1.),3.);
  d=smin(d,rod(p,vec3(x*15.,6.,-2.),vec3(x*20.,12.,3.+3.*sin(w+x)),5.,4.),4.);}
 // A wisp of a tail.
 vec3 t=vec3(9.*sin(w),-2.,-30.);d=smin(d,rod(p,vec3(0.,0.,-14.),t,7.,1.),6.);
 gId=1.;return d*.85;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 vec3 c=mix(ink(n,v,p),LIT,.25);p.z-=22.;
 float e=min(length((p.xz-vec2(-6.5,13.))/vec2(3.6,4.8)),length((p.xz-vec2(6.5,13.))/vec2(3.6,4.8)));
 float mouth=length((p.xz-vec2(0.,5.))/vec2(2.6,3.));
 if(p.y>4.){c=mix(c,MOON,smoothstep(1.1,.9,e));c=mix(c,DEEP,smoothstep(1.12,.9,mouth));}
 return vec4(c,.94);}`,
};
