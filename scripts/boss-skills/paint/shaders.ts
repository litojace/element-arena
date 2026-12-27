/** Helpers every form may use. */
export const NOISE = /* glsl */ `
float h11(float n){return fract(sin(n*127.1+uSeed*3.7)*43758.5453);}
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){return vec3(h31(p),h31(p+17.3),h31(p+41.7));}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
/** The court's view draws a ball half again as tall as it is wide: this evens it. */
vec3 even(vec3 p){float along=(p.z-p.y)*.7071;return p+vec3(0.,-.7071,.7071)*along*.36;}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
/** Distance to the nearest of scattered cells' walls (x), and that cell (y). */
vec2 cells(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.,id=0.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
  vec3 g=vec3(x,y,z),o=h33(i+g);float d=length(g+o-f);
  if(d<a){b=a;a=d;id=h31(i+g+3.);}else if(d<b)b=d;}
 return vec2(b-a,id);}
/** A tone cut into steps, their edges a little soft: the game's cel shading. */
float steps(float v,float n){float x=v*n,i=floor(x),f=x-i;return (i+smoothstep(.42,.58,f))/n;}
`;

/** Walks each ray to the form, lights it, and keeps its shape for the ink. */
export const SCULPT = /* glsl */ `#version 300 es
precision highp float;precision highp int;
layout(location=0) out vec4 oColor;layout(location=1) out vec4 oForm;
uniform vec2 uPx,uSize,uAnchor;uniform float uT,uSeed;
float gId=0.;
/** How much of its outline shows here: less where it melts away. */
float gLine=1.;
/** How far up the screen a px of height goes. */
const float RISE=.86;
const vec3 LIGHT=normalize(vec3(-.55,-.35,.76));
//FORM//
vec3 normalAt(vec3 p){const vec2 e=vec2(.35,-.35);
 return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
void main(){
 vec2 s=vec2(gl_FragCoord.x,uPx.y-gl_FragCoord.y)/uPx*uSize-uAnchor;
 // The ray through this px: down and away, all of them alike (no vanishing point).
 const float TOP=420.;
 vec3 v=normalize(vec3(0.,-RISE,-1.));
 vec3 p=vec3(s.x,s.y+TOP*RISE,TOP);
 oColor=vec4(0);oForm=vec4(1.,0,0,-1.);
 float far=TOP*length(vec3(0.,RISE,1.))+90.,t=0.;bool hit=false;
 for(int i=0;i<220&&t<far;i++){float d=map(p+v*t);if(d<.06){hit=true;break;}t+=d*.72;}
 if(!hit)return;
 p+=v*t;map(p);float id=gId;vec3 n=normalAt(p);
 vec4 c=paint(p,n,v,id);
 // Painted less than nothing: cut away where its other part goes on.
 if(c.a<0.){oForm.w=-2.;return;}
 oColor=vec4(c.rgb*c.a,c.a);oForm=vec4(gLine,0.,t,id);
}`;

/** A flat drawing, one color a px, for the same ink. */
export const FLAT = /* glsl */ `#version 300 es
precision highp float;precision highp int;
layout(location=0) out vec4 oColor;layout(location=1) out vec4 oForm;
uniform vec2 uPx,uSize,uAnchor;uniform float uT,uSeed;
float gLine=1.;
//FORM//
void main(){
 vec2 s=gl_FragCoord.xy/uPx*uSize;
 vec4 c=flatAt(vec2(s.x-uAnchor.x,s.y-uSize.y+uAnchor.y));
 oColor=vec4(c.rgb*c.a,c.a);oForm=c.a>0.?vec4(gLine,0.,0.,1.):vec4(1.,0.,0.,-1.);
}`;

/** Draws the dark line where one shape ends and another begins. */
export const INK = /* glsl */ `#version 300 es
precision highp float;out vec4 o;
uniform sampler2D uColor,uForm;uniform vec4 uInk;uniform float uInkPx;uniform int uEndless;
void main(){ivec2 q=ivec2(gl_FragCoord.xy),m=textureSize(uColor,0)-1;
 vec4 c=texelFetch(uColor,q,0),f=texelFetch(uForm,q,0);float e=0.;
 if(uInkPx>0.)for(int i=0;i<16;i++){float a=float(i)*.3927;
  for(int k=1;k<=2;k++){
   ivec2 r=q+ivec2(round(vec2(cos(a),sin(a))*uInkPx*float(k)*.5));
   bool cut=any(lessThan(r,ivec2(0)))||any(greaterThan(r,m));
   vec4 g=cut&&uEndless==0?vec4(1.,0,0,-1):texelFetch(uForm,clamp(r,ivec2(0),m),0);
   // Its outer edge at full width; a fold or an overlap thinner, on the far side.
   // No line along a cut.
   if(min(f.w,g.w)<-1.5)continue;
   if((f.w<0.)!=(g.w<0.))e=max(e,min(f.x,g.x));
   else if(f.w>=0.&&k==1&&(f.z-g.z>5.||abs(f.w-g.w)>.5&&f.z>g.z-.5))e=max(e,.8*min(f.x,g.x));
  }}
 o=mix(c,vec4(uInk.rgb*uInk.a,uInk.a),e*uInk.a);
}`;
