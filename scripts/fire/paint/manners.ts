// How each owner's fire burns: lava and coals are torn from two nets of cells
// that climb through them, so they split and curl; candle and ghost are pointed
// tongues that lean and breathe. All of them loop unseen.
import {
  BED,
  BREATH,
  COLUMN,
  SHAPES,
  TAIL,
  type Burns,
  type FireShape,
} from "../../../apps/client/src/fire/shapes";
import {
  alone,
  blown,
  floor,
  footing,
  streaming,
  stretch,
  together,
  torn,
} from "./forms";
import type { Sculpture } from "../../boss-skills/paint/sculptor";

/** Torn from cells that climb through it: lava and coals. */
interface Torn {
  /** How far it sways as it rises, and how far its fine edge wavers (px). */
  sway: number;
  waver: number;
  /** Cells a px: the fewer, the thicker its licks. */
  cells: number;
  /** How soft one tone runs into the next, 0 to 1. */
  soft: number;
}
/** A fire `W` across half and about `H` high, with `peaks` crests. */
const heap = ({ sway, waver, soft }: Omit<Torn, "cells">) => /* glsl */ `
float heap(vec2 s,float W,float H,float FX,float peaks){
 s.y+=4.*(1.-s.x*s.x/(W*W))-2.;gUp=s.y;
 float tame=min(1.,H/70.),h=s.y/H,hh=max(h,0.);if(s.y<-10.)return -1.;
 float wx=(loops(vec2(s.x*.018+3.,hh*1.6-uT*3.),vec2(16.,3.))-.5)*${sway}.*hh*tame+(loops(vec2(s.x*.05+9.,hh*4.-uT*6.),vec2(32.,6.))-.5)*${waver}.*hh*tame,
  x=s.x+wx,
  n=loops(vec2(x*FX+20.,hh*2.1-uT*3.),vec2(64.,3.))*.66+loops(vec2(x*FX*2.1+40.,hh*4.6-uT*7.),vec2(128.,7.))*.34,
  crest=.62+.38*cos(x*peaks*3.1416/W+1.2*sin(TAU*uT)+1.),
  side=1.-pow(abs(s.x)/(W*max(.12,1.-.4*hh)),2.2),
  e=min(side*1.25,.95)-hh*(1.62-.62*crest)-.5*max(0.,hh-1.),
  f=e+(n-.5)*(.35+1.75*hh);
 if(f<=0.)return -1.;
 float v=.2+f*.92-hh*.2;
 return mix(v,tones(v,5.,${soft.toFixed(2)}),.7);}
`;
/** Pointed tongues that lean and breathe, one body at the foot: candle and ghost. */
interface Tongues {
  /** How far a tip swings (px), and in how many bends. */
  swing: number;
  bends: number;
  /** How thick a tongue is, of its share of the width. */
  thick: number;
  soft: number;
  /** How hot its heart is, low in it, and how much cooler its tips are. */
  heart: number;
  cools: number;
  /** Whether tips come loose and burn out. */
  lets: boolean;
}
/** `peaks` of them over 2 `W`, the tallest `H` high. */
const tongues = ({
  swing,
  bends,
  thick,
  soft,
  heart,
  cools,
  lets,
}: Tongues) => /* glsl */ `
float heap(vec2 s,float W,float H,float FX,float peaks){
 s.y+=4.*(1.-s.x*s.x/(W*W))-2.;gUp=s.y;if(s.y<-10.)return -1.;
 float y=max(s.y,0.),k=min(1.,H/70.),
  f=min(1.,(1.-s.x*s.x/(W*W))*1.1)-y/(H*.3);
 for(int i=0;i<7;i++){float n=float(i);if(n>=peaks)break;
  float u=peaks<2.?0.:(n+.5)/peaks*2.-1.,mid=1.-u*u,
   beat=sin(TAU*(uT+h11(n*5.+uSeed)))*.6+.4*sin(TAU*(2.*uT+h11(n*9.+uSeed))),
   tall=H*(.36+.2*mid+.44*h11(n*3.+uSeed+.5))*(1.+.13*beat),h=y/tall,
   lean=${swing}.*k*h*h*sin(TAU*(uT-h*${bends.toFixed(2)}+h11(n*7.+uSeed)))+u*W*.12*h,
   wide=W/peaks*${thick.toFixed(2)}*(peaks<2.?.8:1.)*(.62+.76*h11(n+uSeed)),
   body=h>=1.?-1.:1.-abs(s.x-(u+(h11(n*17.+uSeed)-.5)*.9/peaks)*W*.74-lean)/(wide*pow(1.-h,1.1)*(1.+1.5*h)+.01);
  ${
    lets
      ? `float o=fract(uT+h11(n*13.+uSeed)),cut=mix(.5,1.02,o);
  body-=1.5*smoothstep(0.,.2,o)*exp(-pow((h-cut)/.06,2.));`
      : ""
  }
  body=max(body,-1.)*max(.3,1.-.35*h);
  float m=clamp(.5+.5*(f-body)/.3,0.,1.);f=mix(body,f,m)+.3*m*(1.-m);}
 if(f<=0.)return -1.;
 float v=.22+min(f,1.)*${heart.toFixed(2)}-${cools.toFixed(2)}*y/H;
 return mix(v,tones(v,5.,${soft.toFixed(2)}),.7);}
`;
interface Manner {
  /** How it burns, and cells a px where it is torn. */
  form: string;
  cells: number;
  /** GLSL laid over a clump: `v` its heat at `s`. */
  over?: string;
}
const MANNERS: Record<Burns, Manner> = {
  // Cindrake: thick and heavy, as lava that has caught fire.
  molten: {
    form: heap({ sway: 52, waver: 14, soft: 0.5 }),
    cells: 0.066,
  },
  // Pyranda: short and crackling, sparks jumping off it.
  coals: {
    form: heap({ sway: 34, waver: 26, soft: 0.4 }),
    cells: 0.115,
    over: `for(int i=0;i<4;i++){float f=float(i),u=fract(uT*(i<2?1.:2.)+h11(f*3.+uSeed));
 vec2 q=s-vec2((h11(f+uSeed)-.5)*52.+7.*sin(TAU*u+f),26.+58.*u);
 if(abs(q.x)+abs(q.y)*.7<3.*sin(3.1416*pow(u,.6))){v=.82;gUp=40.;}}`,
  },
  // Duskveil: slow, thin and cold, drawn out into threads.
  ghost: {
    form: tongues({
      swing: 17,
      bends: 0.75,
      thick: 0.92,
      soft: 0.8,
      heart: 0.8,
      cools: 0.1,
      lets: true,
    }),
    cells: 0,
  },
  // Lumiwick: soft and round, as a candle burns.
  candle: {
    form: tongues({
      swing: 15,
      bends: 0.55,
      thick: 1.3,
      soft: 1,
      heart: 1.05,
      cools: 0.3,
      lets: false,
    }),
    cells: 0,
  },
};
/** Clear px round a shape for what it lets go of. */
const box = ([half, tall]: FireShape) => ({
  width: 2 * half + 44,
  height: Math.round(tall * 1.62) + 22,
});
const heat = (m: Manner, [half, tall, peaks]: FireShape, over = "") =>
  `${m.form}
float heat(vec2 s){float v=heap(s,${half}.,${tall}.,${(m.cells * Math.max(1, 58 / tall)).toFixed(3)},${peaks.toFixed(2)});${over}return v;}`;

