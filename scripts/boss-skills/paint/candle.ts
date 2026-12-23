// Lumiwick's candle: its flame, the candle itself burning down, wax in a
// pool, in a lane and thrown up in a crown, and a seal pressed into it.
import { LANTERN, LINE } from "./lantern";
import type { Sculpture } from "./sculptor";

const FLICKER = 6;
/** A flame on its own wick, as it wavers (six). */
export const flame: Sculpture = {
  name: "flame",
  width: 44,
  height: 76,
  ax: 22,
  ay: 70,
  ink: LINE,
  inkWidth: 0.9,
  frames: Array.from({ length: FLICKER }, (_, i) => ({
    t: i / FLICKER,
    seed: 1,
  })),
  form: `${LANTERN}
float midOf(float t){return (sin(t*4.4-uT*TURN)*4.6+sin(t*8.-uT*TURN*2.)*1.2)*t;}
float map(vec3 p){vec3 q=facing(p,0.);float h=-q.y/.9,t=(h-7.)/(50.+4.*sin(uT*TURN));
 gId=1.;float c=clamp(t,0.,1.),w=12.*pow(max(0.,sin(3.1416*pow(c,.52))),.85)*(1.-.25*c);
 float d=max(length(vec2(q.x-midOf(c),q.z))-w,max(-t,t-1.)*46.)*.5;
 float k=rod(q,vec3(0.,1.,6.),vec3(1.2,-9.,8.),1.7,1.5);
 if(k<d){d=k;gId=2.;}return d;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 q=facing(p,0.);float h=-q.y/.9;
 if(id>1.5)return vec4(mix(SOOT,FLAME0,smoothstep(5.,9.,h)*.7),1.);
 float t=clamp((h-7.)/50.,0.,1.),w=12.*pow(max(.001,sin(3.1416*pow(t,.52))),.85)*(1.-.25*t);
 float in_=1.-abs(q.x-midOf(t))/w;
 // Its coats, one inside another; the heart is low, by the wick.
 vec3 c=mix(FLAME0,FLAME1,smoothstep(.12,.2,in_));
 c=mix(c,FLAME2,smoothstep(.38,.46,in_-t*.3));
 c=mix(c,FLAME3,smoothstep(.6,.7,in_-abs(t-.24)*.9));
 return vec4(c,mix(1.,.86,t));}`,
};

/** A candle standing in its own wax, tall (0) to burnt down (4). Its top is `candleTop` px up. */
export const candle: Sculpture = {
  name: "candle",
  width: 64,
  height: 108,
  ax: 32,
  ay: 80,
  ink: LINE,
  inkWidth: 1.2,
  frames: [0, 0.25, 0.5, 0.75, 1].map((t) => ({ t, seed: 3 })),
  form: `${LANTERN}
float map(vec3 p){float tall=mix(68.,12.,uT),r=length(p.xy),a=atan(p.y,p.x);gId=1.;
 // A dip at the top where the wax has melted round the wick.
 float d=max(r-11.,p.z-tall)+smoothstep(8.,3.,r)*2.;
 float foot=13.+8.*uT;
 for(int i=0;i<6;i++){float f=float(i),b=f/6.*TURN+h11(f),far=tall*(.35+.6*h11(f+3.));vec2 o=vec2(cos(b),sin(b))*10.6;
  d=smin(d,rod(p,vec3(o,tall-1.),vec3(o*1.04,max(3.,tall-far)),2.5,3.4),2.);}
 d=smin(d,length(vec3(p.xy*vec2(1.,1.05),p.z*2.6))-foot-2.*sin(a*5.+1.),6.);
 return max(d*.75,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float tall=mix(68.,12.,uT);
 return vec4(wax(n,v,smoothstep(tall-13.,tall+1.,p.z)*.85),1.);}`,
};

