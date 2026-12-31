// Graphic layers are generated at display resolution. All angular quantities use theta_E.
const tau = 2*Math.PI;
const serif = 'Archivo,Plex,Arial,sans-serif';
function makeSurface(w,h,d=1){
 const c=document.createElement('canvas');c.width=Math.round(w*d);c.height=Math.round(h*d);
 const ctx=c.getContext('2d');ctx.scale(d,d);return ctx;
}
function frame(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,window.devicePixelRatio||1);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return {g,w,h,d};
}
function disk(g,x,y,r,fill){g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=fill;g.fill()}
function line(g,x,y,X,Y,color,size=1){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=color;g.lineWidth=size;g.stroke()}
function glow(g,x,y,r,rgb,a){
 const grad=g.createRadialGradient(x,y,0,x,y,r);
 for(const [t,f] of [[0,1],[.13,.7],[.35,.24],[.65,.065],[1,0]])grad.addColorStop(t,'rgba('+rgb+','+(f*a)+')');
 disk(g,x,y,r,grad);
}
function rand(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
const rand0=rand(211), table=Array.from({length:65536},rand0);
function noise(x,y){
 let ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy;
 u=u*u*(3-2*u);v=v*v*(3-2*v);
 let i=(iy*256+ix)&65535;
 return (1-v)*((1-u)*table[i]+u*table[(i+1)&65535])+v*((1-u)*table[(i+256)&65535]+u*table[(i+257)&65535])
}
function cloud(x,y){
 let a=0,b=.51;
 for(let i=0;i<6;i++){a+=b*noise(x,y);let nx=x*1.64-y*1.21+2;y=x*1.21+y*1.64-4;x=nx;b*=.5}
 return a
}
// Repeatable star field. The inset has a separate, fixed distribution.
const skies={};
function backdrop({g,w,h,d},inset=false){
 let key=inset?'inset':'main',old=skies[key];
 if(!old||old.w!==w||old.h!==h||old.d!==d){
  const b=makeSurface(w,h,d),rng=rand(inset?77:150);
  const nx=Math.ceil(w/2),ny=Math.ceil(h/2),n=makeSurface(nx,ny),pixels=n.createImageData(nx,ny);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const x=i/nx,y=j/ny,v=cloud(4*x+8,3*y+5),r=cloud(10*x+v,7*y+v);
   const dust=Math.exp(-Math.pow((y+.7*x-.86+v*.34)*3,2))*Math.pow(r,3)*4+v*.2;
   const a=4*(i+j*nx),f=inset?.45:.56;
   pixels.data.set([4+f*dust*14,8+f*dust*24,16+f*dust*45,255],a)
  }
  n.putImageData(pixels,0,0);b.drawImage(n.canvas,0,0,w,h);
  for(let k=0;k<w*h/(inset?145:175);k++){
   let x=rng()*w,y=rng()*h,r=rng()**6;
   if(inset&&Math.hypot(x-w/2,y-h/2)<22)continue;
   let col=rng()<.18?'255,206,157':'197,218,255';
   if(r>.65)glow(b,x,y,(inset?6:4)*r,col,.4*r);
   disk(b,x,y,.19+(inset?1.17:.83)*r,'rgba('+col+','+(.27+.61*rng())+')')
  }
  old=skies[key]={w,h,d,c:b.canvas};
 }
 g.drawImage(old.c,0,0,w,h)
}
function sphere(kind){
 const s=204,b=makeSurface(s,s),img=b.createImageData(s,s);
 for(let i=0;i<s;i++)for(let j=0;j<s;j++){
  let x=(i+.5)*2/s-1,y=(j+.5)*2/s-1,z2=1-x*x-y*y;
  if(z2<0)continue;
  const z=Math.sqrt(z2),u=Math.atan2(x,z),v=Math.asin(y),k=(j*s+i)*4;
  let a=cloud(u*3.2+15,v*3.2+30),n=cloud(16*u,16*v);
  let rgb;
  if(kind==='earth'){
   let light=Math.min(1,Math.max(.025,-.86*x-.18*y+.27*z+.055)),edge=(1-z)**4;
   let land=cloud(2.1*u+1+n*.36,2.4*v+1)>.53;
   let mist=Math.max(0,(cloud(u*3+2,v*7+2+a*2)-.42)*2.6);
   let base=land?[65+a*83,94+a*80,70+n*63]:[18,71+z*47,148+z*61];
   rgb=base.map((col,l)=>7+light**.64*(col+(245-col)*mist)+[76,164,218][l]*edge*(light+.15)+l*6)
  }else{
   let lum=(.58+.42*Math.pow(z,.65))*(.55+.52*a+.47*n);
   rgb=kind==='source'?[320*lum,215*lum,95*lum**2]:[185*lum,228*lum,300*lum];
  }
  img.data.set([...rgb,255],k)
 }
 b.putImageData(img,0,0);return b.canvas
}
const globes={source:sphere('source'),lens:sphere('lens'),earth:sphere('earth')};
function orb(g,x,y,r,type){
 let rgb=type==='source'?'255,157,55':'101,173,255';
 g.save();g.globalCompositeOperation='lighter';
 if(type!=='earth'){
  glow(g,x,y,r*5.2,rgb,.52);glow(g,x,y,r*2.15,rgb,.85);
  let rng=rand(227);
  for(let j=0;j<320;j++){
   let a=rng()*tau,u=Math.cos(a),v=Math.sin(a),k=r*(1.02+.48*rng()**4);
   line(g,x+r*u,y+r*v,x+k*u,y+k*v,'rgba('+rgb+',.13)',.6)
  }
 }else glow(g,x,y,r*1.75,rgb,.55);
 g.restore();g.save();g.shadowBlur=type==='earth'?5:11;g.shadowColor='rgb('+rgb+')';
 g.drawImage(globes[type],x-r,y-r,2*r,2*r);g.restore()
}
function label(g,s,x,y,color,size=17,align='center'){
 g.save();g.font=size+'px '+serif;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.shadowColor='#000';g.shadowBlur=5;g.fillText(s,x,y);g.restore()
}
function grid(g,x,y,R,w,h,depth=1){
 g.save();g.beginPath();
 let step=Math.max(13,R*.26);
 // A qualitative projection, not physical coordinates.
 for(let axis=0;axis<2;axis++)for(let m=-17;m<=17;m++){
  for(let n=-82;n<=82;n++){
   let p=(axis?m:n/5)*step,q=(axis?n/5:m)*step;
   let r=Math.hypot(p,q)/R,k=1-.34*Math.exp(-.68*r*r);
   let X=x+p*k+.27*q*k,Y=y+q*k*.49+R*depth*(.78*Math.exp(-.84*r*r)-.19);
   if(n===-82)g.moveTo(X,Y);else g.lineTo(X,Y)
  }
 }
 let grad=g.createRadialGradient(x,y,0,x,y,R*3.3);
 grad.addColorStop(0,'#82bcffa0');grad.addColorStop(.45,'#629deb4f');grad.addColorStop(1,'#477abd00');
 g.strokeStyle=grad;g.lineWidth=.8;g.stroke();g.restore()
}
// The overlay has its own clock: changing the observation date never reverses light.
const lightLayer=document.getElementById('lightLayer');
const toggleLight=document.getElementById('toggleLight');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
let flowing=!reduceMotion.matches,lightTime=0,lastFrame=0,lightRequest=0;
let paths=[],lightContext=null,sourceEdge=0,earthEdge=0;