const flames = (burns: Burns): Sculpture[] => {
  const m = MANNERS[burns],
    { run, clumps, lick, edged } = SHAPES[burns];
  return [
    ...together({
      name: "run",
      ...box(run),
      seed: run[3],
      heat: heat(m, run),
      melt: 7,
      edged: false,
    }),
    ...clumps.flatMap((shape, i) =>
      together({
        name: `clump-${"ab"[i]}`,
        ...box(shape),
        seed: shape[3],
        heat: heat(m, shape, m.over),
        melt: 15,
        edged,
      }),
    ),
    alone(
      { name: "lick", ...box(lick), seed: lick[3], heat: heat(m, lick) },
      edged ? 1 : 0,
    ),
  ];
};

const LAP = COLUMN.lap;
const CLIMBS = /* glsl */ `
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
const HEAP = MANNERS.molten.form;
const column: Sculpture[] = [
  stretch({
    name: "column",
    width: 156,
    height: LAP,
    seed: 3,
    heat: `${HEAP}${CLIMBS}float heat(vec2 s){return column(s,${COLUMN.half}.);}`,
  }),
  footing({
    name: "footing",
    width: 196,
    height: LAP,
    seed: 3,
    heat: `${HEAP}${CLIMBS}float heat(vec2 s){
 float low=heap(s,68.,66.,.07,2.4),up=gUp,c=column(s,${COLUMN.half}.+16.*exp(-max(s.y,0.)/26.));gUp=up;
 if(s.y+5.*(1.-s.x*s.x/3400.)<0.)c=-1.;
 return max(low,c);}`,
  }),
  // Where it is hottest it hangs the longest, so its core runs out in the tips.
  torn({
    name: "torn",
    width: 156,
    height: LAP,
    seed: 3,
    heat: `${HEAP}${CLIMBS}float heat(vec2 s){
 float c=column(s,${COLUMN.half}.);if(c<=0.)return -1.;
 float hang=(loops(vec2(s.x*.07+70.,s.y*.012+uT*2.),vec2(64.,2.))-.5)*95.,
  gone=1.-smoothstep(0.,118.,s.y+hang*(1.-smoothstep(60.,150.,s.y))),
  v=c*(1.-.25*gone)-1.15*gone*gone-.5*(1.-smoothstep(0.,16.,s.y));
 return v>0.?v:-1.;}`,
  }),
];
interface Tail {
  tear: number;
  soft: number;
  /** How thick its tongues are, and how long the outer two are to the middle. */
  thick: number;
  sides: readonly [number, number];
  sway: number;
  /** Where in the sway it begins. */
  from: number;
}
/** Three tongues off one round head, torn along their edges by `tear`. */
const tail = ({ tear, soft, thick, sides, sway, from }: Tail) =>
  streaming({
    name: "tail",
    width: 84,
    height: 118,
    under: TAIL.head + 5,
    seed: 4,
    heat: /* glsl */ `