/** Wax thrown up in a crown: hot as it leaps, cream once it has slumped and set. */
export const crown: Sculpture = {
  name: "crown",
  width: 188,
  height: 220,
  ax: 94,
  ay: 128,
  ink: LINE,
  inkWidth: 1.3,
  frames: [0.12, 0.3, 0.5, 0.7, 0.86, 1].map((t) => ({ t, seed: 5 })),
  form: `${LANTERN}
const float TIPS=13.;
float map(vec3 p){float r=length(p.xy),a=atan(p.y,p.x)/TURN*TIPS,i=floor(a+.5),f=a-i;i=mod(i,TIPS);
 float up=uT<.5?sin(uT*3.1416):mix(1.,.0,pow((uT-.5)*2.,1.4)),far=mix(34.,70.,pow(uT,.6));
 float h=mix(5.,54.,up)*(.62+.38*h11(i)),lean=.36*up;gId=1.;
 float edge=h*(.42+.58*exp(-f*f*16.)),mid_=far+p.z*lean;
 float thick=mix(6.5,2.8,up)*(1.-.35*clamp(p.z/54.,0.,1.));
 float d=smax(abs(r-mid_)-thick,p.z-edge,4.);
 // A bead of wax at each tip.
 float b=(i+.0)/TIPS*TURN,R=far+h*lean;
 d=smin(d,length(p-vec3(cos(b)*R,sin(b)*R,h))-mix(6.,4.6,up),3.);
 // And what is left inside it.
 d=smin(d,max(r-far,abs(p.z)-1.6-1.2*sin(r*.35+uT*3.)),5.);
 return max(d*.5,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float hot=1.-smoothstep(.35,.95,uT);
 float r=length(p.xy);
 vec3 c=wax(n,v,hot);
 // What lies inside it is the hottest.
 float in_=step(p.z,5.)*step(r,mix(34.,70.,pow(uT,.6))-3.);
 return vec4(mix(c,molten(n,v,.95-r*.009),in_*hot),1.);}`,
};

/** Wax poured on the floor, `POOL` px across half: running (0) and set (1). */
export const pool: Sculpture = {
  name: "pool",
  width: 208,
  height: 208,
  ax: 104,
  ay: 104,
  ink: LINE,
  inkWidth: 1,
  frames: [0, 1].map((t) => ({ t, seed: 7 })),
  form: `${LANTERN}
float rimOf(float a){return 95.6+1.1*sin(a*5.+.6)+.7*sin(a*9.+2.);}
float map(vec3 p){float r=length(p.xy),a=atan(p.y,p.x),R=rimOf(a);gId=1.;
 // A round lip all the way about it, and a slow swell in what lies inside.
 float lip=length(vec2(r-R+6.,p.z*1.1))-6.6;
 float skin=p.z-2.6-.5*sin(r*.12-1.+.9*sin(a*2.+.5))*smoothstep(40.,80.,r)-3.4*(noise(p*vec3(.03,.03,0.))-.5);
 return max(smin(lip,max(skin,r-R+3.),5.)*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float r=length(p.xy);
 vec3 m=normalize(vec3(n.xy*1.9,n.z));
 float far=r+7.*(noise(p*.07)-.5);
 // Thin folds of skin drawn round by the rim, where it begins to set; one long
 // shine lies on what is still liquid.
 float a=atan(p.y,p.x),bend=r+3.*sin(a*2.+.7)+1.6*sin(a*5.),
 fold=max(smoothstep(1.5,.7,abs(bend-75.))*smoothstep(.1,.5,sin(a*2.+.4)),smoothstep(1.2,.5,abs(bend-66.))*smoothstep(.3,.7,sin(a*3.+2.2))),
 shine=smoothstep(2.8,1.4,abs(r-50.-2.*sin(a*3.)))*smoothstep(.42,.3,abs(a-2.3));
 vec3 hot=mix(mix(molten(n,v,1.-far*.0088),MELT3,shine*.9),WAX2,fold*.8);
 vec3 c=mix(wax(m,v,0.),hot,(1.-uT)*smoothstep(86.,83.,far));
 // Set, it has a skin: duller, with a few folds in it.
 c=mix(c,c*vec3(.72,.68,.66)+vec3(.02),uT);
 return vec4(c,1.);}`,
};

