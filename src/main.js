(()=>{'use strict';
const $=s=>document.querySelector(s),TAU=Math.PI*2,BEAT=60/89.8,END=72*BEAT;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let sd=7;const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rr=(a,b)=>a+rnd()*(b-a),gs=()=>(rnd()+rnd()+rnd()-1.5)/1.5;
const REC=location.hash.includes('rec');
const cv=$('#gl'),gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:REC});
if(!gl){$('#gate p').textContent='Brauzeringiz WebGL2 ni qo‘llamaydi — Chrome yoki Safari’da oching.';return}
const mobile=Math.min(innerWidth,innerHeight)<600&&!REC,N=mobile?11000:17000,F=16;

/* ── vektorlar ── */
const V=(x,y,z)=>[x,y,z],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
nrm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const ll=(la,lo,r=1)=>{la*=Math.PI/180;lo*=Math.PI/180;return[Math.cos(la)*Math.sin(lo)*r,Math.sin(la)*r,Math.cos(la)*Math.cos(lo)*r]};

/* ── atlas: 100 ta gap bitta teksturada ── */
const CW=512,CH=78,AW=2048,AH=2048,rects=[];
function atlas(){
  const c=document.createElement('canvas');c.width=AW;c.height=AH;const x=c.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,AW,AH);x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='center';
  const T=[...LANGS.map(l=>l[0]),'Sarvinoz','Sarvinoz ♥','♥','Sarvinoz'];
  T.forEach((s,i)=>{const cx=(i%4+.5)*CW,cy=((i>>2)+.5)*CH;let f=46;const set=()=>x.font=`600 ${f}px Manrope,"Noto Sans",system-ui,sans-serif`;set();
    let w=x.measureText(s).width;if(w>CW-24){f*=(CW-24)/w;set();w=x.measureText(s).width}
    x.fillText(s,cx,cy+2);const hw=Math.min(CW,w+14)/2;rects.push([(cx-hw)/AW,(cy-CH/2)/AH,hw*2/AW,CH/AH,hw*2/CH])});
  return c}

/* ── shakllar: har so'z uchun pos,size | right,reveal | up,- | rgb,a ── */
const mk=fn=>{const d=new Float32Array(N*F);for(let i=0;i<N;i++){const o=fn(i,i/N);const r=nrm(o.r||[1,0,0]);let u=o.u||[0,1,0];
  const n=nrm(cross(r,u));u=cross(n,r);d.set([...o.p,o.s||.03,...r,o.k||0,...u,0,...o.c,o.a==null?.6:o.a],i*F)}return d};
const C=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const PINK=[1,.22,.5],ROSE=[1,.06,.2],WHITE=[1,.86,.92],VIO=[.5,.2,1],GOLD=[1,.68,.28],MINT=[.35,1,.68],GREEN=[.04,.55,.34],BLUE=[.2,.42,1];
const dust=(R=3.4)=>{const a=rnd()*TAU,r=1.5+rnd()*R;return{p:V(Math.cos(a)*r,rr(-2.6,2.6),Math.sin(a)*r-1),r:[1,rr(-.2,.2),0],s:rr(.015,.04),c:C(PINK,VIO,rnd()),a:.25}};
const ripple=(y,c1,c2)=>{const k=1+(rnd()*7|0),R=.18+k*.2+rr(-.008,.008),a=rnd()*TAU;
  return{p:V(Math.cos(a)*R,y,Math.sin(a)*R),r:[-Math.sin(a),0,Math.cos(a)],u:[Math.cos(a),0,Math.sin(a)],s:.03,c:C(c1,c2,k/7),a:.75*(1-k/9)}};

function galaxy(){return mk(i=>{const r=.25+Math.pow(rnd(),.7)*3.3,arm=(rnd()*3|0)/3*TAU,a=arm+r*1.5+gs()*.55;
  const big=rnd()<.02;return{p:V(Math.cos(a)*r,gs()*.5*(1.3-r*.2),Math.sin(a)*r),r:[-Math.sin(a),0,Math.cos(a)],u:[0,1,0],s:big?rr(.08,.13):rr(.02,.05),c:C(C(WHITE,PINK,clamp(r)),VIO,clamp(r/2.4-.4)),a:big?.8:.6}})}

