// Snoozaku's clouds: the puffs its dream-trunk and its rings are made of,
// the burst where something lands, the thunderheads of its snore, and the
// bank that rolls in from the edges. All pale; the fight tints a storm's.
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

/** How long one stretch of the bank is (px). */
export const BANK_LONG = 320;
/**
 * A bank of cloud along an edge, its front billowing toward the court: two
 * stretches for each side it will be turned to (top, bottom, left, right), so
 * the light still comes from the upper left.
 */
export const bank: Sculpture = {
  name: "bank",
  width: BANK_LONG,
  height: 128,
  ax: BANK_LONG / 2,
  ay: 74,
  ink: LINE,
  inkWidth: 1.5,
  endless: true,
  frames: [0, 0.5, 0.75, 0.25].flatMap((t) =>
    [1, 2].map((seed) => ({ t, seed })),
  ),
  form: `${DREAM}
float map(vec3 p){
 float d=ball(vec3(0.,p.y+34.,p.z),vec3(0.),vec3(30.,46.,20.)),L=${BANK_LONG}.;gId=1.;
 // Big ones and small ones along its front, a higher row behind.
 for(int i=0;i<17;i++){float f=float(i),front=f<10.?1.:0.,n=front>.5?10.:7.,k=front>.5?f:f-10.,w=h31(vec3(f,k<.5?0.:uSeed,4.));
  float x=p.x-((k+.6*(k<.5?0.:w-.5))/n-.5)*L;x-=L*floor(x/L+.5);
  float r=front>.5?12.+17.*w:24.+12.*w;
  d=smin(d,length(even(vec3(x,p.y-(front>.5?14.-6.*w:-22.),p.z-(front>.5?r*.45:20.))))-r,3.5);}
 return max(d*.8,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Its back runs out into what follows it.
 n.xy=rot(-uT*TURN)*n.xy;
 return vec4(cotton(n,p),smoothstep(-58.,-34.,p.y));}`,
};
