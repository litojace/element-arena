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
const STRETCH = { along: 480, down: 400 },
  BANK = 104;
/**
 * The bank of the Dream Tide: one long heap of cloud, great heads at its back
 * and small ones at its foot, no two the same size. Every stretch goes on into
 * the next, along the court or down it.
 */
const bank = (way: "along" | "down"): Sculpture => ({
  name: `bank-${way}`,
  width: way === "along" ? STRETCH.along : BANK + 12,
  height: way === "along" ? BANK + 32 : STRETCH.down,
  ax: way === "along" ? 0 : BANK / 2 + 6,
  ay: way === "along" ? BANK / 2 + 28 : 0,
  ink: LINE,
  inkWidth: 1.7,
  endless: true,
  frames: [{ t: 0, seed: way === "along" ? 1 : 2 }],
  form: `${DREAM}
const float LONG=${STRETCH[way]}.,GREAT=${way === "along" ? "7." : "6."},SMALL=${way === "along" ? "11." : "14."};
const int HEADS=${way === "along" ? 18 : 20};
vec3 at(int i,out float r){float f=float(i),w=h31(vec3(f,uSeed,8.)),v=h31(vec3(f,uSeed,3.));
 bool great=f<GREAT;
 // Big beside small: every other one is great or slight by turns.
 float turn=mod(f,2.);
 r=great?mix(31.,39.,turn)+6.*w:17.+11.*w;
 float off=great?${way === "along" ? "-8.+6.*(v-.5)" : "10.*(v-.5)"}:${way === "along" ? "1." : "mix(-1.,1.,turn)"}*(${BANK / 2}.-r-1.-5.*v),
  on=great?(f+.5+.4*(v-.5))/GREAT*LONG:(f-GREAT+.5+.5*(v-.5))/SMALL*LONG;
 float up=great?14.:r*.45;
 return ${way === "along" ? "vec3(on,off,up)" : "vec3(off,on,up)"};}
vec3 again(float k){return ${way === "along" ? "vec3(k*LONG,0.,0.)" : "vec3(0.,k*LONG,0.)"};}
float map(vec3 p){float r,d=length(vec2(${way === "along" ? "p.y-2." : "p.x"},(p.z-4.)*1.2))-24.;gId=1.;
 for(int i=0;i<HEADS;i++){vec3 c=at(i,r);
  for(int k=-1;k<=1;k++)d=smin(d,length(even(p-c-again(float(k))))-r,6.);}
 return max(d*.8,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float r,mark=0.;
 for(int i=1;i<int(GREAT);i+=2){vec3 c=at(i,r);
  for(int k=-1;k<=1;k++){vec3 o=c+again(float(k));if(length(even(p-o))<r+1.5)mark=max(mark,curl(p,o,r*.72));}}
 vec3 c=cotton(n,vec3(1.));
 // Heavy below, where it lies on the deck.
 c=mix(mix(c,LOW,.5),c,smoothstep(0.,26.,p.z));
 return vec4(mix(c,MID,mark*.8),1.);}`,
});
export const banks = [bank("along"), bank("down")];