let LAND;function land(la,lo){const x=clamp(Math.floor(lo+180),0,359),y=clamp(Math.floor(90-la),0,179),b=y*360+x;return LAND[b>>3]>>(7-(b&7))&1}
function globe(){const uz=ll(41.3,69.2),nA=N*.2|0;return mk((i,t)=>{
  if(i<nA){const k=i%99,q=(Math.floor(i/99)+.5)/Math.ceil(nA/99),L=LANGS[k],b=ll(L[2],L[3]);
    const om=Math.acos(clamp(uz[0]*b[0]+uz[1]*b[1]+uz[2]*b[2],-1,1))||.01,so=Math.sin(om)||.01;
    const at=q=>{const A=Math.sin((1-q)*om)/so,B=Math.sin(q*om)/so,h=1.01+Math.sin(Math.PI*q)*(.04+.3*om/Math.PI);return[0,1,2].map(j=>(uz[j]*A+b[j]*B)*h)};
    const p=at(q),d=sub(at(q+.01),at(q-.01)),n=nrm(p);return{p,r:d,u:cross(n,d),s:.02,c:C(GOLD,WHITE,q*.6),a:.75*Math.min(1,.12+q*1.6),k:k+1+q*.8}}
  if(rnd()<.05)return dust();
  if(rnd()<.17){let la,lo,h=rnd()<.5;if(h){la=(rnd()*11|0)*15-75;lo=rr(-180,180)}else{lo=(rnd()*24|0)*15;la=rr(-80,80)}
    const p=ll(la,lo),e=nrm([p[2],0,-p[0]]),no=cross(p,e);return{p,r:h?e:no,u:h?no:e,s:.014,c:BLUE,a:.5}}
  let la,lo;do{la=Math.asin(rr(-1,1))*180/Math.PI;lo=rr(-180,180)}while(!land(la,lo)||la<-58);
  const edge=!land(la+2,lo)||!land(la-2,lo)||!land(la,lo+2.5)||!land(la,lo-2.5);
  const p=ll(la,lo),e=nrm([p[2],0,-p[0]]);return{p,r:e,u:cross(p,e),s:edge?.02:.026,c:edge?C(PINK,WHITE,.55):C(PINK,ROSE,rnd()*.6),a:edge?.95:.6}})}

function cypress(){const prof=h=>.47*Math.pow(h,.42)*Math.pow(1-h,.62)*1.55,Y0=-1.12,HH=2.75;return mk(()=>{const z=rnd();
  if(z<.04)return dust();
  if(z<.13){const a=rnd()*TAU,R=.98+(rnd()<.6?0:-rnd()*.98),q=rnd()<.6;const RR=q?.98:Math.sqrt(rnd())*.98;return{p:V(Math.cos(a)*RR+.32,Math.sin(a)*RR+.62,-1),r:q?[-Math.sin(a),Math.cos(a),0]:[1,0,0],u:q?[Math.cos(a),Math.sin(a),0]:[0,1,0],s:q?.03:.045,c:GOLD,a:q?.85:.22}}
  if(z<.25)return ripple(-1.42,MINT,BLUE);
  if(z<.28){const a=rnd()*TAU,h=rnd();return{p:V(Math.cos(a)*.05,mix(-1.42,Y0+.15,h),Math.sin(a)*.05),r:[0,1,0],u:[-Math.sin(a),0,Math.cos(a)],s:.03,c:GOLD,a:.8}}
  const h=Math.pow(rnd(),.85),a=rnd()*TAU,lump=1+.13*Math.sin(a*5+h*26)+.08*Math.sin(a*9-h*41);
  const sh=rnd()<.9?1:Math.sqrt(rnd()),R=prof(h)*lump*sh,tip=lump>1.09&&sh==1;
  const y=Y0+h*HH,p=V(Math.cos(a)*R,y,Math.sin(a)*R),dh=.02,dR=(prof(Math.min(1,h+dh))-prof(h))*lump;
  const d=[Math.cos(a+.22)*(R+dR)-p[0]*.98,dh*HH*2.2,Math.sin(a+.22)*(R+dR)-p[2]*.98];
  const bl=rnd()<.03;return{p,r:d,u:[-Math.sin(a),0,Math.cos(a)],s:bl?.06:rr(.022,.036),c:bl?(rnd()<.5?PINK:C(MINT,WHITE,.6)):tip?C(MINT,WHITE,.2):C(GREEN,MINT,rnd()*.35+h*.15),a:bl?1.3:tip?.6:.32}})}

