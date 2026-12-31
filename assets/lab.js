const $=id=>document.getElementById(id);
const theory=[
 [(tr(115)),(tr(116)),
 (tr(117)),
 (tr(118))],
 [(tr(119)),(tr(120)),
 (tr(121)),
 (tr(122))],
 [(tr(123)),(tr(124)),
 (tr(125)),
 (tr(126))],
 [(tr(24)),(tr(127)),
 (tr(128)),
 (tr(129))],
 [(tr(130)),(tr(131)),
 (tr(132)),
 (tr(133))]
];
const practice=[
 [(tr(134)),(tr(135)),(tr(136)),(tr(137)),(tr(138))],
 [(tr(139)),(tr(140)),(tr(141)),(tr(142)),(tr(143))],
 [(tr(144)),(tr(145)),(tr(146)),(tr(147)),(tr(148))]
];
let mode=0,idx=0,front=false,playing=false,request,start,startDay,base;
theory.splice(3,0,[(tr(62)),(tr(149)),
(tr(150)),
(tr(151))]);
const pairLessons=[
 [(tr(152)),(tr(153)),(tr(154)),(tr(155))],
 [(tr(156)),(tr(157)),(tr(158)),(tr(159))],
 [(tr(160)),(tr(161)),(tr(162)),(tr(163))]
];
let difference=false,span=60,bending=null;
const fmt=(n,k=2)=>n.toFixed(k).replace('.',locale==='ru'?',':'.').replace('-','−');
const mag=u=>(u*u+2)/(u*Math.hypot(u,2));
const control=(s,t)=>mag(Math.hypot(s.a,(t-s.z)/s.e));
const at=(s,t)=>s.key?binary.curves[s.key][Math.round((t+60)*50)]:(s.on?control(s,t):1);
const physical=()=>mode===0&&idx===3;
function physicalValues(){
 const mass=+$('mass').value,ds=+$('ds').value,speed=+$('speed').value;
 $('dl').max=ds-.5;
 const dl=+$('dl').value;
 const theta=Math.sqrt(8.144*mass*(1/dl-1/ds)),r=theta*dl,e=r*149597870.7/speed/86400;
 return {mass,dl,ds,speed,theta,r,e}
}
function state(){
 let a=+$('u').value,e=+$('e').value,z=+$('z').value,t=+$('time').value,on=$('lens').checked;
 if(mode===2){
  const i=$('ratio').value,j=$('sep').value,k=$('angle').value,key=i+j+k;
  const curve=binary.curves[key],max=Math.max(...curve);
  return {key,q:binary.q[i],sep:binary.s[j],alpha:binary.angles[k],a:.09,e:41,z:0,t,on:true,x:t/41,max,A:curve[Math.round((t+60)*50)],peakTime:curve.indexOf(max)/50-60}
 }
 const v=physical()?physicalValues():null;
 if(v)e=v.e;
 const x=(t-z)/e,u=Math.hypot(x,a);
 return {a,e,z,t,on,x,u,A:on?mag(u):1,max:on?mag(a):1,depth:v?.mass?Math.sqrt(v.mass/.5):1,v,peakTime:z}
}
const plotBox=document.querySelector('.graph');
let hoverT=null;
function chartBounds(w,h){
 return {left:w<500?57:73,right:w-(w<500?18:28),top:17,bottom:h-49}
}
function graph(s,target=null){
 const {g,w,h}=target||frame($('chart'));
 if(w<120||h<75)return;
 const {left,right,bottom,top}=chartBounds(w,h),diff=s.key&&difference;
 const text=(str,x,y,color='#aabbd1',size=w<480?11:13,align='center')=>{
  g.fillStyle=color;g.font='450 '+size+'px '+serif;g.textBaseline='middle';g.textAlign=align;g.fillText(str,x,y)
 };
 const comparison=s.key||!s.on?{...s,key:null,on:true}:base;
 let highest=Math.max(mag(s.a),s.max,base?.max||1),lowest=1;
 if(diff){
  highest=0;lowest=0;
  for(let j=3000-span*50;j<=3000+span*50;j++){
   const d=binary.curves[s.key][j]-control(s,j/50-60);
   lowest=Math.min(lowest,d);highest=Math.max(highest,d)
  }
 }
 const raw=(highest-lowest)/Math.max(3,Math.min(7,Math.floor((bottom-top)/32)));
 const pow=10**Math.floor(Math.log10(raw)),step=pow*[1,1.5,2,2.5,4,5,10].find(p=>p*pow>=raw*.91);
 const low=diff?Math.floor(lowest/step)*step:1,high=highest+.085*(highest-lowest);
 const X=t=>left+(right-left)*(t+span)/(2*span);
 const Y=y=>bottom-(bottom-top)*(y-low)/(high-low);
 const ticks=span===15?5:(w<450?30:20);
 const shown=(obj,t)=>at(obj,t)-(diff?control(s,t):0);
 let decimals=0;while(Math.abs(Number(step.toFixed(decimals))-step)>1e-7&&decimals<6)decimals++;
 for(let t=-span;t<=span;t+=ticks){
  const x=X(t);
  line(g,x,top,x,bottom,t===0?'#34455a':'#213043');
  line(g,x,bottom,x,bottom+4,'#8293a9');
  text(fmt(t,0),x,bottom+15)
 }
 for(let j=0;j<=Math.floor((high-low)/step);j++){
  const a=low+j*step,y=Y(a);
  line(g,left,y,right,y,(diff&&Math.abs(a)<1e-7)||(!diff&&!j)?'#74869e':'#26364a');
  text(fmt(Math.abs(a)<1e-8?0:a,decimals),left-9,y,'#aabbd1',w<500?11:13,'right')
 }
 line(g,left,top,left,bottom,'#74869e');
 text((tr(164)),(left+right)/2,h-11,'#d5dfed',13);
 g.save();g.translate(w<500?10:17,(bottom+top)/2);g.rotate(-Math.PI/2);
 text(diff?(tr(165)):(tr(166)),0,0,'#d5dfed',w<500?12:13);g.restore();
 function curve(obj,ghost){
  const p=new Path2D(),count=obj.key?span*100:Math.max(1200,Math.ceil(right-left));
  for(let j=0;j<=count;j++){
   const t=j*(2*span)/count-span;p.lineTo(X(t),Y(shown(obj,t)))
  }
  g.save();g.lineJoin='round';g.lineCap='round';g.lineWidth=ghost?1.8:2.4;
  g.strokeStyle=ghost?'#9bb6da':'#63dfd2';
  if(ghost)g.setLineDash([6,5]);
  g.stroke(p);
  if(!ghost){
   const z=Y(diff?0:1);
   p.lineTo(right,z);p.lineTo(left,z);p.closePath();
   const fill=g.createLinearGradient(0,top,0,bottom);
   fill.addColorStop(0,'#57dfd334');fill.addColorStop(1,'#57dfd304');
   g.fillStyle=fill;g.fill(p)
  }
  g.restore()
 }
 if(comparison&&!diff)curve(comparison,true);
 curve(s,false);
 const guide=(t,active)=>{
  const val=shown(s,t),x=X(t),y=Y(val),c=active?'#ffcc7c':'#daeeff';
  g.save();g.setLineDash([3,4]);line(g,x,top,x,bottom,c+'bb');g.restore();
  disk(g,x,y,6,'#0b1421');disk(g,x,y,4.4,c);
  if(!target&&(hoverT!==null? !active : active)){
   const d=diff&&Math.abs(val)<.01?5:3;
   const a='t = '+fmt(t,s.key?2:1)+(" "+tr(167)),b=(diff?'ΔA = ':'A = ')+fmt(val,d);
   g.font='500 13px '+serif;
   const wide=Math.ceil(Math.max(g.measureText(a).width,g.measureText(b).width))+24;
   const l=x+wide+16>right?x-wide-13:x+13,topy=Math.min(bottom-49,Math.max(top,y-21));
   g.fillStyle='#142337f5';g.strokeStyle='#3c536b';g.lineWidth=1;g.fillRect(l,topy,wide,49);g.strokeRect(l+.5,topy+.5,wide-1,48);
   text(a,l+11,topy+14,'#d4deeb',13,'left');text(b,l+11,topy+34,c,13,'left')
  }
 };
 guide(s.t,true);if(!target&&hoverT!==null)guide(hoverT,false)
}
function setView(isFront){
 front=isFront;
 $('side').setAttribute('aria-pressed',!front);$('front').setAttribute('aria-pressed',front);
}
function draw(){
 paths=[];
 const s=state();const f=frame($('space'));backdrop(f);
 if(s.key)binaryScene(f,s);else if(front)skyView(f,s);else sideView(f,s);
 syncLight();
 drawScope($('field'),s.A);graph(s);
 document.querySelectorAll('input[type=range]').forEach(el=>el.style.setProperty('--pct',(el.value-el.min)*100/(el.max-el.min)+'%'));
 $('uo').textContent=fmt(s.a);$('eo').textContent=s.e+(" "+tr(168));$('zo').textContent=fmt(s.z,0)+(" "+tr(168));
 $('bend').hidden=mode!==0||idx!==1||!s.on||front;
 $('day').textContent=(tr(169)+" ")+fmt(s.t,Number.isInteger(s.t)?0:s.key?2:1);
 $('amp').textContent=fmt(s.A)+'×';$('peak').textContent=fmt(s.max)+'×';
 $('lensState').textContent=s.on?(tr(20)):(tr(170));
 document.querySelector('.peak').hidden=!!difference;
 $('chartTitle').textContent=difference?(tr(165)):(tr(24));
 $('delta').setAttribute('aria-pressed',difference);
 $('delta').textContent=difference?(tr(171)):(tr(26));
 $('key').textContent=difference?(tr(172)):s.key?(tr(173)):!s.on?(tr(174)):base?(tr(175)):(tr(176));
 if(s.key){
  $('ratioOut').textContent=String(s.q).replace('.',locale==='ru'?',':'.');$('sepOut').textContent=fmt(s.sep);
  $('angleOut').textContent=fmt(s.alpha,2)+(" "+tr(177));
  $('caption').innerHTML=(tr(178));
  $('space').setAttribute('aria-label',(tr(179)));
  $('signal').textContent=(tr(38)+" ")+fmt(control(s,s.t))+'× · ΔA = '+fmt(s.A-control(s,s.t),3);
 }else{
  if(s.v){
   const v=s.v;
   $('massOut').textContent=fmt(v.mass,1)+' M☉';$('dlOut').textContent=fmt(v.dl,1)+(" "+tr(180));$('dsOut').textContent=fmt(v.ds,1)+(" "+tr(180));$('speedOut').textContent=v.speed+(" "+tr(181));
   $('scales').textContent='θE = '+fmt(v.theta,3)+' mas · RE = '+fmt(v.r)+(" "+tr(182)+" ")+fmt(v.e,1)+(" "+tr(167));
  }
 $('caption').textContent=front?(s.on?(tr(183)):(tr(184))):(s.on?(tr(185)):(tr(186)));
 if(window.innerWidth<=990)$('caption').textContent=(tr(37)+" ")+fmt(s.A)+'× · '+(front?(s.on?(tr(187)):(tr(188))):(s.on?(tr(189)):(tr(190))));
 $('space').setAttribute('aria-label',s.on?(front?(tr(191)):(tr(192))):(tr(193)));
 $('signal').textContent=!s.on?(tr(194)):s.t===s.z?(tr(195)):s.t<s.z?(tr(196)):(tr(197));
 }
 $('sumLight').hidden=!!s.key;
 if(!s.key){
  const digits=s.A<1.01?4:3;
  $('sumLight').textContent=s.on?(tr(198))+fmt((s.A+1)/2,digits)+' + '+fmt((s.A-1)/2,digits)+' ≈ '+fmt(s.A)+'×':(tr(199));
  if(!front)$('caption').textContent=s.on?(tr(200)):(tr(201));
 }
 if(bending!==null)$('caption').textContent=bending<.13?(tr(202)):bending<.52?(tr(203)):(tr(204));
 const reading=difference&&s.key?(tr(205)+" ")+fmt(s.A-control(s,s.t),3):(tr(206)+" ")+fmt(s.A,3);
 $('chart').setAttribute('aria-label',$('chartTitle').textContent+(tr(207)+" ")+fmt(s.t,s.key?2:1)+', '+reading+(tr(208)))
}
function statusRun(value){
 playing=value;const name=value?(tr(209)):(tr(31));
 $('run').title=name;$('run').setAttribute('aria-label',name);$('runIcon').setAttribute('href',value?'#pause':'#play');
}
function stop(){cancelAnimationFrame(request);statusRun(false);bending=null;$('bend').disabled=false}
$('bend').onclick=()=>{
 stop();
 const begin=performance.now();
 $('bend').disabled=true;
 function bend(now){
  let t=Math.min(1,(now-begin)/4600);
  bending=t;draw();
  if(t<1)request=requestAnimationFrame(bend);
  else{stop();draw()}
 }
 request=requestAnimationFrame(bend)
};
function animate(now){
 if(!playing)return;
 const duration=now-start;
 $('time').value=Math.min(span,startDay+duration*span/8400);
 draw();
 if(+$('time').value>=span){stop();draw();return}
 request=requestAnimationFrame(animate)
}
$('run').onclick=()=>{
 if(playing){stop();draw();return}
 if(bending!==null)stop();
 startDay=+$('time').value;if(startDay>=span||Math.abs(startDay-state().peakTime)<.001)startDay=-span;
 start=performance.now();statusRun(true);request=requestAnimationFrame(animate)
};
function changeView(value){stop();setView(value);draw()}
$('side').onclick=()=>changeView(false);$('front').onclick=()=>changeView(true);
function setTime(t){stop();$('time').value=t;draw()}
function zoomTo(value){
 hoverT=null;span=value;$('time').min=-span;$('time').max=span;
 $('zoom').textContent=span===60?(tr(25)):(tr(210));$('zoom').title=span===60?(tr(211)):(tr(212));
}
$('zoom').onclick=()=>{stop();zoomTo(span===60?15:60);draw()};
$('topbtn').onclick=()=>{let t=state().peakTime;if(Math.abs(t)>span)zoomTo(60);setTime(t)};
function timeAt(event){
 const box=$('chart').getBoundingClientRect(),{left,right}=chartBounds(box.width,box.height);
 const raw=Math.max(-span,Math.min(span,(event.clientX-box.left-left)*2*span/(right-left)-span));
 const rate=mode===2?50:10;
 return Math.round(raw*rate)/rate
}
$('chart').onpointerdown=e=>{hoverT=null;$('chart').setPointerCapture(e.pointerId);setTime(timeAt(e))};
$('chart').onpointermove=e=>{
 if($('chart').hasPointerCapture(e.pointerId)){hoverT=null;setTime(timeAt(e))}
 else if(e.pointerType==='mouse'){hoverT=timeAt(e);graph(state())}
};
$('chart').onpointerleave=()=>{hoverT=null;graph(state())};
$('chart').onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();setTime(+$('time').value+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?1:+$('time').step))
 }
};
function expand(on){
 plotBox.classList.toggle('big',on);
 $('expand').setAttribute('aria-pressed',on);
 $('expand').title=on?(tr(213)):(tr(28));
 $('expand').setAttribute('aria-label',$('expand').title);
 document.body.classList.toggle('plotOpen',on);
 document.querySelectorAll('header,#walk,#guide,#settings,.universe').forEach(v=>v.inert=on);
 $('expand').focus({preventScroll:true});
}
$('expand').onclick=()=>expand(!plotBox.classList.contains('big'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&plotBox.classList.contains('big'))expand(false)});
$('imagePlot').onclick=()=>{
 const s=state(),c=makeSurface(1220,670,2);
 c.fillStyle='#0b1421';c.fillRect(0,0,1220,670);
 label(c,'LenseLab    /    '+$('chartTitle').textContent+'    ·    '+(s.key?'2L1S':'1L1S')+("    "+tr(214)),34,34,'#e6efff',22,'left');
 const extra=s.key?'    q = '+s.q+'    s = '+s.sep+'    α = '+s.alpha+' rad    ρ = 0.001':s.on?'':("    "+tr(170));
 label(c,'u₀ = '+fmt(s.a)+'    tE = '+fmt(s.e)+(" "+tr(215)+" ")+fmt(s.z,1)+(" "+tr(167))+extra,34,70,'#aec4e1',16,'left');
 label(c,$('key').textContent,34,100,'#70e0d8',15,'left');
 c.save();c.translate(15,121);graph(s,{g:c,w:1190,h:537});c.restore();
 const a=document.createElement('a');a.href=c.canvas.toDataURL('image/png');a.download='LenseLab-curve.png';a.click()
};
document.querySelectorAll('input[type=range],#lens').forEach(el=>el.oninput=()=>{stop();draw()});
function reset(){
 stop();difference=false;zoomTo(60);
 for(const el of document.querySelectorAll('input[type=range]'))el.value=el.defaultValue;
 $('dl').max=7.5;$('dl').value=4;
 $('e').value=mode===1&&idx===1?10:20;
 $('time').step=mode===2 ? 0.02 : 0.1;
 $('time').value=!mode&&idx===4?-45:mode===2?6.5:0;
 $('lens').checked=true;base=mode===1?state():null;draw()
}
$('reset').onclick=reset;
$('delta').onclick=()=>{difference=!difference;draw()};
const sections=[theory,practice,pairLessons],buttons=['learn','lab','planet'];
function page(m,i){
 mode=m;idx=i;const data=sections[m],chapter=data[i];
 buttons.forEach((b,j)=>$(b).setAttribute('aria-pressed',m===j));
 $('guideTitle').textContent=[(tr(216)),(tr(217)),(tr(218))][m];
 $('chapters').replaceChildren();
 data.forEach(([title],j)=>{
  const btn=document.createElement('button');btn.innerHTML='<span>0'+(j+1)+'</span>'+title;
  btn.setAttribute('aria-pressed',j===i);btn.onclick=()=>page(m,j);$('chapters').append(btn)
 });
 $('chapters').scrollLeft=$('chapters').children[i].offsetLeft-12;
 $('title').textContent=chapter[1];$('explain').innerHTML=chapter[2];$('hint').textContent=chapter[3];
 $('answer').hidden=m!==1;$('answer').open=false;$('solution').textContent=chapter[4]||'';
 $('next').textContent=i<data.length-1?(m?(tr(219)):(tr(220))):[(tr(5)),(tr(6)),(tr(221))][m];
 $('pair').hidden=m!==2;$('world').hidden=!physical();$('normal').hidden=physical()||m===2;
 $('paramTitle').textContent=m===2?(tr(222)):physical()?(tr(223)):(tr(38));
 $('binaryHead').hidden=$('delta').hidden=m!==2;
 document.querySelector('.views').hidden=document.querySelector('.switch').hidden=m===2;
 setView(!m&&(i===2||i===3));reset()
}
buttons.forEach((b,m)=>$(b).onclick=()=>page(m,0));
$('next').onclick=()=>{
 idx+1<sections[mode].length?page(mode,idx+1):page((mode+1)%3,0);
 if(window.innerWidth<=740)window.scrollTo(0,0)
};
$('info').onclick=()=>{stop();$('model').showModal()};
$('files').onclick=()=>{
 stop();const s=state();
 const meta=s.key?'q='+s.q+', s='+s.sep+', α='+s.alpha+(" "+tr(224)):s.v?'M='+s.v.mass+' M☉, DL='+s.v.dl+(" "+tr(225))+s.v.ds+(" "+tr(226))+s.v.speed+(" "+tr(181)):'PSPL';
 $('note').value='- '+new Date().toLocaleDateString(locale)+' · LenseLab · '+sections[mode][idx][0]+'. '+(s.on?(tr(20)):(tr(170)))+' · '+meta+', u₀='+fmt(s.a)+', tE='+fmt(s.e)+(" "+tr(227))+s.z+(" "+tr(228)+" ")+fmt(s.t)+(" "+tr(229)+" ")+fmt(s.A)+(tr(230)+" ")+fmt(s.max)+'×.';
 $('csvDesc').textContent=s.key?(tr(231)):(tr(232));
 $('status').textContent='';$('downloads').showModal()
};
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('note').value);$('status').textContent=(tr(233))}
 catch{ $('note').select();$('status').textContent=(tr(234))}
};
function download(name,data,type){
 const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'})),link=document.createElement('a');
 link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('save').onclick=()=>download('LenseLab.md',$('note').value+'\n','text/markdown');
$('csv').onclick=()=>{
 const s=state(),lines=[s.key?'day,A_binary,A_control,delta_A':'day,magnification'],n=s.key?6000:1200;
 for(let j=0;j<=n;j++){const t=j*120/n-60,m=at(s,t);lines.push([t.toFixed(2),m,...(s.key?[control(s,t),m-control(s,t)]:[])].join(','))}
 download(s.key?'LenseLab-2L1S.csv':'LenseLab-PSPL.csv',lines.join('\n'),'text/csv')
};
let rows=eventRows;
function parseRows(text){
 const lines=text.trim().split(/\r?\n/);
 if(lines.shift()!=='site,line,hjd_minus_2450000,F,F_err,A_on_wide_scale,A_err,F_1L1S,F_2L1S,residual_1L1S_sigma,residual_2L1S_sigma'||!lines.length||lines.length>5000)throw Error();
 return lines.map(line=>{
  const [site,...cols]=line.split(','),v=cols.map(Number);
  if(!['KMTA','KMTS','KMTC'].includes(site)||cols.length!==10||cols.some(x=>!x.trim())||!v.every(Number.isFinite)||v[1]<7400||v[1]>7700||v[5]<=0||v[3]<=0)throw Error();
  return {site,t:v[1],a:v[4],e:v[5],r:[v[8],v[9]]}
 })
}
function observations(){
 if(!$('dataDialog').open||!rows.length)return;
 const {g,w,h}=frame($('obsPlot')),peak=$('period').value==='peak',lo=peak?7497:7438,hi=peak?7524:7683;
 const i=+$('res').value-1,points=rows.filter(p=>p.t>=lo&&p.t<=hi&&($('site').value==='all'||$('site').value===p.site));
 const colors={KMTA:'#82c3ff',KMTC:'#ffbd75',KMTS:'#75dfb7'};
 const X=x=>45+(w-68)*(x-lo)/(hi-lo);
 const xmax=Math.max(1,...points.map(p=>Math.max(p.a+p.e,p.a-p.e*p.r[i])));
 const xmin=Math.min(0,...points.map(p=>Math.min(p.a-p.e,p.a-p.e*p.r[i])));
 const norm=Math.max(1,...points.map(p=>Math.max(...p.r.map(Math.abs))));
 const Y=a=>h*.58-(h*.58-39)*(a-xmin)/(xmax-xmin),Z=r=>h*.79-(h*.155-15)*r/norm;
 $('obsStatus').textContent=(tr(235)+" ")+points.length+(tr(236));
 g.fillStyle='#eda54b1a';g.fillRect(X(7511),31,X(7515)-X(7511),h-69);
 Object.entries(colors).forEach(([site,col],n)=>label(g,site,48+n*70,14,col,12,'left'));
 for(let n=0;n<=4;n++){
  const a=xmin+n*(xmax-xmin)/4;
  line(g,45,Y(a),w-23,Y(a),'#354052');label(g,fmt(a,1),37,Y(a),'#bccfe1',11,'right')
 }
 for(let n of [-1,0,1]){
  line(g,45,Z(n*norm),w-23,Z(n*norm),n?'#384254':'#99aec4');
  label(g,fmt(n*norm,1),40,Z(n*norm),'#bccfe1',11,'right')
 }
 label(g,'A',11,30,'#b9cde1',12);label(g,'ΔF / σ',24,h*.637,'#b9cde1',11);
 for(let n=0;n<=3;n++){
  const t=lo+n*(hi-lo)/3;
  label(g,fmt(t,peak?0:1),X(t),h-25,'#d4dfe8',11)
 }
 label(g,(tr(237)),w/2,h-8,'#d4dfe8',12);
 for(let p of points){
  const x=X(p.t),color=colors[p.site],y=Y(p.a-p.r[i]*p.e);
  line(g,x,Y(p.a-p.e),x,Y(p.a+p.e),color+'aa');disk(g,x,Y(p.a),2.2,color);
  line(g,x-2,y,x+2,y,'white',1.3);disk(g,x,Z(p.r[i]),1.8,color)
 }
}
$('archive').onclick=()=>{stop();$('dataDialog').showModal();observations()};
$('obsFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>2e6)throw Error();
  rows=parseRows(await file.text());$('obsPanel').hidden=false;observations()
 }catch{
  rows=eventRows;observations();$('obsStatus').textContent=(tr(238))
 }
};
for(let id of ['site','res','period'])$(id).onchange=observations;
const tour=[
 ['.switch',(tr(239))],
 ['.views',(tr(240))],
 ['.transport',(tr(241))],
 ['#planet',(tr(242))]
];
let stage=0;
function guide(step){
 document.querySelectorAll('.focusStep').forEach(el=>el.classList.remove('focusStep'));
 if(step===tour.length){
  $('walk').hidden=true;
  try{localStorage.setItem('lenselab.intro3','1')}catch{}
  return
 }
 stage=step;$('walk').hidden=false;
 $('stepNo').textContent=(tr(243)+" ")+(step+1)+(" "+tr(244));
 $('prompt').textContent=tour[step][1];
 $('fwd').textContent=step===3?(tr(245)):(tr(10));
 document.querySelector(tour[step][0]).classList.add('focusStep');
 if(step===1){if(mode===2)page(0,0);$('lens').checked=true;draw()}
}
$('skip').onclick=()=>guide(4);
$('fwd').onclick=()=>guide(stage+1);
$('tourBtn').onclick=()=>{page(0,0);guide(0)};
page(0,0);
let seen=false;
try{seen=localStorage.getItem('lenselab.intro3')==='1'}catch{}
if(!seen)guide(0);
const langSelect=$('language');
langSelect.value=locale;
langSelect.onchange=()=>{
 const values=Object.fromEntries([...document.querySelectorAll('input[type=range]')].map(el=>[el.id,el.value]));
 const view={mode,idx,front,difference,span,values,on:$('lens').checked,walk:$('walk').hidden?-1:stage};
 try{sessionStorage.setItem('lenselab.view',JSON.stringify(view))}catch{}
 location.href=({en:'index',ko:'ko',ru:'ru'})[langSelect.value]+'.html#resume';
};
if(location.hash==='#resume'){
 try{
 const v=JSON.parse(sessionStorage.getItem('lenselab.view'));
 if(v){
 page(v.mode,v.idx);setView(v.front);difference=v.difference;zoomTo(v.span);
 for(const [id,val] of Object.entries(v.values))$(id).value=val;
 $('lens').checked=v.on;guide(v.walk<0?4:v.walk);draw();
 sessionStorage.removeItem('lenselab.view');
 }
 }catch{}
}
if(location.hash==='#kmtnet')$('archive').click();
const resize=new ResizeObserver(()=>draw());for(const id of ['chart','space','field'])resize.observe($(id));
new ResizeObserver(observations).observe($('obsPlot'));
document.fonts.ready.then(()=>draw());
