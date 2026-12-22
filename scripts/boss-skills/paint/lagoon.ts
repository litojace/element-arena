// Tidelotl's other water: a geyser, the whirlpool's spiral, and the low ring
// its tail sweeps round it.
import type { Sculpture } from "./sculptor";
import { INK, WATER } from "./water";

/**
 * A fountain: jets of water that shoot up out of one mouth, arc over and
 * come down round it. The foot is as wide as what hits (85).
 */
export const geyser: Sculpture = {
  name: "geyser",
  width: 270,
  height: 350,
  ax: 140,
  ay: 258,
  ink: INK,
  inkWidth: 1.1,
  frames: [0.1, 0.19, 0.32, 0.48, 0.66, 0.84].map((t) => ({ t, seed: 2 })),
  form: `${WATER}
/** Where jet i's water is, \`s\` of the way along its arc. */
vec3 arc(float i,float s){float w=h31(vec3(i,7.,2.)),b=(i+.55*w)*2.39996+.4;
 float far=i<.5?8.:34.+46.*fract(i*.618+.2),high=i<.5?250.:mix(250.,120.,(far-34.)/46.)*(.8+.3*w);
 return vec3(vec2(cos(b),sin(b))*far*s,high*4.*(s*.62)*(1.-s*.62)+4.);}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x)+3.14159,late=smoothstep(.42,1.,uT);
 vec3 c=vec3(cos(a),sin(a),0.);
 // The mouth: a mound of water they all come out of.
 float d=length(vec3(p.xy,p.z*.55))-(27.+3.*sin(a*6.+uT*9.))*(1.-.75*late);gId=1.;
 // Each jet: from where its tail has got to, to its tip.
 float tip=min(1.45,uT*3.1),tail=max(0.,(uT-.4)*2.3);
 for(int i=0;i<10;i++){float fi=float(i),w=h31(vec3(fi,1.,5.));
  float s1=tip*(.86+.14*w),s0=min(s1-.02,tail*(.8+.5*w));if(s0>1.5)continue;
  float away=1e3;vec3 A=arc(fi,s0);
  for(int k=1;k<=6;k++){float u=float(k)/6.;vec3 B=arc(fi,mix(s0,s1,u)),e=B-A,g=p-A;
   float m=clamp(dot(g,e)/max(dot(e,e),.01),0.,1.),f=mix(s0,s1,u-(1.-m)/6.);
   // Thick at the mouth, thin along the arc, a heavy drop at the tip.
   float run=u-(1.-m)/6.,wide=mix(11.,4.4,smoothstep(0.,.75,f))*(.8+.4*w)*(1.-.45*late)*(1.-.8*smoothstep(.45,1.,run))+1.2*sin(f*26.-uT*30.+fi)*(1.-run);
   away=min(away,length(g-e*m)-wide);A=B;}
  d=smin(d,away*.8,mix(7.,.6,smoothstep(8.,60.,p.z)));}
 // Spray off the tips.
 for(int i=0;i<16;i++){float fi=float(i),w=h31(vec3(fi,3.,9.));
  vec3 q=p-arc(mod(fi,10.),max(0.,tip*(.8+.3*w)-.12*w))-vec3(vec2(cos(fi*2.4),sin(fi*2.4))*(5.+22.*w)*(.3+uT),14.*w);
  if(q.z+p.z<-8.)continue;
  d=min(d,length(q)-(1.6+3.2*w*w)*(1.-.3*uT));}
 // Foam thrown off the foot, out to the edge of what hits.
 float puff=noise(vec3(c.xy*4.5,uT*4.)),torn=noise(vec3(c.xy*9.,2.));
 float s=length(vec2(r-mix(38.,72.,smoothstep(0.,.35,uT)),(p.z-1.)*1.3))-(3.+12.*puff*torn*1.5)*(1.-.7*late);
 s-=6.*bubbles(p)-2.5;
 if(s*.7<d){d=s*.7;gId=2.;}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(foam(n,p),1.);
 float k=clamp(p.z/230.,0.,1.),streak=noise(vec3(p.xy*.22,p.z*.02-uT*6.))-.5;
 vec3 c=water(n,v,.25+k*.8,streak*1.5);
 return vec4(mix(c,FOAM,max(smoothstep(.12,.2,streak)*.6,smoothstep(.62,1.,k)*.5*bubbles(p*1.6))),1.);}`,
};