const NP=30,petal=(k,u,v,o)=>{const t=k/(NP-1),L=.34+.62*Math.pow(t,.8),w=mix(1.15,.62,t),a=k*2.39996+u*w*Math.pow(Math.sin(Math.PI*clamp(.12+v*.62)),.7);
  const vv=v*(1-.2*u*u*u*u+.05*Math.cos(u*3)),th=mix(.05,mix(.1,1.28,Math.pow(t,1.1)),o);
  const bulge=Math.sin(Math.PI*Math.min(1,vv*.9))*mix(.2,.12,o)*(.5+t*.7),curl=o*Math.pow(vv,5)*(.05+.16*t);
  const R=.03+.1*t+Math.sin(th)*L*vv+bulge+curl,y=Math.cos(th)*L*vv*mix(1.15,1,o)-curl*.9-.28*t*o+(1-t)*.1;
  return V(Math.cos(a)*R,y,Math.sin(a)*R)};
function rose(o){sd=99;return mk(()=>{const z=rnd();
  if(z<.05)return dust();
  if(z<.15)return ripple(-1.5,PINK,VIO);
  if(z<.2){const h=rnd(),a=rnd()*TAU,x=Math.sin(h*3)*.06;return{p:V(x+Math.cos(a)*.03,mix(-1.5,-.12-.2*o,h),Math.sin(a)*.03),r:[0,1,0],u:[-Math.sin(a),0,Math.cos(a)],s:.03,c:C(GREEN,MINT,.5+rnd()*.5),a:.8}}
  if(z<.27){const s=rnd()<.5?-1:1,v=rnd(),e=rnd()<.5?Math.sign(rnd()-.5):rr(-1,1),w=.17*Math.sin(Math.PI*v)*e;
    const p=V(s*(.05+v*.75),-1.05+s*.12+v*.42-v*v*.25,w+.05);return{p,r:[s*.75,.42-v*.5,.17*Math.cos(Math.PI*v)*e],u:[0,0,1],s:.026,c:C(GREEN,MINT,Math.abs(e)),a:Math.abs(e)>.95?.9:.45}}
  const k=Math.floor(Math.pow(rnd(),.72)*NP),t=k/(NP-1),q=rnd(),e=.012;let u,v,al;
  if(q<.36){u=rr(-1,1);v=1-rnd()*.025;al=0}else if(q<.48){u=Math.sign(rnd()-.5)*(1-rnd()*.03);v=rnd();al=1}else{u=rr(-1,1);v=Math.sqrt(rnd());al=1}
  const p=petal(k,u,v,o),du=sub(petal(k,u+e,v,o),petal(k,u-e,v,o)),dv=sub(petal(k,u,v+e,o),petal(k,u,v-e,o)),rim=q<.48;
  return{p,r:al?dv:du,u:al?du:dv,s:rim?.02:.027,c:rim?C(PINK,WHITE,.35+rnd()*.35):C(C([.75,.0,.16],PINK,v*.75),GOLD,t<.12?.35:0),a:rim?.6:.62}})}

function hearto(){return mk(()=>{const z=rnd();if(z<.05)return dust();
  const rim=z<.25,big=!rim&&rnd()<.016;let a,R=rim?1:Math.sqrt(rnd())*(big?.8:1);const hx=q=>16*Math.pow(Math.sin(q),3)/15.5,hy=q=>(13*Math.cos(q)-5*Math.cos(2*q)-2*Math.cos(3*q)-Math.cos(4*q)+2)/15.5;
  do a=rnd()*TAU;while(!rim&&rnd()*1.3>Math.abs(hx(a)*(hy(a+.01)-hy(a))-hy(a)*(hx(a+.01)-hx(a)))*100);
  const side=rnd()<.5?-1:1,p=V(hx(a)*R,hy(a)*R+.12,side*.42*Math.sqrt(1-R*R*.999));
  return{p,r:rim?[hx(a+.02)-hx(a),hy(a+.02)-hy(a),0]:[1,0,-p[0]*side*.35],u:rim?[p[0],p[1],0]:[0,1,-p[1]*side*.3],...(rim?{s:.028,c:C(PINK,WHITE,.4),a:.55}:big?{s:rr(.06,.085),c:C(PINK,WHITE,.8),a:1.6}:{s:rr(.026,.042),c:C(ROSE,PINK,rnd()*.6),a:.17})}})}