float heat(vec2 s){
 const float W=${TAIL.head}.,H=${TAIL.long}.;
 float y=max(s.y,0.),f=1.-length(s)/W;gUp=40.;
 for(int i=0;i<3;i++){float n=float(i),u=n-1.,
   beat=sin(TAU*(uT+n*.37+${from.toFixed(2)})),tall=H*(i==1?1.:i==0?${sides[0].toFixed(2)}:${sides[1].toFixed(2)})*(1.+.12*beat),h=y/tall,
   lean=u*W*.95*pow(h,.8)+${sway.toFixed(1)}*(1.+.75*h)*h*sin(TAU*(uT-h*.7+n*.41+${from.toFixed(2)})),
   wide=W*(i==1?.8:.6)*${thick.toFixed(2)}*pow(max(1.-h,0.),.85),
   body=h>=1.?-1.:(1.-abs(s.x-lean)/(wide+.01))*(1.-.35*h)-max(-s.y,0.)/W*1.6;
  float m=clamp(.5+.5*(f-body)/.28,0.,1.);f=mix(body,f,m)+.28*m*(1.-m);}
 float n=loops(vec2(s.x*.11+20.,s.y*.05-uT*3.),vec2(64.,3.))*.65+loops(vec2(s.x*.24+50.,s.y*.11-uT*6.),vec2(64.,6.))*.35;
 f+=(n-.5)*${tear.toFixed(2)}*smoothstep(0.,40.,s.y+8.)-1.4*smoothstep(H*.86,H*1.16,s.y);
 if(f<=0.)return -1.;
 float v=.24+min(f,1.)*.95-.2*y/H;
 return mix(v,tones(v,5.,${soft.toFixed(2)}),.7);}`,
  });
/** One breath, from its mouth to where it tears: hot and whole near the one,
 * streaming licks and holes toward the other. */
const breath = blown({
  name: "breath",
  width: 292,
  height: 232,
  under: 10,
  seed: 7,
  heat: /* glsl */ `
