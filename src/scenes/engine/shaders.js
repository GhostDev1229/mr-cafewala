const NOISE = `
float hash(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.6+noise(p*2.7)*.3+noise(p*6.1)*.1;}`;

export const meshVS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aCol;
uniform mat4 uModel,uVP;
out vec3 vW,vN,vC,vO;
void main(){vec4 w=uModel*vec4(aPos,1.);vW=w.xyz;vO=aPos;vC=aCol;
mat3 m=mat3(uModel);
vN=m*(aNor/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
gl_Position=uVP*w;}`;

export const meshFS = `#version 300 es
precision highp float;
in vec3 vW,vN,vC,vO; out vec4 o;
uniform vec3 uEye,uColor,uColor2,uKey,uRim,uFill,uKeyDir,uRimDir;
uniform float uRough,uMetal,uBump,uFreq,uMix,uEmit,uAlpha,uTrans,uSwirl,uFade,uTime;
${NOISE}
vec3 env(vec3 r){
  vec3 c=mix(vec3(.015,.010,.008),uFill*.9,smoothstep(-.3,.9,r.y));
  c+=uKey*smoothstep(.86,.97,dot(r,normalize(uKeyDir+vec3(0,.2,.4))))*1.3;
  c+=uRim*smoothstep(.55,.95,dot(r,normalize(uRimDir)))*.7;
  c+=vec3(1.,.85,.65)*smoothstep(.12,.0,abs(r.x-.55))*smoothstep(-.1,.4,r.y)*.45;
  return c;
}
void main(){
  vec3 N=normalize(vN),V=normalize(uEye-vW);
  if(!gl_FrontFacing) N=-N;
  if(dot(N,V)<0.) N=normalize(N-2.*dot(N,V)*V*.9);
  vec3 q=vO*uFreq;
  float n=fbm(q);
  if(uBump>0.){
    float e=.35;
    vec3 g=vec3(fbm(q+vec3(e,0,0))-n,fbm(q+vec3(0,e,0))-n,fbm(q+vec3(0,0,e))-n)/e;
    N=normalize(N-uBump*(g-N*dot(g,N)));
  }
  vec3 base=mix(uColor,uColor2,smoothstep(.38,.66,n)*uMix)*vC;
  if(uSwirl>0.){
    float a=atan(vO.z,vO.x),r=length(vO.xz);
    float s=sin(a*2.+r*9.+fbm(vO*2.5)*6.-uTime*.25);
    base=mix(base,uColor2,smoothstep(.55,.98,s)*uSwirl);
  }
  float rough=clamp(uRough+(n-.5)*.15,.05,1.);
  vec3 F0=mix(vec3(.04),base,uMetal);
  vec3 diffuse=base*(1.-uMetal);
  vec3 col=diffuse*mix(uFill*.35,uFill*1.1,N.y*.5+.5);
  vec3 dirs[2]=vec3[2](normalize(uKeyDir),normalize(uRimDir));
  vec3 cols[2]=vec3[2](uKey,uRim);
  for(int i=0;i<2;i++){
    vec3 L=dirs[i],H=normalize(L+V);
    float nl=dot(N,L),wrap=max(0.,(nl+.3)/1.3);
    float a2=pow(rough,4.),nh=max(dot(N,H),0.);
    float d=nh*nh*(a2-1.)+1.;
    float D=a2/(3.14159*d*d+1e-5);
    vec3 F=F0+(1.-F0)*pow(1.-max(dot(V,H),0.),5.);
    col+=cols[i]*(diffuse*wrap*.62+min(D*F*.25,vec3(6.))*max(nl,0.));
    col+=cols[i]*base*uTrans*pow(max(dot(V,-L+N*.4),0.),2.)*1.2;
  }
  float fr=pow(1.-max(dot(N,V),0.),5.);
  col+=env(reflect(-V,N))*(F0+(1.-F0)*fr)*(1.-rough)*(1.-rough);
  col+=base*uTrans*.18+base*uEmit;
  float alpha=clamp(uAlpha+fr*(1.-uAlpha)*.9,0.,1.);
  o=vec4(col*uFade,alpha);
}`;

export const shadowFS = `#version 300 es
precision highp float; in vec3 vC; out vec4 o; uniform float uAlpha;
void main(){float d=length(vC.xy-.5)*2.;o=vec4(0.,0.,0.,uAlpha*pow(max(0.,1.-d),1.6));}`;

export const pointVS = `#version 300 es
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC;
uniform mat4 uVP; uniform float uScale; out vec4 vC;
void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=min(aP.w*uScale/gl_Position.w,256.);vC=aC;}`;

export const pointFS = `#version 300 es
precision highp float; in vec4 vC; out vec4 o; uniform float uSoft;
void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
float a=pow(1.-d,uSoft)*vC.a;o=vec4(vC.rgb*a,a);}`;

export const screenVS = `#version 300 es
out vec2 uv; void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;

export const blurFS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut;
void main(){vec3 s=vec3(0);float w[4]=float[4](.227,.194,.121,.054);
for(int i=-3;i<=3;i++){vec4 t=texture(uTex,uv+uStep*float(i)*1.4);s+=max(t.rgb-uCut,0.)*w[abs(i)];}
o=vec4(s,1);}`;

export const compositeFS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D uScene,uBloom; uniform vec3 uGlow; uniform vec2 uCenter; uniform float uAspect,uTime,uGrain;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  vec4 s=texture(uScene,uv);
  vec2 d=(uv-uCenter)*vec2(uAspect,1.);
  vec3 bg=vec3(.0035,.0027,.0024)+uGlow*exp(-dot(d,d)*5.5)*.16+uGlow*exp(-pow((uv.y-.04)*4.,2.))*.018;
  vec3 c=bg*(1.-clamp(s.a,0.,1.))+s.rgb+texture(uBloom,uv).rgb*.55;
  c=pow(aces(c*1.05),vec3(1./2.2));
  c*=1.-.32*pow(length(uv-.5)*1.25,2.6);
  c+=(fract(sin(dot(uv*(1.+fract(uTime)),vec2(12.9898,78.233)))*43758.5453)-.5)*uGrain;
  o=vec4(c,1);
}`;