let nameHalf=1.1;
function name(){const c=document.createElement('canvas');c.width=1200;c.height=420;const x=c.getContext('2d',{willReadFrequently:true});
  x.fillStyle='#fff';x.textAlign='center';x.textBaseline='alphabetic';let f=300;x.font=`italic 600 ${f}px Fraunces,Georgia,serif`;f*=1120/x.measureText('Sarvinoz').width;x.font=`italic 600 ${f}px Fraunces,Georgia,serif`;x.fillText('Sarvinoz',600,300);
  const D=x.getImageData(0,0,1200,420).data,on=(a,b)=>a>=0&&b>=0&&a<1200&&b<420&&D[((b|0)*1200+(a|0))*4+3]>128,pt=[],ed=[];
  for(let b=0;b<420;b+=2)for(let a=0;a<1200;a+=2)if(on(a,b)){pt.push([a,b]);if(!on(a-5,b)||!on(a+5,b)||!on(a,b-5)||!on(a,b+5))ed.push([a,b])}
  const S=nameHalf/560;return mk(()=>{const z=rnd();
    if(z<.05)return dust();
    if(z<.17){const a=rnd()*TAU,hx=16*Math.pow(Math.sin(a),3),hy=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2,g=.072*rr(.985,1.015)*(nameHalf>1.3?1.25:1);
      if(Math.abs(hy*g-.0)<.24&&Math.abs(hx*g)<nameHalf*1.03)return dust();const a2=a+.02,dx=16*Math.pow(Math.sin(a2),3)-hx,dy=13*Math.cos(a2)-5*Math.cos(2*a2)-2*Math.cos(3*a2)-Math.cos(4*a2)+2-hy;
      return{p:V(hx*g,hy*g+.1,-.35),r:[dx,dy,0],u:[hx,hy,0],s:.035,c:C(ROSE,PINK,rnd()),a:.55}}
    const E=rnd()<.45,q=(E?ed:pt)[(rnd()*(E?ed:pt).length)|0];
    let gx=0,gy=0;if(E)for(let j=0;j<12;j++){const w=j/12*TAU,X=Math.cos(w),Y=Math.sin(w);if(on(q[0]+X*7,q[1]+Y*7)){gx+=X;gy+=Y}}
    return{p:V((q[0]-600)*S,(250-q[1])*S+.1,gs()*.03),r:E&&(gx||gy)?[-gy,-gx,0]:[1,0,0],u:E&&(gx||gy)?[gx,-gy,0]:[0,1,0],s:(E?.0095:.013)*nameHalf/1.1,c:E?C(WHITE,PINK,.15):C(PINK,GOLD,(q[0]/1200)*.55),a:E?.9:.6}})}