float heat(vec2 s){
 float r=length(s),h=r/${BREATH.reach}.,a=atan(s.x,s.y);
 gUp=r-12.;if(h>1.1)return -1.;
 a+=(loops(vec2(h*2.2-uT*2.+4.,a*1.6+9.),vec2(2.,32.))-.5)*.34*h;
 float side=a/${BREATH.spread},x=side*3.4+(loops(vec2(side*2.+20.,h*4.-uT*4.),vec2(64.,4.))-.5)*1.5*h,
  n=loops(vec2(x*1.2+20.,h*3.-uT*3.),vec2(64.,3.))*.64+loops(vec2(x*2.6+50.,h*6.5-uT*7.),vec2(128.,7.))*.36,
  // Its tongues: some reach all the way, some only half of it.
  far=loops(vec2(side*4.4+30.+1.9*h,h*1.5-uT*2.),vec2(64.,2.)),goes=.56+.5*pow(clamp((far-.12)/.8,0.,1.),1.15),
  whole=min(min(1.,(1.-pow(abs(side),2.2))*(1.6+h)),1.05-pow(h/goes,2.)),
  f=whole+(n-.47)*(.35+1.5*h)-2.6*max(0.,h-.9)-2.*max(0.,abs(side)-.96);
 if(f<=0.)return -1.;
 float v=.2+min(f,1.1)*.74-.16*h;
 return mix(v,tones(v,5.,.5),.7);}`,
});
/** Coals on the floor, as round as what they burn, the glow running in the
 * seams between them. */
const bed = floor({
  name: "bed",
  width: 216,
  height: 216,
  seed: 5,
  heat: /* glsl */ `
float heat(vec2 s){
 vec2 p=s;float r=length(p)/${BED}.,a=atan(p.y,p.x);
 vec2 q=p*.05+20.;q+=(vec2(loops(q*.7+vec2(0.,uT*4.),vec2(64.,4.)),loops(q*.7+vec2(9.,-uT*4.),vec2(64.,4.)))-.5)*1.7;
 float n=loops(q,vec2(64.))*.6+loops(q*2.3+7.,vec2(64.))*.4,f=min((1.-r)*4.,.5)+(n-.5)*1.9-.12;
 if(f<=0.||r>.99)return -1.;
 float seam=1.-smoothstep(0.,.075,abs(n-.52)),v=.1+min(f,.8)*.32+seam*.42*smoothstep(.0,.3,f);
 return mix(v,tones(v,6.,.5),.6);}`,
});

/** What each sheet holds, by its name. */
export const SHEETS: Record<Burns, Sculpture[]> = {
  molten: [
    ...flames("molten"),
    tail({
      tear: 0.9,
      soft: 0.5,
      thick: 1.25,
      sides: [0.74, 0.5],
      sway: 6,
      from: 0.3,
    }),
    ...column,
    breath,
  ],
  coals: [
    ...flames("coals"),
    tail({
      tear: 2.3,
      soft: 0.4,
      thick: 0.95,
      sides: [0.46, 0.66],
      sway: 3,
      from: 0.75,
    }),
    bed,
  ],
  ghost: [
    ...flames("ghost"),
    tail({
      tear: 0.3,
      soft: 0.8,
      thick: 0.82,
      sides: [0.6, 0.72],
      sway: 8,
      from: 0,
    }),
  ],
  candle: flames("candle"),
};