/**
 * The whirlpool from above, to be turned on the floor: ridges of water that
 * wind in, foam on their backs. No light from one side, since it turns.
 */
export const whirl: Sculpture = {
  name: "whirl",
  width: 300,
  height: 300,
  ax: 150,
  ay: 150,
  ink: INK,
  inkWidth: 0,
  frames: [{ t: 0, seed: 1 }],
  form: `${WATER}
const float R=146.;
float map(vec3 p){gId=1.;return max(p.z-.5,max(length(p.xy)-R,-p.z));}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float r=length(p.xy)/R,a=atan(p.y,p.x);
 vec2 way=p.xy/max(1.,length(p.xy));
 // Many ridges, wound tighter toward the eye; every seam a whole turn.
 float bend=1.1*sin(a*2.+r*9.)+.6*sin(a*3.-r*14.);
 float wind=a*6.+34.*pow(r,.42)+bend,arm=fract(wind/TURN);
 float back=smoothstep(0.,.6,arm)*(1.-smoothstep(.86,1.,arm)),deep=1.-smoothstep(0.,.75,r);
 vec3 c=mix(mix(SEA,ABYSS,.25+.6*deep),ABYSS*.32,deep*deep*deep);
 c=mix(c,SHALLOW,back*.42*(1.-deep*.7));
 // Foam rides each ridge as a thread that tears; a fainter one beside it.
 float tear=noise(vec3(way*3.+way*r*7.,r*6.)),lace=bubbles(vec3(p.xy*1.7,2.));
 float line=smoothstep(.60,.70,arm)*(1.-smoothstep(.80,.88,arm)),faint=smoothstep(.26,.31,arm)*(1.-smoothstep(.34,.4,arm));
 float f=max(line*smoothstep(.28,.42,tear+.3*(lace-.5)),faint*smoothstep(.5,.6,tear)*.75);
 f*=smoothstep(.03,.12,r);
 c=mix(c,FOAM,f);
 float edge=1.-smoothstep(.55,.96,r+.12*sin(a*3.+1.)*sin(a*5.));
 return vec4(c,max(edge*mix(.55,.95,deep),f*edge));}`,
};

/**
 * A ring of water swept round by its tail: low enough to jump, highest where
 * the tail has just been, falling away behind it.
 */
export const swash: Sculpture = {
  name: "swash",
  width: 300,
  height: 330,
  ax: 150,
  ay: 180,
  ink: INK,
  inkWidth: 1,
  frames: [0.1, 0.28, 0.48, 0.7, 0.9].map((t) => ({ t, seed: 4 })),
  form: `${WATER}
/** Where its crest runs: out to the edge of what hits. */
float R(){return mix(70.,117.,1.-pow(1.-min(1.,uT/.5),2.));}
/** Highest where the tail is; it goes once round. */
float tail(float a){float behind=fract((uT*1.5*TURN+.6-a)/TURN);return exp(-behind*2.2)*smoothstep(0.,.1,behind)*1.15;}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x);vec3 c=vec3(cos(a),sin(a),0.);
 float late=smoothstep(.55,1.,uT),tall=(10.+44.*tail(a))*(1.-.75*late)*(.8+.4*noise(vec3(c.xy*3.,uT*3.)));
 float u=r-R(),lean=clamp(p.z/tall,0.,1.);
 // A wall that leans out and curls over at its top.
 float d=abs(u-9.*lean*lean+4.)-mix(11.,3.,lean)-2.*sin(a*19.+uT*8.)*lean;
 d=smax(d*.75,p.z-tall,5.);
 d=smax(d,(noise(vec3(c.xy*7.,p.z*.06+uT*3.))-1.02+.7*late)*18.,5.);gId=1.;
 float w0=noise(vec3(c.xy*6.,uT*4.));
 float s=length(vec2(u-5.,(p.z-1.)*1.2))-(4.+7.*w0)*(1.-.4*late);
 s-=5.*bubbles(p*1.1)-2.;if(s*.7<d){d=s*.7;gId=2.;}
 float lip=length(vec2(u-6.,p.z-tall))-(1.5+3.5*w0*tail(a)*(1.-late));
 if(lip*.7<d){d=lip*.7;gId=2.;}
 return max(d,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return vec4(foam(n,p),1.);
 float a=atan(p.y,p.x),streak=noise(vec3(cos(a)*11.,sin(a)*11.,p.z*.05-uT*4.))-.5;
 return vec4(mix(water(n,v,p.z/50.,streak*1.4),FOAM,smoothstep(.14,.22,streak)*.6),.95);}`,
};