/* ── WebGL ── */
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}return{p,u}};
const PW=prog(`
layout(location=0)in vec2 q;layout(location=1)in vec4 ap;layout(location=2)in vec4 ar;layout(location=3)in vec4 au;layout(location=4)in vec4 ac;
layout(location=5)in vec4 bp;layout(location=6)in vec4 br;layout(location=7)in vec4 bu;layout(location=8)in vec4 bc;
layout(location=9)in vec4 rect;layout(location=10)in vec4 seed;layout(location=11)in float asp;
uniform mat3 MA,MB;uniform vec3 cam;uniform vec2 proj,rev,cull,sway;uniform float e,sw,time,beat,intro;uniform vec2 expo;
out vec2 uv;out vec4 col;
vec3 swy(vec3 p,float s){float h=max(0.,p.y+1.1);p.x+=s*h*h*.014*sin(time*1.3+p.y*.8);p.z+=s*h*h*.01*cos(time*1.1);return p;}
float rv(float k,float r){return k<.5?1.:smoothstep(k-.3,k+.4,r)*(1.+2.5*exp(-max(0.,r-k)*.7));}
void main(){
 float d=seed.x*.45,x=clamp((e-d)/.55,0.,1.);x=x*x*x*(x*(x*6.-15.)+10.);
 vec3 a=MA*swy(ap.xyz,sway.x),b=MB*swy(bp.xyz,sway.y);
 vec3 ra=MA*ar.xyz,rb=MB*br.xyz,ua=MA*au.xyz,ub=MB*bu.xyz;
 float fa=mix(1.,smoothstep(-.25,.45,cross(ra,ua).z),cull.x),fb=mix(1.,smoothstep(-.25,.45,cross(rb,ub).z),cull.y);
 vec3 p=mix(a,b,x);float m=sin(3.14159*x)*sw;
 float w=m*(1.2+seed.y*1.6),c=cos(w),s=sin(w);p.xz=mat2(c,-s,s,c)*p.xz;
 p+=m*(seed.yzw-.5)*vec3(1.5,1.3,1.5);p*=1.+m*.35;
 p+=.006*sin(time*vec3(1.1,1.3,.9)*(1.+seed.y)+seed.xyz*40.);
 vec3 r=normalize(mix(ra,rb,x)+1e-4),u=normalize(mix(ua,ub,x)+vec3(0,2e-4,0));u=normalize(u-r*dot(u,r)+vec3(0,1e-5,0));
 float z=mix(ap.w,bp.w,x)*(1.+beat*.12)*intro;
 vec2 k=q;if(cross(r,u).z<0.)k.x=-k.x;
 vec3 P=p+r*q.x*z*.5*asp+u*q.y*z*.5-cam;
 float D=-P.z;gl_Position=vec4(P.x*proj.x,P.y*proj.y,D*.9,D);
 uv=rect.xy+vec2(k.x*.5+.5,.5-k.y*.5)*rect.zw;
 col=mix(vec4(ac.rgb,ac.a*fa*rv(ar.w,rev.x)),vec4(bc.rgb,bc.a*fb*rv(br.w,rev.y)),x);
 col.rgb=mix(col.rgb,vec3(1.,.6,.8),m*.35);
 float tw=.8+.35*sin(time*2.2*(.5+seed.z)+seed.w*50.);
 col.a*=mix(expo.x,expo.y,x)*tw*(1.+beat*.45)*smoothstep(.25,1.1,D)*clamp(1.35-(D-(cam.z-1.))*.17,.15,1.2);
}`,`in vec2 uv;in vec4 col;uniform sampler2D tex;out vec4 o;void main(){float a=texture(tex,uv,-.6).r;o=vec4(col.rgb*col.a*a,1.);}`);
const FS=`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0,1);}`;
const PB=prog(FS,`in vec2 v;uniform sampler2D tex;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(tex,v).rgb*.227;
c+=(texture(tex,v+d*1.385).rgb+texture(tex,v-d*1.385).rgb)*.316;c+=(texture(tex,v+d*3.231).rgb+texture(tex,v-d*3.231).rgb)*.0703;o=vec4(c,1.);}`);
const PC=prog(FS,`in vec2 v;uniform sampler2D s,b1,b2,b3;uniform vec3 bg;uniform vec2 res;uniform float time,beat,flash,wave;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 c=(v-vec2(.5,.54))*res/min(res.x,res.y);float r=length(c);
 vec2 off=normalize(c+1e-5)*exp(-pow((r-wave*1.5)*9.,2.))*.018*step(.001,wave)*(1.-min(wave,1.));vec2 q=v-off;vec2 ca=(v-.5)*.0009*(1.+beat*2.);
 vec3 k=vec3(texture(s,q+ca).r,texture(s,q).g,texture(s,q-ca).b);
 k+=texture(b1,q).rgb*.35+texture(b2,q).rgb*.4+texture(b3,q).rgb*(.55+beat*.35);
 k+=bg*exp(-r*r*2.2)*(1.+beat*.35)+bg*.12;
 vec2 g=v*res/ (min(res.x,res.y)/70.),id=floor(g);float st=h(id);if(st>.965){vec2 f=fract(g)-.5-vec2(h(id+3.)-.5,h(id+7.)-.5)*.6;k+=vec3(.8,.75,1.)*exp(-dot(f,f)*260.)*(.4+.4*sin(time*2.+st*900.));}
 k+=vec3(1.,.55,.72)*flash;float mx=max(k.r,max(k.g,k.b))+1e-5;k*=(1.-exp(-mx*1.3))/mx;k=mix(k,vec3(1.),.75*smoothstep(1.6,7.,mx));k*=1.-.35*smoothstep(.5,1.35,r);k+=(h(v*res+fract(time)*61.)-.5)*.022;o=vec4(k,1.);}`);
gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
let T={},hdr=true;
const target=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,hdr?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,hdr?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  if(hdr&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){hdr=false;gl.deleteTexture(t);gl.deleteFramebuffer(f);return target(w,h)}
  return{t,f,w,h}};
let W=1,H=1,q=1,camZ=5;
function size(){const d=Math.min(devicePixelRatio||1,mobile?2:1.75)*q;W=Math.max(2,innerWidth*d|0);H=Math.max(2,innerHeight*d|0);cv.width=W;cv.height=H;
  for(const k in T){gl.deleteTexture(T[k].t);gl.deleteFramebuffer(T[k].f)}T={s:target(W,H)};
  [[1,3],[2,8],[3,20]].forEach(([i,s])=>{const w=Math.max(2,W/s|0),h=Math.max(2,H/s|0);T['a'+i]=target(w,h);T['b'+i]=target(w,h)});
  const as=W/H,fh=Math.max(1.85,1.27/as);camZ=fh/Math.tan(.36);
  const nh=clamp(fh*as*.86,1.05,2.3);if(Math.abs(nh-nameHalf)>.05&&SH[6]){nameHalf=nh;upload(6,name())}else if(!SH[6])nameHalf=nh}