function trace(g,x0,y0,x1,y1,bow,weight,offset,spacing,miss=false){
 // Same source and observer for both bundles. Constant arc-length sampling
 // avoids the appearance that photons speed up when the path bends.
 const coords=[],lengths=[0],soft=.125,den=Math.hypot(1,soft)-soft;
 let length=0;
 g.save();g.globalAlpha=weight;g.beginPath();
 for(let j=0;j<=120;j++){
  const z=j/120;
  const x=x0+(x1-x0)*z,y=y0+(y1-y0)*z+bow*(Math.hypot(1,soft)-Math.hypot(2*z-1,soft))/den;
  if(j){
   length+=Math.hypot(x-coords[j-1][0],y-coords[j-1][1]);
   lengths.push(length);
  }
  coords.push([x,y]);g.lineTo(x,y)
 }
 g.strokeStyle='#ffb64750';g.lineWidth=3;g.shadowBlur=6;g.shadowColor='#ffb744';g.stroke();
 g.shadowBlur=0;g.lineWidth=1.35;g.strokeStyle='#ffd172';g.stroke();g.restore();
 paths.push({coords,lengths,length,weight,offset,spacing,miss})
}
function paintLight(){
 if(!lightContext||!paths.length)return;
 const {g,w,h}=lightContext;g.clearRect(0,0,w,h);
 const radius=Math.max(2.3,Math.min(3.8,w*.0049));
 g.save();
 for(const p of paths){
  const speed=Math.max(68,Math.min(155,(earthEdge-sourceEdge)/4.1));
  const spacing=p.spacing*speed;
  const first=((lightTime+p.offset)%p.spacing)*speed;
  let j=1;
  for(let distance=first;distance<p.length;distance+=spacing){
   while(j<120&&p.lengths[j]<distance)j++;
   const t=(distance-p.lengths[j-1])/(p.lengths[j]-p.lengths[j-1]);
   const [x0,y0]=p.coords[j-1],[x1,y1]=p.coords[j];
   const x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;
   const alpha=Math.min(1,(x-sourceEdge)/10,((p.miss?w:earthEdge)-x)/10);
   if(alpha<=0)continue;
   g.globalAlpha=alpha*p.weight;
   glow(g,x,y,4.3*radius,'255,191,51',.9);
   disk(g,x,y,radius,'#ffbf37');
   disk(g,x,y,radius*.72,'#fff4ae')
  }
 }
 g.restore()
}
function tickLight(now){
 lightRequest=0;
 if(!flowing||!paths.length||document.hidden)return;
 const dt=lastFrame?Math.min(60,now-lastFrame):0;
 if(!lastFrame||dt>=1000/45){
  lightTime+=dt*.001;lastFrame=now;
  paintLight()
 }
 lightRequest=requestAnimationFrame(tickLight)
}
function syncLight(){
 const show=paths.length>0;
 toggleLight.hidden=lightLayer.hidden=!show;
 if(!show||!flowing||document.hidden){
  cancelAnimationFrame(lightRequest);lightRequest=0;lastFrame=0
 }else if(!lightRequest)lightRequest=requestAnimationFrame(tickLight);
 if(show)paintLight()
}
function photonToggle(enabled){
 flowing=enabled;
 const action=enabled?(tr(246)):(tr(247));
 toggleLight.title=action;toggleLight.setAttribute('aria-label',action);
 document.getElementById('photonIcon').setAttribute('href',enabled?'#pause':'#play');
 syncLight()
}
toggleLight.onclick=()=>photonToggle(!flowing);
reduceMotion.addEventListener('change',e=>photonToggle(!e.matches));
document.addEventListener('visibilitychange',syncLight);
photonToggle(flowing);
function sideView(f,s){
 const {g,w,h}=f,y=h*.455,x=Math.max(47,w*.115),end=w-x,compact=w<520;
 lightLayer.hidden=false;lightContext=frame(lightLayer);
 const half=(end-x)/2,mid=x+half;
 // The projected source is at -u relative to the lens. The image
 // positions solve d - 1/d = u. Scale both roots together to fit.
 const outer=(s.u+Math.hypot(s.u,2))/2;
 const R=Math.min(w*.133,h*.217)/outer;
 const offset=s.u*R,lensY=y+offset,dy=outer*R;
 const r=Math.min(25,w*.033,h*.078);
 const progress=bending===null?1:Math.max(0,Math.min(1,(bending-.14)/.55));
 const grow=s.on?progress*progress*(3-2*progress):0;
 const width=Math.min(R*.18,.37*R/outer,18);
 const radius=Math.min(r*.79,.54*R/outer);
 sourceEdge=x+r*.9;earthEdge=end-r*.9;
 if(grow){
  g.save();g.globalAlpha=grow*.87;grid(g,mid,lensY,Math.max(R,26),w,h,(s.depth||1)*grow);g.restore();
  g.setLineDash([4,6]);line(g,x,y,end,y,'#b7c5df61');g.setLineDash([]);
 }
 if(grow<1)trace(g,x,y,end,y,0,1-grow,.04,1.1);
 for(const sign of [-1,1]){
  const component=(s.A-sign)/2;
  const strength=Math.min(1,.11+.89*Math.sqrt(component)),bow=sign<0?-R/outer:dy;
  for(let j=-1;j<=1;j++){
   const shift=j*Math.min(width*.33,r*.22),soft=.125,crest=bow+j*width;
   const slope=(2*crest/(Math.hypot(1,soft)*(Math.hypot(1,soft)-soft))-.75*shift)/(end-x);
   const phase=.27*(j+1)+(sign>0?.12:0);
   // Interpolate the bend during the construction, starting at the incident tangent.
   const straightEnd=y+shift+(end-x)*slope;
   const finalEnd=y+shift*.25;
   const landing=straightEnd+(finalEnd-straightEnd)*grow;
   const weight=.56*(1-grow)+grow*strength*(j===0?1:.65);
   const spacing=1/(.82+.25*Math.log1p(component));
   trace(g,x,y+shift,end,landing,crest*grow,weight,phase,spacing,Math.abs(landing-y)>r);
   if(grow<1&&Math.abs(landing-y)>r){
    line(g,end,landing,w,landing+(w-end)*slope*(1-2*grow),'#f1c06e87')
   }
  }
 }
 if(grow){
  g.save();g.globalAlpha=grow;
  orb(g,mid,lensY,Math.max(2.7,radius),'lens');g.restore()
 }
 orb(g,x,y,r,'source');orb(g,end,y,r*.98,'earth');
 const font=compact?13:Math.min(17,Math.max(14,w*.021));
 function name(str,X,Y,at,color){
  let sign=at<Y?-1:1;line(g,X,Y,X,at-sign*13,color+'93');disk(g,X,Y,1.65,color);
  label(g,str,X,at,color,font)
 }
 name((tr(248)),x,y-r-8,y-r-(compact?31:40),'#ffda98');
 name((tr(249)),end,y-r-8,y-r-(compact?31:40),'#e5eeff');
 if(grow>.15)name((tr(250)),mid,y+dy+width+6,Math.min(h-13,y+dy+width+34),'#accfff')
}
function skyView(f,s){
 const {g,w,h}=f,W=w*.5,H=h*.5;
 // Fit the entire trajectory, so the Einstein circle does not pulsate during playback.
 const maxX=(span+Math.abs(s.z))/s.e;
 const k=Math.min((w-42)/(2*Math.hypot(maxX,1.7)),(h-58)/3.4);
 const sx=W+k*s.x,sy=H-k*s.a;
 g.save();g.setLineDash([5,6]);line(g,0,sy,w,sy,'#dbad707a');g.restore();
 if(s.on){
  g.save();g.strokeStyle='#86bffcbb';g.setLineDash([4,4]);g.beginPath();g.arc(W,H,k,0,tau);g.stroke();g.restore();
  const angle=2.42;
  line(g,W,H,W+Math.cos(angle)*k,H+Math.sin(angle)*k,'#85b9efaf',1.1);
  label(g,'θE',W-.74*k-14,H+.7*k,'#b3dcff',14);
  const p1=(s.u+Math.hypot(s.u,2))/2,p2=-1/p1;
  const point=d=>[W+k*s.x*d/s.u,H-k*s.a*d/s.u];
  const [x1,y1]=point(p1),[x2,y2]=point(p2);
  line(g,x1,y1,x2,y2,'#e3b57464');
  orb(g,W,H,Math.min(6,k*.15),'lens');
  for(const [x,y,flux] of [[x1,y1,(s.A+1)/2],[x2,y2,(s.A-1)/2]]){
   const r=2+3*Math.pow(flux,.26);
   glow(g,x,y,r*4.5,'255,173,81',.96);disk(g,x,y,r,'#ffe3a8')
  }
 }
 g.beginPath();g.strokeStyle='#76f1d7';g.lineWidth=1.8;g.arc(sx,sy,6,0,tau);g.stroke();
 if(!s.on){glow(g,sx,sy,22,'255,183,85',.95);disk(g,sx,sy,5,'#ffdf99')}
 label(g,(tr(251)),W,17,'#87e7d9',w<430?12:14);
 label(g,s.on?(tr(252)):(tr(253)),W,h-15,'#ffdf99',w<430?12:14)
}
function drawScope(canvas,A){
 let f=frame(canvas);backdrop(f,true);
 const {g,w,h}=f,x=w/2,y=h/2,r=2.15*A**.34;
 g.save();g.globalCompositeOperation='lighter';glow(g,x,y,r*9,'255,181,91',.65);glow(g,x,y,r*3,'255,228,174',1);disk(g,x,y,r,'#fff3d6');g.restore();
 for(let i of [-1,1])for(let j of [-1,1]){
  line(g,x+19*i,y+19*j,x+19*i,y+12*j,'#edcc95');line(g,x+19*i,y+19*j,x+12*i,y+19*j,'#edcc95')
 }
}
function binaryScene(f,s){
 const {w,h,g}=f,k=Math.min(w/4.65,h/2.94),cx=w/2-.06*k,cy=h/2;
 const X=x=>cx+k*x,Y=y=>cy-k*y;
 const host=-s.sep*s.q/(1+s.q),p=s.sep+host;
 const a=s.alpha;
 const loc=t=>[X(t*Math.cos(a)-s.a*Math.sin(a)),Y(t*Math.sin(a)+s.a*Math.cos(a))];
 g.strokeStyle='#749ac588';g.lineWidth=1;g.beginPath();g.setLineDash([4,6]);g.arc(cx,cy,k,0,tau);g.stroke();g.setLineDash([]);
 line(g,X(host),cy,X(p),cy,'#688c9b77');
 const [sx,sy]=loc(-60/s.e),[ex,ey]=loc(60/s.e);
 line(g,sx,sy,ex,ey,'#ffd088cc',1.3);
 for(const [xs,ys] of binary.caustics[s.key.slice(0,2)]){
  g.beginPath();xs.forEach((x,i)=>g.lineTo(X(x),Y(ys[i])));g.closePath();
  g.strokeStyle='#71e9bc';g.lineWidth=2;g.stroke();
 }
 orb(g,X(host),cy,Math.min(7,k*.055),'lens');
 disk(g,X(p),cy,5,'#a0b8d4');disk(g,X(p)+1,cy-1,3,'#e7ecff');
 label(g,(tr(254)),X(host),cy+26,'#aad5ff',13);
 label(g,(tr(255)),Math.min(w-33,X(p)),cy-21,'#e3edff',13);
 let [x,y]=loc(s.x);glow(g,x,y,17,'255,190,82',.73);disk(g,x,y,4.4,'#ffcf86');
 label(g,(tr(248)),x,Math.max(12,y-20),'#ffdc9b',13);
 line(g,16,h-21,16+k,h-21,'#b0bdc9',1);label(g,'θE',20+k,h-21,'#ccd9ea',13,'left')
}
