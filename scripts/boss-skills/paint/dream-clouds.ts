// Snoozaku's clouds: the puffs its dream-trunk and its rings are made of,
// the burst where something lands, and the thunderheads of its snore. All pale;
// the fight tints a storm's.
import { DREAM, LINE } from "./dream";
import type { Sculpture } from "./sculptor";

/** One round puff with a curl on it, the same from every side. */
export const puff: Sculpture = {
  name: "puff",
  width: 100,
  height: 104,
  ax: 50,
  ay: 76,
  ink: LINE,
  inkWidth: 1.5,
  frames: [1, 2, 3].map((seed) => ({ t: 0, seed })),
  form: `${DREAM}
const vec3 C=vec3(0.,0.,27.);
float map(vec3 p){
 vec3 q=even(p-C)+C;float d=length(q-C)-25.;gId=1.;
 for(int i=0;i<9;i++){float f=float(i),w=h31(vec3(f,uSeed,2.)),a=f/9.*TURN+uSeed;
  vec3 c=C+vec3(cos(a)*24.,sin(a)*15.,sin(a*2.+uSeed)*7.-5.);d=smin(d,length(q-c)-(10.+6.*w),3.5);}
 return max(d*.8,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(mix(cotton(n,p),MID,curl(p,C+vec3(2.,0.,1.),19.)*.85),1.);}`,
};

/** Cloud knocked flat, flung out and thinned: 100 px each way at its widest. */
export const poof: Sculpture = {
  name: "poof",
  width: 236,
  height: 210,
  ax: 118,
  ay: 116,
  ink: LINE,
  inkWidth: 1.4,
  frames: [0.06, 0.22, 0.42, 0.64, 0.86].map((t) => ({ t, seed: 1 })),
  form: `${DREAM}
float map(vec3 p){
 float out_=1.-pow(1.-uT,2.2),late=smoothstep(.5,1.,uT),d=1e3;gId=1.;
 // Thirteen puffs run out from the middle, each with a smaller one behind it.
 for(int i=0;i<13;i++){float f=float(i),w=h31(vec3(f,uSeed,5.)),a=(f+.5*w)/13.*TURN;vec2 way=vec2(cos(a),sin(a));
  float far=mix(14.,80.,out_)*(.88+.14*w),big=mix(17.,13.+8.*w,out_)*(1.-.62*late);
  d=smin(d,length(even(p-vec3(way*far,big*.5+16.*w*sin(uT*3.1))))-big,3.5);
  d=smin(d,length(even(p-vec3(way*far*.72,big*.3)))-big*.72*(1.-.6*late),3.5);}
 d=smin(d,ball(p,vec3(0.),vec3(46.,46.,20.)*(1.-smoothstep(.1,.55,uT))+.1),6.);
 return max(d*.75,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(cotton(n,p),mix(1.,.8,uT));}`,
};

/** A thunderhead: heaped up, flat below. Three of them, none alike. */
export const head: Sculpture = {
  name: "head",
  width: 236,
  height: 200,
  ax: 118,
  ay: 150,
  ink: LINE,
  inkWidth: 1.7,
  frames: [1, 2, 3].map((seed) => ({ t: 0, seed })),
  form: `${DREAM}
vec3 at(int i,out float r){float f=float(i),w=h31(vec3(f,uSeed,8.)),row=i<6?0.:i<10?1.:2.;
 float n=row<.5?6.:row<1.5?4.:2.,k=(f-(row<.5?0.:row<1.5?6.:10.)+.5)/n*2.-1.;
 r=(row<.5?22.:row<1.5?22.:21.)+15.*w-5.*abs(k)*(1.-row*.5);
 return vec3(k*(78.-23.*row)+(6.+16.*row)*(w-.5)+row*12.*(uSeed-2.),(row<.5?6.*(1.-k*k):-2.*row)+8.*(h11(f)-.5),13.+row*27.+8.*(1.-k*k));}
float map(vec3 p){float d=1e3,r;gId=1.;
 for(int i=0;i<12;i++){vec3 c=at(i,r);d=smin(d,length(even(p-c))-r,4.);}
 return max(d*.8,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float r,mark=0.;
 for(int i=0;i<12;i+=3){vec3 c=at(i,r);if(length(even(p-c))<r+1.5)mark=max(mark,curl(p,c,r*.8));}
 vec3 c=cotton(n,p);
 // Heavy below.
 c=mix(mix(c,LOW,.55),c,smoothstep(2.,46.,p.z));
 return vec4(mix(c,MID,mark*.8),1.);}`,
};

/** How long a stretch of the bank is before it repeats, and how wide (px). */
const STRETCH = 240,
  BANK = 104;
/**
 * The bank of the Dream Tide: one long cloud, its heads run into each other.
 * Every stretch goes on into the next, along the court or down it.
 */
const bank = (way: "along" | "down"): Sculpture => ({
  name: `bank-${way}`,
  width: way === "along" ? STRETCH : BANK + 12,
  height: way === "along" ? BANK + 32 : STRETCH,
  ax: way === "along" ? 0 : BANK / 2 + 6,
  ay: way === "along" ? BANK / 2 + 28 : 0,
  ink: LINE,
  inkWidth: 1.7,
  endless: true,
  frames: [{ t: 0, seed: way === "along" ? 1 : 2 }],
  form: `${DREAM}
const float LONG=${STRETCH}.;
/** Five great heads down its middle, and ten small ones along its two sides. */
const int HEADS=15;
vec3 at(int i,out float r){float f=float(i),w=h31(vec3(f,uSeed,8.)),v=h31(vec3(f,uSeed,3.));
 bool great=i<5;float side=mod(f,2.)*2.-1.;
 r=great?26.+8.*w:17.+11.*w;
 float off=great?(v-.5)*22.:side*(${BANK / 2}.-r-1.-5.*v),
  on=great?(f+.5+.5*(v-.5))/5.*LONG:(f-5.+.5+.5*(w-.5))/10.*LONG;
 return ${way === "along" ? "vec3(on,off,great?18.:r*.55)" : "vec3(off,on,great?18.:r*.55)"};}
vec3 again(float k){return ${way === "along" ? "vec3(k*LONG,0.,0.)" : "vec3(0.,k*LONG,0.)"};}
float map(vec3 p){float r,d=length(vec2(${way === "along" ? "p.y" : "p.x"},p.z-6.))-20.;gId=1.;
 for(int i=0;i<HEADS;i++){vec3 c=at(i,r);
  for(int k=-1;k<=1;k++)d=smin(d,length(even(p-c-again(float(k))))-r,7.);}
 return max(d*.8,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float r,mark=0.;
 for(int i=0;i<HEADS;i+=2){vec3 c=at(i,r);
  for(int k=-1;k<=1;k++){vec3 o=c+again(float(k));if(length(even(p-o))<r+1.5)mark=max(mark,curl(p,o,r*.72));}}
 return vec4(mix(cotton(n,vec3(1.)),MID,mark*.8),1.);}`,
});
export const banks = [bank("along"), bank("down")];