const SH=[],GEN=[galaxy,globe,cypress,()=>rose(.0),()=>rose(1),hearto,name];
const upload=(i,d)=>{SH[i]=SH[i]||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,SH[i]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW)};
let vao,texA;
function build(){
  LAND=Uint8Array.from(atob(LAND64),c=>c.charCodeAt(0));
  const a=atlas();texA=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texA);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,a);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  GEN.forEach((g,i)=>upload(i,g()));
  vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const b=(d,l,n,st,of,dv)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);gl.vertexAttribDivisor(l,dv)};
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);b(0,0,2,8,0,0);
  const m=new Float32Array(N*9);for(let i=0;i<N;i++)m.set([...rects[i%rects.length].slice(0,4),rnd(),rnd(),rnd(),rnd(),rects[i%rects.length][4]],i*9);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,m,gl.STATIC_DRAW);b(0,9,4,36,0,1);b(0,10,4,36,16,1);b(0,11,1,36,32,1);
}
const bindShape=(s,base)=>{gl.bindBuffer(gl.ARRAY_BUFFER,SH[s]);for(let i=0;i<4;i++){gl.enableVertexAttribArray(base+i);gl.vertexAttribPointer(base+i,4,gl.FLOAT,false,F*4,i*16);gl.vertexAttribDivisor(base+i,1)}};

/* ── ssenariy (zarblarda) ── */
const KEYS=[[0,0,1,0],[1,6.5,3.5,1],[2,31.5,4,1],[3,43.5,3.5,.9],[4,47,6,0],[5,54.5,3.2,1],[6,61.5,4,.9]]; // shakl, boshlanish, davomiylik, girdob
const EXPO=[.62,.7,.36,.4,.8,.5,.55];
const BG=[[.2,.04,.3],[.06,.05,.24],[.02,.15,.14],[.2,.02,.12],[.27,.02,.13],[.4,.01,.1],[.3,.03,.16]];
const langBeat=[];for(let i=0;i<100;i++)langBeat[i]=i<6?12+i:i<14?18+(i-6)*.5:i<99?22+(i-14)*6/85:28;
const langAt=b=>{let i=-1;while(i<99&&langBeat[i+1]<=b)i++;return i};
const lonK=[];{let p=170;LANGS.forEach((l,i)=>{let o=l[3];while(o>p+200)o-=360;while(o<p-200)o+=360;if(i<99&&i>0)while(o>p+20)o-=360;p=o;lonK[i]=o});}
const lonRaw=b=>{if(b<12)return lonK[0]+(12-b)*9;let i=langAt(b);if(i>=99)return lonK[99];const f=ss(0,1,(b-langBeat[i])/(langBeat[i+1]-langBeat[i]));return mix(lonK[i],lonK[i+1],f)};
const lonAt=b=>{let s=0;for(let k=-6;k<=6;k++)s+=lonRaw(b+k*.1);return s/13};
const revAt=b=>{const i=langAt(b);return i<0?0:i>=99?120:i+1+(b-langBeat[i])/(langBeat[i+1]-langBeat[i])};
const mat=(yaw,pit,s=1)=>{const c=Math.cos(yaw),d=Math.sin(yaw),e=Math.cos(pit),f=Math.sin(pit);return[c*s,f*d*s,-e*d*s,0,e*s,f*s,d*s,-f*c*s,e*c*s]};
let dragX=0,dragY=0,velX=0,free=false,fShape=6,fFrom=6,fStart=-99;
function model(s,b,t,bt){const y=dragX,p=dragY,R=Math.PI/180;switch(s){
  case 0:return mat(t*.22+y,.62+Math.sin(t*.2)*.1+p,1);
  case 1:{const z=ss(27,30,b);const lo=free?-t*14:lonAt(b);return mat(-lo*R+y,free?.35+p:mix(.3,.62,z)+p,1.02+(free?0:z*.42)+bt*.015)}
  case 2:return mat(t*.35+y,.13+p,.88);
  case 3:case 4:return mat(t*.3+y,mix(.2,.52,free?1:ss(46.5,53,b))+p,.91);
  case 5:return mat(Math.sin(t*.9)*.38+y,Math.sin(t*.6)*.08+p,1+bt*.13);
  default:return mat(Math.sin(t*.7)*.2+y,Math.sin(t*.5)*.07+p,1+bt*.025)}}