/** A lane of the same wax: exactly 76 px wide, and it goes on for ever. */
export const pour: Sculpture = {
  name: "pour",
  width: 120,
  height: 92,
  ax: 60,
  ay: 46,
  ink: LINE,
  inkWidth: 1,
  endless: true,
  frames: [0, 1].map((t) => ({ t, seed: 9 })),
  form: `${LANTERN}
float map(vec3 p){float x=p.x/120.*TURN,y=abs(p.y),R=36.6+1.*sin(x*2.+(p.y>0.?1.:2.6))+.6*sin(x*5.);gId=1.;
 float lip=length(vec2(y-R+5.,p.z*1.1))-5.6;
 float skin=p.z-2.4-.7*sin(p.y*.13+1.4*sin(x)+.4*sin(x*2.));
 return max(smin(lip,max(skin,y-R+3.),5.)*.7,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){float x=p.x/120.*TURN;
 vec3 m=normalize(vec3(n.xy*1.9,n.z));
 float mid_=p.y+3.4*sin(x)+1.2*sin(x*2.+1.),far=abs(mid_),
 // Long threads of it, drawn out the way it was poured.
 thread=max(smoothstep(1.3,.5,abs(mid_-15.))*smoothstep(-.2,.5,sin(x+.5)),smoothstep(1.1,.4,abs(mid_+19.))*smoothstep(0.,.6,sin(x+3.4)));
 vec3 hot=mix(molten(n,v,.96-far*.023),WAX2,thread*.8);
 vec3 c=mix(wax(m,v,0.),hot,(1.-uT)*smoothstep(29.5,27.5,abs(p.y+1.2*sin(x*3.))));return vec4(mix(c,c*vec3(.72,.68,.66)+vec3(.02),uT),1.);}`,
};

/** A seal of red wax with a flame pressed into it. */
export const seal: Sculpture = {
  name: "seal",
  width: 164,
  height: 164,
  ax: 82,
  ay: 82,
  ink: LINE,
  inkWidth: 1.2,
  frames: [{ t: 0, seed: 2 }],
  form: `${LANTERN}
float drop2(vec2 s){float t=clamp((22.-s.y)/50.,0.,1.),w=15.*pow(max(0.,sin(3.1416*pow(t,.55))),.85);
 return max(abs(s.x-3.*sin(t*4.)*t)-w,max(s.y-22.,-28.-s.y))*.8;}
float map(vec3 p){float r=length(p.xy),a=atan(p.y,p.x);gId=1.;
 float R=62.+4.*sin(a*4.+1.)+3.*sin(a*7.+.4)+2.*sin(a*11.);
 float lip=length(vec2(r-R+9.,p.z*.95))-9.;
 float face_=max(p.z-5.,r-R+6.);
 float d=smin(lip,face_,3.);
 // The stamp's own edge, and its flame standing proud in the middle.
 d=max(d,-(max(abs(r-46.)-1.6,3.2-p.z)));
 float f=drop2(p.xy);d=smin(d,max(f,p.z-8.2),2.);
 d=max(d,-max(drop2(p.xy*1.9+vec2(0.,-9.))/1.9,6.-p.z));
 return max(d*.6,-p.z);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){vec3 m=normalize(vec3(n.xy*1.4,n.z));
 float shine=smoothstep(.35,.5,pow(max(dot(reflect(v,m),LIGHT),0.),20.));
 return vec4(mix(shaded(lightOn(m)*.95,SEAL0,SEAL1,SEAL2,SEAL3),SEAL3,shine*.9),1.);}`,
};

/** A drop of it in the air. */
export const bead: Sculpture = {
  name: "bead",
  width: 24,
  height: 30,
  ax: 12,
  ay: 16,
  ink: LINE,
  inkWidth: 0.9,
  frames: [0, 1].map((t) => ({ t, seed: 1 })),
  form: `${LANTERN}
float map(vec3 p){gId=1.;vec3 q=facing(p,0.);return (length(q-vec3(0.,1.5,0.))-6.8+smoothstep(0.,-9.,q.y)*3.)*.7;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){return vec4(wax(n,v,1.-uT),1.);}`,
};
