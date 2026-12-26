// Direction A, "Living fire": torn from two nets of cells that climb through
// it, so it splits, curls and lets go of itself as a real fire does.
import { alone, floor, footing, stretch, together } from "./forms";

/** A fire `wide` across half and about `tall` high; `cells` a px, `crests` peaks. */
const HEAP = /* glsl */ `
float heap(vec2 s,float W,float H,float FX,float peaks){
 s.y+=8.*(1.-s.x*s.x/(W*W))-3.;gUp=s.y;
 float h=s.y/H,hh=max(h,0.);if(s.y<-10.)return -1.;
 float wx=(loops(vec2(s.x*.018+3.,hh*1.6-uT*3.),vec2(16.,3.))-.5)*52.*hh+(loops(vec2(s.x*.05+9.,hh*4.-uT*6.),vec2(32.,6.))-.5)*18.*hh,
  x=s.x+wx,
  n=loops(vec2(x*FX+20.,hh*2.1-uT*3.),vec2(64.,3.))*.66+loops(vec2(x*FX*2.1+40.,hh*4.6-uT*7.),vec2(128.,7.))*.34,
  crest=.62+.38*cos(x*peaks*3.1416/W+1.2*sin(TAU*uT)+1.),
  side=1.-pow(abs(s.x)/(W*(1.-.30*hh)),2.2),
  e=min(side*1.25,.95)-hh*(1.62-.62*crest)-.5*max(0.,hh-1.),
  f=e+(n-.5)*(.35+1.75*hh);
 if(f<=0.)return -1.;
 float v=.2+f*.92-hh*.2;
 return mix(v,tones(v,5.,.5),.7);}
`;
const heap = (W: number, H: number, cells: number, peaks: number) => `${HEAP}
float heat(vec2 s){return heap(s,${W}.,${H}.,${cells},${peaks.toFixed(2)});}`;

/** The column repeats after this many px. */
const LAP = 200;
const COLUMN = /* glsl */ `
/** A core that never stands still, and heaps of fire that climb it one over another. */
float column(vec2 s,float W){
 float k=s.y/${LAP}.,sway=6.*sin(TAU*(k-uT)),up=gUp,
  x=s.x-sway+(loops(vec2(s.x*.03+3.,k*4.-uT*4.),vec2(16.,4.))-.5)*20.,
  n=loops(vec2(x*.085+20.,k*4.-uT*8.),vec2(64.,4.))*.62+loops(vec2(x*.16+50.,k*9.-uT*18.),vec2(64.,9.))*.38,
  v=(1.-abs(x)/W)*.82+(n-.5)*1.25+.12;
 for(int i=0;i<5;i++){float f=float(i),at=fract(f/5.+uT)*${LAP}.;
  for(int l=-1;l<=1;l++){vec2 q=s-vec2(sway+(mod(f,2.)*2.-1.)*W*.2,at+float(l)*${LAP}.);
   if(q.y<-10.||q.y>150.)continue;
   v=max(v,heap(q,W*1.05,92.,.075,1.3+.4*mod(f,3.))*.8-1.5*(1.-smoothstep(-6.,52.,q.y)));}}
 gUp=up;
 if(v<=0.)return -1.;
 return mix(v,tones(v,5.,.5),.5);}
`;
export const living = [
  ...together({ name: "tuft-a", width: 116, height: 132, seed: 1, heat: heap(44, 72, 0.075, 1.6) }),
  ...together({ name: "tuft-b", width: 116, height: 132, seed: 8, heat: heap(44, 72, 0.075, 2.2) }),
  alone({ name: "tongue", width: 76, height: 164, seed: 4, heat: heap(21, 80, 0.085, 0.8) }),
  stretch({ name: "column", width: 156, height: LAP, seed: 3, heat: `${HEAP}${COLUMN}float heat(vec2 s){return column(s,40.);}` }),
  footing({
    name: "footing", width: 196, height: LAP, seed: 3,
    heat: `${HEAP}${COLUMN}float heat(vec2 s){
 float low=heap(s,68.,66.,.07,2.4),up=gUp,c=column(s,40.+16.*exp(-max(s.y,0.)/26.));gUp=up;
 if(s.y+5.*(1.-s.x*s.x/3400.)<0.)c=-1.;
 return max(low,c);}`,
  }),
  floor({ name: "bed", width: 216, height: 180, seed: 5, heat: `
float heat(vec2 s){
 vec2 p=s*vec2(1.,1.22);float r=length(p)/106.,a=atan(p.y,p.x);
 vec2 q=p*.05+20.;q+=(vec2(loops(q*.7+vec2(0.,uT*4.),vec2(64.,4.)),loops(q*.7+vec2(9.,-uT*4.),vec2(64.,4.)))-.5)*1.7;
 float n=loops(q,vec2(64.))*.6+loops(q*2.3+7.,vec2(64.))*.4,f=min((1.-r)*4.,.5)+(n-.5)*1.9-.12;
 if(f<=0.||r>.99)return -1.;
 // Deep red coals, and the glow that runs in the seams between them.
 float seam=1.-smoothstep(0.,.075,abs(n-.52)),v=.1+min(f,.8)*.32+seam*.42*smoothstep(.0,.3,f);
 return mix(v,tones(v,6.,.5),.6);}` }),
];