/* ── yozuvlar ── */
const CAPS=[[1,6.5,'Dunyoda <b>7000</b> dan ortiq til bor'],[7.5,11.6,'Men bitta gapni <b>100</b> tilda o‘rgandim'],
[33.5,37.8,'Bilasanmi, ismingda bir daraxt yashaydi'],[38.2,43.4,'<b>Sarv</b> — nozik, tik va to‘rt fasl yashil'],[45,48.8,'<b>Noz</b> esa…'],[49.2,54.2,'gulning shoshmasdan ochilishi'],
[56,58.6,'100 ta til'],[58.8,61.6,'bitta yurak'],[65.5,1e9,'<em>Men seni sevaman</em>']];
const cap=$('#cap'),lang=$('#lang'),lw=$('#lang .w'),ln=$('#lang .n'),cnt=$('#cnt'),bar=$('#bar');let cI=-2,lI=-2;
function texts(b){let i=CAPS.findIndex(c=>b>=c[0]&&b<c[1]);if(free&&fShape!=6)i=-1;
  if(i!==cI){cI=i;if(i>=0)cap.innerHTML=CAPS[i][2]}
  let o=0,y=0;if(i>=0){const a=ss(0,1,b-CAPS[i][0]),z=ss(0,.7,CAPS[i][1]-b);o=a*z;y=(1-a)*18-(1-z)*14}
  cap.style.opacity=o;cap.style.transform=`translateY(${y}px)`;cap.style.filter=o<1?`blur(${(1-o)*9}px)`:'none';
  const l=free?-1:langAt(b),show=l>=0&&b<31.6;lang.style.opacity=show?ss(0,.8,31.6-b):0;cnt.style.opacity=show?ss(0,.8,31.6-b):0;
  if(show){if(l!==lI){lI=l;lw.textContent=LANGS[l][0];ln.textContent=LANGS[l][1];cnt.textContent=(l+1)+' / 100';lang.classList.toggle('uz',l===99)}
    const p=Math.exp(-(b-langBeat[l])*5),k=l===99?.5:l<14?.16:.04;lw.style.transform=`scale(${1+p*k})`}
  bar.style.transform=`scaleX(${free?0:clamp(b/72)})`}

/* ── kadr ── */
function pass(p,to,binds,set){gl.useProgram(p.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:W,to?to.h:H);
  binds.forEach(([n,t],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.uniform1i(p.u[n],i)});set&&set(p.u);gl.drawArrays(gl.TRIANGLES,0,3)}
function render(t,gate){
  const b=t/BEAT;let bt=gate?.2*Math.pow(Math.max(0,Math.sin(t*2.4)),4):Math.exp(-(((b%1)+1)%1)*4.2);
  let A=0,B=0,e=0,sw=0,since=9;
  if(gate){A=B=0}else if(free){A=fFrom;B=fShape;e=clamp((t-fStart)/2.2);sw=1;since=(t-fStart)/BEAT}
  else{let i=0;while(i<KEYS.length-1&&b>=KEYS[i+1][1])i++;B=KEYS[i][0];A=i?KEYS[i-1][0]:B;e=i?clamp((b-KEYS[i][1])/KEYS[i][2]):1;sw=KEYS[i][3];since=i&&sw?b-KEYS[i][1]-.5:9}
  const u=PW.u;gl.bindFramebuffer(gl.FRAMEBUFFER,T.s.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(PW.p);gl.bindVertexArray(vao);bindShape(A,1);bindShape(B,5);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texA);gl.uniform1i(u.tex,0);
  gl.uniformMatrix3fv(u.MA,false,model(A,b,t,bt));gl.uniformMatrix3fv(u.MB,false,model(B,b,t,bt));
  const z0=gate?0:(1-ss(0,6,b))*1.6*(free?0:1),as=W/H;
  gl.uniform3f(u.cam,0,-.16*(as<1?1.6:1),camZ-(gate?1.6:z0)-bt*.05);gl.uniform2f(u.proj,1/Math.tan(.36)/as,1/Math.tan(.36));
  const rv=free?120:revAt(b);gl.uniform2f(u.rev,A==1?rv:120,B==1?rv:120);gl.uniform2f(u.cull,A==1?1:0,B==1?1:0);gl.uniform2f(u.sway,A==2?1:0,B==2?1:0);
  gl.uniform1f(u.e,e);gl.uniform1f(u.sw,sw);gl.uniform1f(u.time,t);gl.uniform1f(u.beat,bt);gl.uniform1f(u.intro,1);gl.uniform2f(u.expo,EXPO[A],EXPO[B]);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N);gl.disable(gl.BLEND);
  let src=T.s;for(const i of[1,2,3]){const a=T['a'+i],c=T['b'+i];pass(PB,c,[['tex',src]],u=>gl.uniform2f(u.d,1/a.w,0));pass(PB,a,[['tex',c]],u=>gl.uniform2f(u.d,0,1/a.h));src=a}
  const k=ss(0,1,e),g=[0,1,2].map(i=>mix(BG[A][i],BG[B][i],k)),uzF=!free&&!gate&&b>=28?b-28:9,w=since>0&&since<3?since/3:uzF<2.5?uzF/2.5:0;
  const fl=(since>0?Math.exp(-since*3.2)*.16:0)+Math.exp(-uzF*3)*.2;
  pass(PC,null,[['s',T.s],['b1',T.a1],['b2',T.a2],['b3',T.a3]],u=>{gl.uniform3fv(u.bg,g);gl.uniform2f(u.res,W,H);gl.uniform1f(u.time,t);gl.uniform1f(u.beat,bt);gl.uniform1f(u.flash,fl);gl.uniform1f(u.wave,w)});
}

