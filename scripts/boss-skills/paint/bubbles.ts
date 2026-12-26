// Tidelotl's bubbles: heavy ones it blows, a pearl in each, and the thick one
// that holds a raider, seen through: the film shows most at its rim.
import type { Sculpture } from "./sculptor";

const FILM = /* glsl */ `
const float TURN=6.28318;
const vec3 PINK=vec3(1.,.64,.84),AQUA=vec3(.5,.93,.95),LILAC=vec3(.72,.72,1.),DEEP=vec3(.10,.42,.55);
/** Soap colors that slide round the rim. */
vec3 film(float x){x=fract(x)*3.;return x<1.?mix(PINK,LILAC,x):x<2.?mix(LILAC,AQUA,x-1.):mix(AQUA,PINK,x-2.);}
/** Its skin moves: three slow waves that run round it. */
float skin(vec3 q){return sin(q.x*2.6+uT*TURN)*.5+sin(q.y*3.1-uT*TURN+1.)*.35+sin(q.z*3.7+uT*TURN+2.)*.35;}
float map(vec3 p){vec3 q=even(p)/R;q.x*=1.+.045*sin(uT*TURN);q.z*=1.-.045*sin(uT*TURN);gId=1.;
 return (length(q)-1.-WOB*skin(q))*R*.7;}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 // Where it is on the round picture of it: right, and up.
 vec2 s=vec2(p.x,p.z*.86-p.y)/R;
 float rim=1.-abs(dot(n,v)),r=length(s),a=atan(s.y,s.x);
 vec3 c=film(a/TURN*2.+rim*.7+.12*sin(uT*TURN));
 float alpha=mix(CLEAR,.96,smoothstep(.35,.92,rim));
 c=mix(c,vec3(1.),smoothstep(.72,.8,rim)*(1.-smoothstep(.84,.92,rim))*.65);
 c=mix(c,DEEP,smoothstep(.9,1.,rim)*.45);
 // Light bounced inside, low on the far side.
 float glowed=smoothstep(.62,.72,r)*(1.-smoothstep(.8,.88,r))*smoothstep(.55,.95,cos(a-(-.85)));
 c=mix(c,vec3(1.),glowed*.8);alpha=max(alpha,glowed*.7);
 // A band of white light just inside its dark rim, so it shows on any floor.
 float bright=smoothstep(BRIGHT,BRIGHT+.06,r)*(1.-smoothstep(.93,.97,r))*BODY;
 c=mix(c,vec3(1.),bright);alpha=max(alpha,bright);
 // A heavy one has a body: pink milk, deeper on the side away from the light.
 vec3 milk=mix(vec3(1.,.80,.93),vec3(.79,.58,.93),smoothstep(-.7,.8,dot(s,vec2(.6,-.8))));
 c=mix(c,milk,BODY*(1.-bright)*.62);alpha=max(alpha,BODY*.92);
 vec4 o=vec4(c,alpha);
 // The pearl hanging in it.
 vec2 m=(s+vec2(-.12,.34+.03*sin(uT*TURN)))/max(PEARL,.01);float mr=length(m);
 if(PEARL>0.&&mr<1.){
  vec3 pn=vec3(m,sqrt(1.-mr*mr));float l=clamp(dot(pn,normalize(vec3(-.5,.62,.6)))*.55+.45,0.,1.);
  vec3 pc=mix(vec3(.80,.60,.80),vec3(1.,.95,.97),steps(clamp(l*1.1,0.,.999),4.));
  pc=mix(pc,film(mr*.8+.1),.35*smoothstep(.5,.95,mr));
  pc=mix(pc,vec3(1.),1.-smoothstep(.16,.24,length(m-vec2(-.32,.38))));
  pc=mix(pc,vec3(.42,.36,.58),smoothstep(.86,.93,mr)*mix(.8,.3,BODY));
  o=vec4(mix(pc,c,.14),1.);}
 // The window of light on the front of the film.
 vec2 w=(s-vec2(-.42,.46))*rot(.75);
 float shine=1.-smoothstep(.75,1.,length(w*vec2(3.1,5.6)));
 vec2 w2=s-vec2(-.68,.1);shine=max(shine,(1.-smoothstep(.7,1.,length(w2*13.)))*.9);
 o=mix(o,vec4(1.),shine*.95);
 return o;}
`;
/** One bubble, its middle on the point it stands at; three moments loop. */
const bubbleOf = (
  name: string,
  radius: number,
  look: {
    pearl: number;
    clear: number;
    wobble: number;
    /** 1: it can be seen from afar, a body and a firm rim. 0: thin film. */
    body: 0 | 1;
  },
): Sculpture => {
  const box = Math.ceil(radius * 2.3);
  return {
    name,
    width: box,
    height: box,
    ax: box / 2,
    ay: box / 2,
    ink: look.body ? [0.24, 0.1, 0.42, 1] : [0.1, 0.36, 0.5, 0.75],
    inkWidth: look.body ? 1.7 : 1,
    frames: [0, 1 / 3, 2 / 3].map((t) => ({ t, seed: 1 })),
    form: `
const float R=${radius.toFixed(1)},PEARL=${look.pearl.toFixed(2)},CLEAR=${look.clear.toFixed(2)},BODY=${look.body}.,BRIGHT=.8,WOB=${look.wobble.toFixed(3)};
${FILM}`,
  };
};
export const bubble = bubbleOf("bubble", 24, {
  pearl: 0.34,
  clear: 0.2,
  wobble: 0.02,
  body: 1,
});
export const cell = bubbleOf("cell", 52, {
  pearl: 0,
  clear: 0.1,
  wobble: 0.035,
  body: 0,
});
