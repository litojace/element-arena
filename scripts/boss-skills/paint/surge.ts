// The lagoon thrown outward as Tidelotl grows angrier: a low wall of water
// that runs out from it, thick and tall toward us and low behind. Fingers of
// it fold over ahead, and it thins and tears as it spreads.
import {
  SURGE_FOOT,
  SURGE_MOMENTS,
} from "../../../apps/client/src/boss-skills/tidelotl/surge-run";
import type { Sculpture } from "./sculptor";
import { halves, INK, WATER } from "./water";

export const surge: Sculpture = {
  name: "surge",
  width: 460,
  height: 470,
  ax: 230,
  ay: 245,
  ink: INK,
  inkWidth: 1.1,
  frames: halves(SURGE_MOMENTS),
  form: `${WATER}
const float FINGERS=13.;
/** Its foot, how high it stands at most, and how much of it is toward us. */
float foot(){return mix(${SURGE_FOOT.map((r) => r.toFixed(1)).join()},1.-(1.-uT)*(1.-uT));}
float high(){return 74.*sin(min(1.,uT/.28)*1.5708)*(1.-.72*smoothstep(.28,1.,uT))+3.;}
float toward(float a){return smoothstep(-.9,.9,sin(a));}
float map(vec3 p){
 float r=length(p.xy),a=atan(p.y,p.x),t=a+3.14159,near=toward(a);
 vec3 c=vec3(cos(a),sin(a),0.);
 vec2 f=finger(t,FINGERS);float b=h31(vec3(f.x,4.,2.));
 // No two parts of it stand alike.
 float swell=.62+.62*noise(vec3(c.xy*2.1+3.,1.));
 float h=high()*mix(.42,1.1,near)*swell,k=clamp(p.z/h,0.,1.15),F=foot()+5.*(noise(vec3(c.xy*2.6,7.))-.5)*2.;
 // It leans the way it runs: a hollow face ahead, a long slope behind.
 float lean=F+(7.+18.*uT)*k*k,back=mix(30.,7.,sqrt(min(k,1.)))*mix(.6,1.,near)*(1.-.35*uT);
 float churn=(noise(vec3(c.xy*r*.05,p.z*.05-uT*4.))-.5)*7.;
 float d=max(r-lean-churn*k,lean-back-r+churn*.5)*.7;
 float lobe=(.35+.65*b)*exp(-f.y*f.y*8.);
 d=smax(d,(p.z-h*(.74+.3*lobe))*.8,6.);
 // Fingers fold over its top and reach ahead, the heavy ones farther; they
 // thin and are gone before the wall is, all but the drops they threw.
 float side=r*sin(f.y*TURN/FINGERS),o=.45+.55*smoothstep(.1,.6,uT),go=(12.+26.*b)*o*mix(.75,1.1,near);
 vec2 P0=vec2(lean-4.,h*.72),P1=vec2(F+16.+go*.7,h*(1.12+.3*b)),P2=vec2(F+20.+go*1.5,h*(.95-.75*uT*(.4+b)));
 float away=1e3;for(int s=0;s<5;s++){float u0=float(s)/5.,u1=u0+.2;
  vec2 A=mix(mix(P0,P1,u0),mix(P1,P2,u0),u0),B=mix(mix(P0,P1,u1),mix(P1,P2,u1),u1),g=vec2(r,p.z)-A,e=B-A;
  float w=clamp(dot(g,e)/dot(e,e),0.,1.);
  away=min(away,length(vec3(g-e*w,side))-(3.2+5.2*b)*mix(1.,.6,u0+w*.2)*min(1.,h/24.)*(1.-smoothstep(.42,.72,uT)));}
 // Under a couple of px they would be threads, cut off from it.
 if(uT<.65)d=smin(d,away*.85,9.);
 // Torn: holes open in it and widen.
 float hole=noise(vec3(c.xy*3.3+uT,p.z*.02+5.))-.98+.62*smoothstep(.3,1.,uT);
 if(uT>.3)d=smax(d,hole*24.,5.);
 gId=1.;
 // Drops ahead of its fingers.
 for(int i=-1;i<=1;i++){float g=floor(t/TURN*FINGERS)+float(i),ii=mod(g,FINGERS),w=h31(vec3(ii,6.,1.)),v=h31(vec3(ii,2.,9.)),aa=(g+.2+.6*v)/FINGERS*TURN-3.14159;
  vec3 e=p-vec3(vec2(cos(aa),sin(aa))*(foot()+26.+26.*w*o),high()*(.35+.9*v)*(1.-.7*uT)+4.);
  d=min(d,length(e)-(1.8+3.4*w)*(1.-.5*uT));}
 // Foam it pushes ahead of its foot, and lace it leaves behind.
 float puff=noise(vec3(c.xy*6.,uT*4.));
 float s=length(vec2(r-F-3.,(p.z-1.)*1.3))-(4.+8.*puff)*mix(.7,1.1,near)*(1.-.45*uT);
 s-=5.*bubbles(p)-1.5;
 if(s*.7<d){d=s*.7;gId=2.;}
 return halved(max(d,-p.z),p);}
vec4 paint(vec3 p,vec3 n,vec3 v,float id){
 if(id>1.5)return lapped(vec4(foam(n,p),1.-.35*smoothstep(.6,1.,uT)),p);
 float a=atan(p.y,p.x),h=high()*mix(.42,1.1,toward(a)),k=clamp(p.z/h,0.,1.);
 float streak=noise(vec3(cos(a)*11.,sin(a)*11.,p.z*.02-uT*5.))-.5;
 vec3 c=water(n,v,k*.85+.08,streak*1.5);
 c=mix(c,FOAM,smoothstep(.16,.24,streak)*.6*smoothstep(.1,.4,k)+smoothstep(.82,1.,k)*.55);
 return lapped(vec4(c,mix(1.,.86,k)),p);}`,
};