/* ── ovoz va soat ── */
let ac,srcN,t0=0,running=false,fallback=0,pAcc=0;
const song=()=>Uint8Array.from(atob(SONG64),c=>c.charCodeAt(0)).buffer;
const now=()=>ac&&srcN?ac.currentTime-t0:(performance.now()-fallback)/1000;
async function start(){
  if(running||start.busy)return;start.busy=1;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  try{const AC=window.AudioContext||window.webkitAudioContext;ac=ac||new AC();const r=ac.resume();const buf=await new Promise((y,n)=>{const p=ac.decodeAudioData(song(),y,n);p&&p.catch&&p.catch(n)});await r;play(buf);start.buf=buf}
  catch(e){srcN=null;fallback=performance.now()}
  running=true;document.body.classList.add('on')}
function play(buf){if(srcN)try{srcN.stop()}catch(e){}srcN=ac.createBufferSource();srcN.buffer=buf;srcN.loop=true;srcN.loopEnd=Math.min(buf.duration,END);srcN.connect(ac.destination);t0=ac.currentTime+.06;srcN.start(t0)}
function replay(){free=false;dragX=dragY=velX=0;document.body.classList.remove('free');if(start.buf)play(start.buf);else fallback=performance.now()}
document.addEventListener('visibilitychange',()=>{if(ac&&running)document.hidden?ac.suspend():ac.resume();else if(document.hidden)pAcc=performance.now();else if(running)fallback+=performance.now()-pAcc});

/* ── boshqaruv ── */
let down=null,moved=0;
$('#gate').addEventListener('click',start);
$('#again').addEventListener('click',e=>{e.stopPropagation();replay()});
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];moved=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!down)return;const x=e.clientX-down[0],y=e.clientY-down[1];moved+=Math.abs(x)+Math.abs(y);dragX+=x*.007;velX=x*.007;dragY=clamp(dragY+y*.004,-.7,.7);down=[e.clientX,e.clientY]});
const up=()=>{if(down&&moved<8&&free&&now()-fStart>1.6){const o=[6,1,2,4,5];fFrom=fShape;fShape=o[(o.indexOf(fShape)+1)%5];fStart=now()}down=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>down=null);

let last=0,slow=0,fr=0;
function loop(p){requestAnimationFrame(loop);const dt=Math.min(.1,(p-last)/1000);last=p;
  if(!down){dragX+=velX;velX*=.94;if(!free){dragX*=.97}dragY*=.96}
  if(!running){render(p/1000,true);return}
  const t=Math.max(0,now());if(!free&&t>=END){free=true;fFrom=fShape=6;fStart=t-9;document.body.classList.add('free')}
  // sekin telefonda sifatni o'zi pasaytiradi
  fr++;if(dt>.028)slow++;if(fr>=90){if(slow>45&&q>.5){q*=.8;size()}fr=slow=0}
  render(t);texts(t/BEAT)}

async function init(){
  try{await Promise.all([document.fonts.load('600 40px Manrope','Aa'),document.fonts.load('italic 600 40px Fraunces','Sarvinoz')])}catch(e){}
  size();build();addEventListener('resize',size);document.body.classList.add('ready');
  if(REC){document.body.classList.add('on','rec');window.seek=t=>{render(t);texts(t/BEAT);gl.finish()};window.gateShot=t=>{document.body.classList.remove('on');render(t,true)};window.freeShot=(s,t)=>{free=true;fFrom=fShape=s;fStart=t-9;render(t);texts(t/BEAT);document.body.classList.add('free')};window.READY=1}
  else requestAnimationFrame(loop)}
init().catch(e=>{console.error(e);window.ERR=String(e)});
})();