/** Foam lying flat on the water; it is turned every way, so no light on a side. */
const FLAT = `${WATER}
float map(vec3 p){gId=1.;return p.z-.5;}`;

/**
 * A wisp of foam drawn out by moving water: thick in its middle, fine at both
 * ends, torn along its inner side. It bows toward the top of its box.
 */
export const wisp: Sculpture = {
  name: "wisp",
  width: 132,
  height: 34,
  ax: 66,
  ay: 17,
  ink: INK,
  inkWidth: 0,
  frames: [3, 8, 12].map((seed) => ({ t: 0, seed })),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 float u=p.x/60.,taper=pow(max(0.,1.-u*u),1.3),h=h11(2.);
 float y=p.y+5.*(1.-u*u)-2.2*(noise(vec3(p.x*.055,h*40.,1.))-.5);
 // The thread itself, and hairs that trail off its inner side.
 float wide=(4.4+6.*noise(vec3(p.x*.05+h*9.,3.,2.)))*taper;
 float body=1.-smoothstep(wide*.55,wide+.9,abs(y));
 float comb=noise(vec3(p.x*.09+y*.12,y*.55,h*30.)),trail=smoothstep(.5,.72,comb)*(1.-smoothstep(2.,3.+10.*taper,y))*step(0.,y)*taper;
 float lace=.62+.38*bubbles(vec3(p.xy*3.2,h*20.));
 float a=max(body*mix(.75,1.,lace),trail*.75)*smoothstep(0.,.12,taper);
 return vec4(mix(SHALLOW,FOAM,max(body,.55)),clamp(a,0.,1.));}`,
};

/**
 * One length of the edge of water running in over a floor: a thick lacy lip
 * in front (down), a thin sheet of water behind it with torn foam on it. Its
 * two ends meet, so lengths of it stand in a row.
 */
export const SHORE_LONG = 320;
export const shore: Sculpture = {
  name: "shore",
  width: SHORE_LONG,
  height: 68,
  ax: SHORE_LONG / 2,
  ay: 50,
  ink: INK,
  inkWidth: 0,
  frames: [0.1, 0.5, 0.9].map((t) => ({ t, seed: 6 })),
  form: `${FLAT}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Round a drum, so its right end carries on into its left.
 float turn=p.x/320.*TURN;vec3 c=vec3(cos(turn),sin(turn),0.);
 float bow=5.*sin(turn*2.+1.)+3.*sin(turn*3.+uT*2.)+6.*(noise(vec3(c.xy*3.6,uT*1.5))-.5);
 float y=bow-p.y; // how far behind the lip
 vec3 q=vec3(c.xy*51.,0.)+vec3(0.,0.,p.y);
 float cell=bubbles(q*1.15),fine=bubbles(q*2.3+9.);
 float lip=smoothstep(-1.5,1.,y)*(1.-smoothstep(5.,13.+7.*noise(vec3(c.xy*5.,3.)),y));
 // Behind it, foam torn into a net that opens as it ages.
 float net=1.-smoothstep(.10,.26+.1*(1.-uT),min(cell,fine+.15)),back=smoothstep(0.,6.,y)*(1.-smoothstep(14.,42.,y));
 float foamy=max(lip*mix(.7,1.,smoothstep(.15,.5,cell)),net*back*.85);
 float sheet=smoothstep(-1.,2.,y)*(1.-smoothstep(8.,44.,y));
 // The floor darkens where the lip's own shadow falls ahead of it.
 float shade=smoothstep(-7.,-1.,y)*(1.-step(0.,y));
 vec3 col=mix(mix(SEA,SHALLOW,.45),FOAM,foamy);
 if(y<0.&&lip<.02)return vec4(ABYSS*.5,shade*.4);
 return vec4(col,max(foamy*.98,sheet*.55));}`,
};
