
const reelSrc=__PACK_reelSrc__
const backgrounds=__PACK_backgrounds__
const guide=__PACK_guide__

const $=id=>document.getElementById(id), ink='#113961'
const svg=(body,v='0 0 80 70',w=34)=>'<svg aria-hidden="true" width="'+w+'" viewBox="'+v+'">'+body+'</svg>'
const path=(d,fill='none',stroke='none',width=3)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`
const oval=(x,y,r,h,c,s='none',w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`
const group=(x,y,k,b,a=0)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${b}</g>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rnd=n=>Math.random()*n
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const world=$('world'),ctx=world.getContext('2d',{alpha:false})
const views=backgrounds.map(src=>{const img=new Image();img.src=src;return img})
let lastFrame=-100,frame
function scene(m){
 const limit=Math.min(1.6,1600/innerWidth,1100/innerHeight)
 world.width=Math.round(innerWidth*limit);world.height=Math.round(innerHeight*limit)
 lastFrame=-100
}
// Ciclo de clima da partida em segundos. A transição mistura luz, névoa e chuva.
const climates=[
 ['Sol',26,0,0,0],['Calor',34,.04,0,1],['Nublado',23,.94,0,0],
 ['Chuva',19,1,1,0],['Frio',12,.48,0,-1]
]
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const wave=(x)=>Math.sin(x),fract=x=>x-Math.floor(x)
const smooth=x=>x*x*(3-2*x)
const TAU=Math.PI*2
let habitatTime=0,lastNature=0
function blob(x,y,rx,ry,color,angle=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fill()
}
function strokeLine(points,color,weight){
 ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.beginPath()
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()
}
function solid(points,color){
 ctx.fillStyle=color;ctx.beginPath()
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()
}
function swimmer(x,y,L,dir,t,big,shade){
 ctx.save();ctx.translate(x,y);ctx.scale(dir*L,L)
 const tail=.11*wave(t),dark=big?'#0d3546':shade
 // Movimento lateral da cauda com amplitude crescente, visto sob a água.
 const spine=[[.48,0],[.37,-.095],[.12,-.145],[-.14,-.103],[-.34,tail*.45-.035],[-.52,tail-.14],[-.47,tail],[-.53,tail+.13],[-.34,tail*.45+.035],[-.13,.105],[.12,.135],[.36,.078]]
 if(big){
   solid([[.22,0],[-.13,.27],[0,.035]],dark)
   solid([[.15,0],[-.18,-.21],[-.05,0]],dark)
 }
 solid(spine,dark)
 solid([[.435,.018],[.23,.044],[-.18,.04],[.08,.117],[.32,.07]],'#d0eece96')
 solid([[.17,-.055],[-.04,-.05],[0,.095]],'#1837409c')
 blob(.327,-.035,.022,.022,'#0c1c23')
 if(big){
   for(let g=0;g<5;g++)strokeLine([[.21-.021*g,-.067],[.225-.021*g,.02]],'#082335',.007)
   ctx.globalAlpha=.94
   ctx.beginPath();ctx.moveTo(-.15,-.10);ctx.quadraticCurveTo(-.06,-.18,-.108,-.35);ctx.quadraticCurveTo(-.025,-.313,.072,-.09);ctx.fillStyle='#233845';ctx.fill()
   strokeLine([[-.118,-.112],[-.03,-.097],[.088,-.108]],'#e8ffff',.012)
   for(let n=1;n<=2;n++)strokeLine([[-.08,-.09],[-.28,-.09+n*.025],[-.62,-.13+n*.035+tail*.16]],'#e6ffff91',.009)
 }
 ctx.restore()
}
function anaconda(x,y,L,t){
 ctx.save();ctx.translate(x,y);ctx.scale(-L,L)
 let prev
 for(let i=100;i>=0;i--){
  const u=i/100,X=-u,Y=.064*wave(u*15-t*3)*Math.sin(u*2.8+.2)
  const size=.019*(1-Math.pow(u,4))
  if(prev){
   strokeLine([prev,[X,Y]],'#113e31',size*2.5)
   strokeLine([prev,[X,Y]],'#888849',size*1.62)
  }
  if(i%5===0&&i>3)blob(X,Y,size*.61,size*.69,'#18251b')
  prev=[X,Y]
 }
 const Y=prev[1]
 blob(.008,Y,.056,.032,'#233d1d');blob(.009,Y-.005,.053,.027,'#828548')
 blob(.028,Y-.015,.007,.006,'#0a120d')
 for(const side of [-1,1]){
  strokeLine([[.035,Y+side*.02],[-.035,Y+side*.052],[-.18,Y+side*.074]],'#c4ffffae',.005)
 }
 ctx.restore()
}
function wildlife(w,h,t,sea){
 const unit=Math.min(w,h),L=unit*.13
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
 for(let i=0;i<7;i++){
  const s=i<4?1:-1, phase=fract(t/(s>0?19:24)+(s>0?.29:.41)-i*.063)
  const x=(s>0?phase:1-phase)*(w+2*L)-L
  const y=h*((s>0?.54:.656)+.036*wave(i*3.8)+.019*wave(t*.77+i))
  ctx.globalAlpha=.63+.11*wave(t+i)
  swimmer(x,y,L*(.78+.28*wave(i*8)),s,t*6+i,false,sea?'#034963':'#0b382b')
 }
 const event=(t+35)%54
 if(event<13){
  const a=event/13, size=unit*(sea?.37:.52)
  const x=sea?-size+a*(w+2*size):w+size*.18-a*(w+1.3*size)
  const y=h*((sea?.508:.451)+.025*wave(t*.49))
  ctx.globalAlpha=sea?.7:.91
  if(sea)swimmer(x,y,size,1,t*3.9,true)
  else anaconda(x,y,size,t)
 }
 // As asas articulam no ombro e na ponta, com trechos de planeio.
 for(let j=0;j<5;j++){
  const x=fract(t/31+.28-j*.057)*(w+unit*.2)-unit*.1
  const y=h*((sea?.159:.115)+.020*wave(t*.51+j*.45)+Math.abs(j-2)*.018)
  const lift=wave(t*6+j*.82)*(.52+.45*wave(t*.91+j*.13))
  ctx.save();ctx.translate(x,y);ctx.scale(unit*.026,unit*.026);ctx.globalAlpha=.86
  for(const side of [-1,1]){
   const elbow=-.19+lift*.45,tip=lift*.94-.16+.1*wave(t*6-.5+j)
   solid([[.15,0],[side*.46,elbow],[side*1.12,tip],[side*.48,elbow+.135],[-.12,.06]],'#142933')
  }
  blob(.04,0,.21,.094,'#152c38')
  ctx.restore()
 }
 ctx.restore()
}
function weather(w,h,t){
 const phase=t/22,stage=Math.floor(phase)%climates.length
 const a=climates[stage],b=climates[(stage+1)%climates.length]
 const p=smooth(Math.max(0,(fract(phase)-.7)/.3))
 const val=i=>a[i]*(1-p)+b[i]*p
 const cover=val(2), rain=val(3), heat=val(4)
 const label=(p<.5?a:b)[0]+' · '+Math.round(val(1))+' °C'
 if($('weather').textContent!==label)$('weather').textContent=label
 ctx.save()
 const wash=(color,opacity)=>{ctx.globalAlpha=opacity;ctx.fillStyle=color;ctx.fillRect(0,0,w,h)}
 wash('#253348',cover*.4)
 if(heat>0)wash('#ff9e27',heat*.17)
 if(heat<0)wash('#b3e4ff',-heat*.32)
 const R=Math.min(w,h)*.038
 const sx=w*.63,sy=h*(data.water?.205:.115)
 const glow=ctx.createRadialGradient(sx,sy,0,sx,sy,R*5)
 glow.addColorStop(0,'#fffffb');glow.addColorStop(.16,'#fff6b4');glow.addColorStop(.21,'#ffea9999');glow.addColorStop(1,'#fff9b300')
 wash(glow,(1-cover)*(heat<0?.3:1))
 if(cover>.01){
  const clouds=ctx.createLinearGradient(0,0,0,h*.42)
  clouds.addColorStop(0,'#4a5d71');clouds.addColorStop(.68,'#a7b6c9df');clouds.addColorStop(1,'#dde3ed00')
  wash(clouds,cover)
  for(let j=0;j<11;j++){
   const x=w*(fract(j*.618+t*.013)*1.8-.4),y=h*(.04+.12*fract(j*.311))
   const r=w*.24
   const mist=ctx.createRadialGradient(x,y,0,x,y,r)
   mist.addColorStop(0,j%2?'#e9f3ff99':'#3447579c');mist.addColorStop(1,'#7d899900')
   ctx.save();ctx.translate(0,y*.58);ctx.scale(1,.42);ctx.fillStyle=mist;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()
  }
 }
 if(rain>.01){
   ctx.globalAlpha=rain*.55;ctx.strokeStyle='#e6f6ff';ctx.lineWidth=1.15
   ctx.beginPath()
   for(let j=0;j<Math.min(550,w*.45);j++){
     const y=h*fract(j*.7727+t*(1.04+fract(j*.539)))
     const x=(w+.17*h)*fract(j*.3074)-.17*y
     ctx.moveTo(x,y);ctx.lineTo(x-3,y+10+j%13)
   }
   ctx.stroke()
   for(let j=0;j<45;j++){
     const r=fract(t*1.65+j*.352)
     ctx.globalAlpha=(1-r)*rain*.8;ctx.beginPath()
     ctx.ellipse(w*fract(j*.863),h*(.44+.29*fract(j*.434)),2+12*r,1+3*r,0,0,TAU);ctx.stroke()
   }
 }
 ctx.restore()
}
// O pescoçudo fica atrás da copa da margem oposta.
let riverStart=0
function dinosaur(w,h){
 const t=still?3:(habitatTime-riverStart)%24
 if(t>=14)return
 const rise=smooth(Math.min(1,(t+.8)/2.4,(14-t)/2))
 const s=Math.min(w/438,h/640)
 ctx.save()
 ctx.translate(w*.82,h*.26)
 ctx.scale(s,s)
 // Recorte irregular deixa a folhagem original à frente do pescoço.
 ctx.beginPath();ctx.moveTo(-140,-210);ctx.lineTo(-140,0)
 for(let x=-140;x<=140;x+=3)ctx.lineTo(x,5*wave(x*.17)+3*wave(x*.67)+2*wave(x*1.73))
 ctx.lineTo(140,-210);ctx.closePath();ctx.clip()
 ctx.translate(0,(1-rise)*175+3*wave(t*2))
 ctx.rotate(.06*wave(t*1.4))
 const shape=(d,fill,edge,width=2)=>{
   const p=new Path2D(d)
   ctx.fillStyle=fill;ctx.fill(p)
   if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke(p)}
 }
 const jade=ctx.createLinearGradient(-29,0,23,0)
 ;['#f5d471','#98cc55','#31955b','#115248'].forEach((c,i)=>jade.addColorStop(i/3,c))
 for(let i=0;i<7;i++)blob(6+i*2,-92+i*14,6,9,'#eb9238',.76)
 shape('M-52 30 Q-17 -6 -21 -54 L-26 -102 Q2 -117 8 -83 C18 -28 17 -14 61 24Z',jade,'#214d38')
 shape('M-44 22 Q-12 -10 -21 -88 L-12 -93 Q1 -24 -20 24Z','#f3d378')
 for(let i=0;i<6;i++){
   blob(-1+2*i,-77+i*14,4+i*.5,5+i*.4,'#186745',-.3)
   blob(-7+2*i,-70+i*14,2,2.6,'#fbe59a')
 }
 ctx.translate(-15,-96);ctx.rotate(.12*wave(t*2.2))
 const green=ctx.createLinearGradient(0,-28,0,22)
 green.addColorStop(0,'#d3e75b');green.addColorStop(.55,'#62b74b');green.addColorStop(1,'#28734b')
 for(let i=0;i<3;i++)blob(5+i*9,-23+i*5,6,10-i,'#ed9d3f',.6)
 shape('M-20 -16 C-4 -44 31 -25 25 3 Q22 23 -11 23 L-42 23 Q-65 19 -58 -3 Q-55 -15 -39 -13Z',green,'#244c32',2.6)
 shape('M-57 9 Q-32 15 -11 6 Q-4 19 8 19 Q-46 29 -53 17Z','#ffe197')
 shape('M-56 8 Q-31 18 -14 4 L-14 6 Q-29 21 -56 10Z','#462e20')
 blob(-47,-4,3.3,2.2,'#274635',-.4)
 blob(12,5,6,3,'#dfab45')
 ctx.translate(-4,-8);ctx.scale(1,Math.min(1,.08+Math.abs((t%4)-2.7)*9))
 blob(0,0,10,12,'#2e532b');blob(0,0,8.6,10.6,'#fff8da')
 blob(-2,1,6.5,8,'#422814');blob(-3,1,5,7,'#111d21');blob(-5,-2,2.6,2.6,'white')
 ctx.restore()
}

function surroundings(now,w,h,sea){
 if(!still)habitatTime+=Math.max(0,Math.min(.1,(now-lastNature)/1000))
 lastNature=now
 if(!sea)dinosaur(w,h)
 wildlife(w,h,habitatTime,sea)
 weather(w,h,habitatTime)
}

function renderWater(now){
 frame=requestAnimationFrame(renderWater)
 if(document.hidden||modal.open||now-lastFrame<40)return
 lastFrame=now
 const sea=data.water,feet=$('app').classList.contains('landed')
 const img=views[sea+(feet?2:0)]
 if(!img.naturalWidth)return
 const w=world.width,h=world.height,sw=img.naturalWidth,sh=img.naturalHeight
 const width=Math.min(sw,Math.max(sh*w/h,sw*(feet ? .47:.38)))
 const offset=(sw-width)/2,t=now*.001
 const top=feet?0:sea ? .37:.295
 const bottom=feet?(sea ? .295:.15):(sea ? .955:.87)
 const start=Math.floor(h*top),end=Math.ceil(h*bottom)
 ctx.drawImage(img,offset,0,width,sh,0,0,w,h)
 // Sample the surface in narrow strips. Keep the horizon and dry ground still.
 const step=Math.max(1,Math.ceil(h/290))
 const surge=Math.sin(t*1.45)+.27*Math.sin(t*2.9-.9)
 for(let y=start;y<end;y+=step){
  const v=(y-start)/(end-start),mask=Math.min(1,v*10,(1-v)*7)
  const phase=36*Math.sqrt(v+.04)-t*2.7
  const dy=sea?(.005*Math.sin(phase)*v+.003*Math.sin(phase*2.7+t)*v+.046*surge*v*v):.0016*Math.sin(phase*2.7+t)*v
  const dx=sea ? .003*Math.sin(phase*1.5)*v:.010*Math.sin(phase*.6)*v+.004*Math.sin(phase*1.8+t*2)
  const a=mask*(feet ? .42:1)
  ctx.drawImage(img,offset+width*(.016*mask+dx*a),sh*(y/h-dy*a),width*(1-.032*mask),sh*step/h,0,y,w,step)
 }
 if(!feet)surroundings(now,w,h,sea)
}
frame=requestAnimationFrame(renderWater)
// Um único molinete, com acabamento e escala definidos pelo jogador.
// Cache one metallic finish per palette entry. The SVG uses the same texture
// in the equipment preview and on the playing field, including mobile Safari.
const reelTextures=[]
const reelBase=new Image()
reelBase.onload=()=>{
 const surface=document.createElement('canvas')
 surface.width=460;surface.height=508
 const brush=surface.getContext('2d',{willReadFrequently:true})
 brush.drawImage(reelBase,0,0,surface.width,surface.height)
 const source=brush.getImageData(0,0,surface.width,surface.height).data
 const frame=brush.createImageData(surface.width,surface.height)
 for(const color of colors){
   const rgb=color.match(/[\da-f]{2}/gi).map(x=>parseInt(x,16))
   for(let p=0;p<source.length;p+=4){
     if(!source[p+3])continue
     const light=(source[p]*.38+source[p+1]*.49+source[p+2]*.13)/255
     const gold=source[p]-source[p+2]>27
     const strength=gold?1:Math.max(.10,Math.min(.96,1.25-light*1.4))
     const base=Math.min(1,Math.pow(light/.51,.67))
     const shine=Math.max(0,(light-.51)/.49)
     for(let k=0;k<3;k++){
       const tone=base*rgb[k]+shine*(255-rgb[k])
       frame.data[p+k]=light*255*(1-strength)+tone*strength
     }
     frame.data[p+3]=source[p+3]
   }
   brush.putImageData(frame,0,0)
   reelTextures.push(surface.toDataURL('image/png'))
 }
 const reel=$('reelBody')
 if(reel)reel.setAttribute('href',reelTextures[data.reel])
}
reelBase.src=reelSrc
function realHandle(){
 const k=[.78,1,1.18][data.reelSize]
 const defs='<defs><linearGradient id="chrome"><stop stop-color="#20202a"/><stop offset=".19" stop-color="#c3bbb2"/><stop offset=".34" stop-color="#fff"/><stop offset=".5" stop-color="#605d5b"/><stop offset=".8" stop-color="#272526"/><stop offset="1" stop-color="#c4c1c2"/></linearGradient><linearGradient id="cork"><stop stop-color="#462614"/><stop offset=".2" stop-color="#c18a54"/><stop offset=".46" stop-color="#edc796"/><stop offset=".75" stop-color="#b97846"/><stop offset="1" stop-color="#462719"/></linearGradient><linearGradient id="rubber"><stop stop-color="#111"/><stop offset=".32" stop-color="#464449"/><stop offset=".6" stop-color="#2a2829"/><stop offset="1" stop-color="#090907"/></linearGradient></defs>'
 let grip=rect(-19,-79,38,400,'url(#cork)',9)+repeat(110,i=>rect(-17+(i*17.37)%28,-75+i*2.8,i%9+.4,1,'#49260970'))+rect(-19,-59,38,89,'url(#rubber)',6)
 for(let y of [-82,-60,-55,29,36,110])grip+=rect(-20,y,40,5,'url(#chrome)',2)
 const arm=path('M0 0Q-23 1-34 17L-60 28','none','#15151c',11)+path('M0 0Q-23 1-34 17L-60 28','none','#c9c9c9',6)+path('M1-2Q-23-1-35 15L-59 26','none','white',1.5)+oval(0,0,9,9,'url(#chrome)','#282728',2)+group(-61,28,1,rect(-9,-20,18,40,'url(#rubber)',8)+rect(-8,-17,16,2,'#fff4'),-22)
 return defs+'<g id="handle">'+group(1169,778,1,grip+'<g transform="translate(-11 -8) scale('+k+')"><image id="reelBody" x="-155" y="-113" width="157" height="174" href="'+(reelTextures[data.reel]||reelSrc)+'"/><g transform="translate(-91 14)"><g id="crank">'+arm+'</g></g></g>',-17)+'</g>'
}
function rodCurve(dx,dy){
 const point=(u,s=0)=>{
  const x=1200-100*u+(-269+dx)*u*u,y=900-596*u+(-25+dy)*u*u
  const a=Math.atan2(-100+(-269+dx)*2*u,596+(25-dy)*2*u)
  return [x+Math.cos(a)*s,y+Math.sin(a)*s,a*180/Math.PI]
 }
 const strip=(l,r,c,alpha)=>{
   const edge=v=>Array.from({length:19},(_,i)=>{const u=.31+i*.69/18;return point(u,v*(14-11*u)).slice(0,2).join(' ')})
   return '<polygon points="'+edge(l).concat(edge(r).reverse()).join(' ')+'" fill="'+c+'" opacity="'+alpha+'"/>'
 }
 $('shaft').innerHTML=strip(-1,1,'#131319',1)+strip(-.88,.96,'var(--rod)',1)+strip(-.87,-.42,'#000',.38)+strip(.6,.97,'#000',.24)+strip(-.26,.08,'#fff',.42)+strip(-.14,-.035,'#fff',.8)
 let thread=''
 document.querySelectorAll('#rings g').forEach((el,i)=>{
   const u=[1,.883,.74,.57,.37][i],k=.57+.15*i
   const [x,y,a]=point(u)
   el.setAttribute('transform','translate('+x+' '+y+') rotate('+a+') scale('+k+')')
   thread+=(i?'L':'M')+point(u,-20*k).slice(0,2).join(' ')
 })
 $('thread').setAttribute('d',thread)
}
function equipment(){
let b='<g id="line">'+path('M701 516Q693 309 832 277','none','#15364f',2.8)+path('M701 516Q693 309 832 277','none','white',1.2)+'</g>'
b+='<g id="ripples">'+repeat(3,i=>oval(701,531,40+i*32,9+i*8,'none','#edffff',4-i))+'</g>'
b+='<g id="onHook"></g><g id="spray" opacity="0">'+repeat(9,i=>group(0,0,1,oval(0,-92-i%3*25,7,17,'white'),-78+i*19))+'</g>'
b+='<g id="bobber"><g id="float">'+oval(701,533,25,5,'#11659680')+path('M701 513V464','none',ink,8)+path('M701 483V464','none','#ff542d',5)+oval(701,510,22,22,'#fffef0',ink,4)+path('M680 511A21 21 0 0 1 722 511Q700 517 680 511','#ff462e')+oval(693,500,5,4,'white')+'</g></g>'
b+='<g id="pole" transform="translate(1122 680) scale('+rodFactor()+') translate(-1122 -680)"><g id="shaft"></g><g id="rings">'
b+=repeat(5,i=>'<g>'+path('M-3-12L-21 0L-3 14','none','#17191d',4)+path('M-3-12L-21 0L-3 14','none','#bfbdb7',1.6)+oval(-20,0,6,8,'none','#18181b',4)+oval(-20,0,6,8,'none','#d6d0b6',1)+rect(-9,-13,18,26,'url(#rubber)',2)+rect(-9,-10,18,2,'url(#chrome)')+rect(-9,9,18,2,'url(#chrome)')+'</g>')
b+='</g><path id="thread" fill="none"/></g>'+realHandle()
$('gear').innerHTML=b;rodCurve(0,0);positionFloat(701,540)}
function fish(i){
let c=['#ffc125','#a6d738','#a69ce8','#ff574a','#ff842e','#ffd324','#3fb1db','#ffb41c','#7eacd0','#5db7b1','#466ea8','#348aff'][i],s=i>=8
let d=s?'M30 38Q56 23 96 29Q132 32 148 53Q117 86 31 57L5 81L12 46L4 16Z':'M39 41Q52 11 93 13Q138 14 150 52Q126 98 69 82Q49 76 38 59Q25 77 7 77Q15 50 6 23Q25 25 39 41Z'
let b=path(s?'M55 32Q75 21 68 3Q94 10 98 35M68 56L49 81L92 64':'M53 30Q56 9 41 5Q89-3 103 23M58 71Q63 94 49 94Q88 98 98 77',c,ink,5)+path(d,c,ink,5)
b+=path(s?'M35 53Q97 65 146 51Q121 83 35 56':'M42 56Q91 83 147 49Q123 96 71 80Q53 74 42 56','#fff7d9')
if([1,4,5,9].includes(i))b+=repeat(3,j=>group(45+j*21,(s?36:22)+[13,3,0][j],1,path('M1 0Q-8 11 0 '+(s?11:25),'none',i===4?'white':ink,i===4?10:6)))
else b+=repeat(6,j=>oval(49+j*8,40-j%2*6,3,3,'#fff9'))
b+=path('M85 52Q73 45 61 56Q68 74 85 61',c,ink,4)+oval(116,43,11,12,'white',ink,3)+oval(119,44,6,8,ink)+oval(120,40,2,2,'white')+path('M124 56Q130 64 140 56','none',ink,3)
return b}
const fishIcon=i=>svg(fish(i),'0 -3 156 106',80)
$('river').innerHTML=svg(path('M1 54L23 9L37 28L55 3L79 56Z','#58bd50',ink,5)+path('M2 52Q21 45 40 53T78 53V68H2Z','#51d7ff',ink,4))+'Rio'
$('sea').innerHTML=svg(path('M3 60Q20 59 29 28Q43-11 77 21Q49 16 57 41Q61 53 78 53Q66 73 3 60Z','#34c8fd',ink,5)+path('M32 32Q45 1 72 19Q55 17 50 29L46 23L40 33','#fff'))+'Mar'
$('album').innerHTML=svg(rect(9,5,63,62,ink,8)+rect(14,10,53,52,'#ff9951',5)+rect(22,11,5,51,'#cf5526')+group(30,23,.23,fish(0))+rect(16,56,50,6,'white',3))+'Coleção'
const colors=['#ff5937','#ffc02c','#43c878','#209bff','#ab70ed','#ff78bb','#ffffff','#263447'],names=['Vermelho','Amarelo','Verde','Azul','Roxo','Rosa','Branco','Preto'],baits=['Minhoca','Milho','Peixinho']
function lure(i){
if(i===2)return svg(group(0,12,.5,fish(6)))
if(i===1)return svg(repeat(3,j=>group([24,51,38][j],[26,25,48][j],1,oval(0,0,16,17,'#ffc925',ink,4)+oval(-5,-6,6,4,'#fff293'),j*23)))
let d='M11 47Q24 65 34 44T53 29Q66 34 66 13'
return svg(path(d,'none',ink,21)+path(d,'none','#ff7182',14)+oval(65,13,11,11,'#ff8798',ink,4)+oval(61,11,2,3,ink)+oval(69,11,2,3,ink)+path('M63 17Q65 19 68 17','none',ink,2))}
const rodIcon=svg(path('M23 53Q28 7 70 9L70 42','none',ink,5)+path('M12 61Q28 7 70 9','none',ink,11)+path('M12 61Q28 7 70 9','none','var(--rod)',5)+path('M10 63L22 43','none',ink,14)+path('M10 63L22 43','none','#ed964b',7)+oval(30,49,11,11,'var(--reel)',ink,4)+oval(70,44,6,8,'#ff5d40',ink,3))
const reelIcon=svg(group(39,34,1,rect(-18,-30,35,30,ink,4)+rect(-13,-26,25,18,'var(--reel)')+oval(0,10,22,21,'var(--reel)',ink,5)+oval(0,10,12,12,'#fff8',ink,4)+path('M0 10H-26','none',ink,6)+oval(-27,10,6,8,'#80c7f5',ink,4),37))
let data={count:0,seen:{},water:0,rod:0,reel:1,bait:0,sound:true,rounds:{},last:{},rodSize:1,reelSize:1,line:6,hook:1}
try{Object.assign(data,JSON.parse(localStorage.pesca1))}catch{}
function save(){try{localStorage.pesca1=JSON.stringify(data)}catch{}}
let audio
const spoken=__PACK_spoken__
let narration,narrationId=0
function stopVoice(){
 narrationId++
 if(narration){narration.stop();narration=null}
}
const namesOnly=__PACK_namesOnly__
async function announce(i,delay=0,short=false){
 stopVoice()
 if(!data.sound)return
 const id=narrationId
 try{
   audio??=new AudioContext()
   await audio.resume()
   const bytes=Uint8Array.from(atob(short?namesOnly[i]:spoken[i]),ch=>ch.charCodeAt(0))
   const buffer=await audio.decodeAudioData(bytes.buffer)
   if(id!==narrationId||!data.sound)return
   const source=audio.createBufferSource()
   source.buffer=buffer
   source.connect(audio.destination)
   narration=source
   source.onended=()=>{if(narration===source)narration=null}
   source.start(audio.currentTime+delay)
 }catch{
   if(id===narrationId&&data.sound&&window.speechSynthesis){
     const phrase=new SpeechSynthesisUtterance((short?'':'Esse peixe é um ')+species[i].replaceAll('-',' ')+'.')
     phrase.lang='pt-BR';phrase.rate=.9
     speechSynthesis.speak(phrase)
     narration={stop:()=>speechSynthesis.cancel()}
   }
 }
}
function play(...notes){
if(!data.sound)return
try{audio??=new AudioContext();audio.resume()
notes.forEach((n,i)=>{let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.11
o.frequency.value=n;o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.001,t+.29);o.start(t);o.stop(t+.31)})}catch{}}
function update(){
for(let id of ['rod','reel','line'])$('app').style.setProperty('--'+id,colors[data[id]])
$('bait').innerHTML=lure(data.bait)+'Isca';$('kit').innerHTML='<div>'+rodIcon+reelIcon+hookIcon(data.hook)+'</div>Equipamento'
$('river').setAttribute('aria-pressed',!data.water);$('sea').setAttribute('aria-pressed',!!data.water)
$('sound').innerHTML=svg(path('M6 24H21L42 7V63L21 46H6Z','#27bcfa',ink,5)+path(data.sound?'M53 22Q66 34 53 47M63 12Q86 34 63 57':'M53 24L74 46M53 46L74 24','none',ink,6))
$('sound').ariaLabel=data.sound?'Desligar som':'Ligar som';save()}
$('sound').onclick=()=>{data.sound=!data.sound;if(!data.sound)stopVoice();update();play(720)}
;['river','sea'].forEach((id,i)=>$(id).onclick=()=>{data.water=i;riverStart=habitatTime;scene(i);update();play(440,660)})
const modal=$('modal')
function show(title,html){
modal.innerHTML='<button class="close" aria-label="Fechar">×</button><h2>'+title+'</h2>'+html
modal.querySelector('button').onclick=()=>modal.close()
modal.showModal();modal.scrollTop=0}
const species=guide.map(f=>f.name)
const shark=i=>guide[i].zone===2
const catches=Array.from({length:3},(_,z)=>Array.from({length:3},(_,l)=>guide.flatMap((f,i)=>f.zone===z&&f.lure===l?[i]:[])))
function contour(shape){
 const points=shape.split(' ').map(p=>p.split(',').map(Number))
 const side=(i,offset)=>{
   const p=points[i],q=points[(i+offset+points.length)%points.length]
   const f=Math.min(.34,4.5/Math.hypot(q[0]-p[0],q[1]-p[1]))
   return p.map((n,k)=>n+(q[k]-n)*f).join(' ')
 }
 return points.map((p,i)=>(i?'L':'M')+side(i,-1)+'Q'+p.join(' ')+' '+side(i,1)).join('')+'Z'
}
const sheets=__PACK_sheets__
const artBounds=__PACK_artBounds__
function renderArt(i,id,icon=true){
 const [key,x,y,w,h]=artBounds[i], [width,height,src]=sheets[key]
 const scale=Math.min(149/w,103/h)
 const tag='bounds'+(id||'gallery'+i)
 const piece='<defs><clipPath id="'+tag+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/></clipPath></defs><image clip-path="url(#'+tag+')" width="'+width+'" height="'+height+'" href="'+src+'"/>'
 const viewport=[x,y,w,h].join(' ')
 if(icon)return '<svg aria-hidden="true" class="specArt" viewBox="'+viewport+'" width="160" style="overflow:hidden">'+piece+'</svg>'
 return '<svg x="'+(148-w*scale)+'" y="'+(52-h*scale/2)+'" width="'+(w*scale)+'" height="'+(h*scale)+'" overflow="hidden" style="overflow:hidden" viewBox="'+viewport+'">'+piece+'</svg>'
}
function specimen(i,id,icon=false){
 if(artBounds[i])return renderArt(i,id,icon)
 const f=guide[i],{x,y,w,h}=f
 const upright=f.name==='Peixe-espada'
 const flip=upright?'translate(100 0) rotate(90)':f.left?'translate(160 0) scale(-1 1)':''
 const scale=Math.min(148/w,103/h)
 const body='<defs><clipPath id="'+id+'"><path d="'+contour(f.shape)+'"/></clipPath></defs><g class="living"><g transform="'+flip+'"><image width="160" height="100" preserveAspectRatio="none" href="'+f.photo+'" clip-path="url(#' +id+')"/></g></g>' 
 if(upright){
   const slender='<g transform="scale(1 .56)">'+body+'</g>'
   return icon?svg(slender,[100-y-h,x*.56,h,w*.56].join(' '),160):group(148-148*(100-y)/h,52-148*(x+w*.5)*.56/h,148/h,slender)
 }
 return icon?svg(body,[f.left?160-x-w:x,y,w,h].join(' '),160):group(148-scale*(f.left?160-x:x+w),52-scale*(y+h*.5),scale,body)
}
function gallery(zone=data.water){
 const count=guide.filter((f,i)=>f.zone===zone&&data.seen[i]).length
 const tabs=['Rio','Mar','Tubarões'].map((label,i)=>'<button aria-pressed="'+(zone===i)+'">'+label+'</button>').join('')
 const cards=guide.map((f,i)=>f.zone!==zone?'':'<button class="entry" data-idx="'+i+'"><span class="artTile">'+(artBounds[i]?renderArt(i):'<img alt="" class="species'+i+'" src="'+f.photo+'">')+'</span><b>'+f.name+'</b><small>'+(data.seen[i]?'✓ '+data.seen[i]+' ×':'Isca · '+baits[f.lure])+'</small></button>').join('')
 show('Coleção '+Object.keys(data.seen).length+'/'+guide.length,'<div class="tabs">'+tabs+'</div><p>'+count+' de '+guide.filter(f=>f.zone===zone).length+' espécies · '+data.count+' capturas no total</p><div class="cards">'+cards+'</div><a class="reviewLink" href="./revisao/">Revisar imagens</a>')
 modal.querySelectorAll('.tabs button').forEach((b,i)=>b.onclick=()=>gallery(i))
 modal.querySelectorAll('.entry').forEach(b=>b.onclick=()=>detail(+b.dataset.idx))
}
modal.addEventListener('close',stopVoice)
function detail(i){
 announce(i,0,true)
 const f=guide[i],oldScroll=modal.scrollTop
 const mainImage=artBounds[i]?'<div class="full artwork">'+renderArt(i)+'</div>':'<img class="full species'+i+'" alt="'+f.name+'" src="'+f.photo+'">'
 show(f.name,mainImage+(artBounds[i]?'<details><summary>Ilustração com IA · Ver foto real</summary><img class="full" alt="'+f.name+'" src="'+f.photo+'"></details>':'')+'<p>Isca · '+baits[f.lure]+' — '+(data.seen[i]||0)+' capturas</p><div class="credits">Foto de '+f.author+' · <a target="_blank" rel="noopener" href="'+f.url+'">Wikimedia Commons</a> · '+(f.licenseUrl?'<a target="_blank" rel="noopener" href="'+f.licenseUrl+'">'+f.license+'</a>':f.license)+'<br>O recorte no jogo segue a licença da foto.</div><button id="back">Voltar à coleção</button>')
 if(data.sound){
   const img=modal.querySelector('.full')
   const hear=document.createElement('button')
   hear.id='hear'
   hear.setAttribute('aria-label','Ouvir de novo — '+f.name)
   img.replaceWith(hear)
   hear.append(img)
   hear.insertAdjacentHTML('beforeend','<span>'+$('sound').innerHTML+'</span>')
   hear.onclick=()=>announce(i,0,true)
 }
 $('back').onclick=()=>{stopVoice();gallery(f.zone);modal.scrollTop=oldScroll}
}
$('album').onclick=()=>gallery()
const rodFactor=()=>[.83,1,1.14][data.rodSize]
function rodEnd(x,y){
 const s=rodFactor()
 return [1122+(x-1122)*s,680+(y-680)*s]
}
const hookSizes=['Pequeno','Médio','Grande']
const ranges=[[[5,19],[20,49],[50,120]],[[50,99],[100,199],[200,400]]]
function hookIcon(i){
 return svg(group(40,34,.65+.2*i,path('M16-21V8A18 18 0 0 1-20 8V-3L-11 4','none',ink,6)+oval(16,-24,6,6,'#f7fbff',ink,4)),'0 0 80 70',49)
}
const gearTabs=['Vara','Molinete','Linha','Anzol']
// Use the same rod, guides, finish and reel as the fishing scene.
function equipmentPreview(){
 const [endX,endY]=rodEnd(823,287)
 const x=710+(endX-1169+endY-778)*Math.SQRT1_2
 const y=170+(endY-778-endX+1169)*Math.SQRT1_2
 const line='M'+x+' '+y+' Q'+(x-18)+' 150 '+x+' 245'
 const hook=group(x,245,[.77,1,1.26][data.hook],
   path('M0 0V42 A25 25 0 1 0 50 42 V27 L42 40','none','#14273a',9)+
   path('M2 6V42 A23 23 0 1 0 48 42 V34','none','#e6eef3',3)+oval(0,0,7,7,'#abbecb','#14273a',5))
 const label='Vara '+names[data.rod]+', molinete '+names[data.reel]+', linha '+names[data.line]+', anzol '+hookSizes[data.hook]
 return '<svg id="preview" role="img" aria-label="'+label+'" viewBox="0 0 900 380">'+
   path(line,'none','#18334a99',10)+path(line,'none','var(--line)',6)+hook+
   '<g transform="translate(710 170) rotate(-45) translate(-1169 -778)"><use href="#pole"/><use href="#handle"/></g></svg>'
}
function kit(tab=0){
 const key=['rod','reel','line','hook'][tab]
 const tabs='<div class="tabs">'+gearTabs.map((n,i)=>'<button aria-pressed="'+(i===tab)+'">'+n+'</button>').join('')+'</div>'
 const keySize=tab===3?'hook':key+'Size'
 const sizes=[['1,50 m','1,80 m','2,10 m'],['1000','2500','4000'],[],hookSizes][tab]
 const choices=tab===2?'':'<h3>Tamanho '+['da vara','do molinete','','do anzol'][tab]+'</h3><div class="sizes">'+sizes.map((s,i)=>'<button aria-pressed="'+(data[keySize]===i)+'">'+(tab===3?hookIcon(i):'')+s+(tab===3?'<small>'+ranges[0][i].join('–')+' cm</small>':'')+'</button>').join('')+'</div>'
 const palette=tab===3?'<p>Para tubarões, o anzol '+sizes[data.hook].toLowerCase()+' pega de '+ranges[1][data.hook].join(' a ')+' cm.</p>':'<h3>Cor '+['da vara','do molinete','da linha'][tab]+'</h3><div class="palette">'+colors.map((c,i)=>'<button title="'+names[i]+'" aria-label="'+names[i]+'" aria-pressed="'+(data[key]===i)+'" style="background:'+c+'">'+(data[key]===i?'✓':'')+'</button>').join('')+'</div>'
 show('Equipamento',equipmentPreview()+tabs+choices+palette+'<button class="gold" id="ready">Pronto!</button>')
 const connect=(selector,fn)=>modal.querySelectorAll(selector).forEach((b,i)=>b.onclick=()=>{fn(i);play(660);equipment();update();kit(tab)})
 connect('.tabs button',i=>tab=i)
 connect('.sizes button',i=>data[keySize]=i)
 connect('.palette button',i=>data[key]=i)
 $('ready').onclick=()=>modal.close()
}
$('kit').onclick=()=>kit()
$('bait').onclick=()=>{play(540)
 show(data.count%3===2?'Iscas para tubarão':data.water?'Iscas do mar':'Iscas do rio','<div class="choices">'+baits.map((name,i)=>'<button aria-pressed="'+(data.bait===i)+'">'+lure(i)+'<span><b>'+name+'</b><small>'+optionsFor(i).map(n=>species[n]).join(', ')+'</small></span></button>').join('')+'</div>')
modal.querySelectorAll('.choices button').forEach((el,i)=>el.onclick=()=>{data.bait=i;update();play(650,830);modal.close()})}
const action=$('action')
// Ranking visual dos recortes e das fotos da coleção. Os índices originais
// também identificam a narração e o progresso salvo, por isso não mudam.
const firstCatches=[
 // Rio
 [29,19,1,3,22,21,26,24,0,25,32,28,13,15],
 // Mar
 [4,33,34,48,36,5,46,64,65,43,6,50,38,42],
 // Tubarões
 [10,53,9,60,62,55]
]
function catchZone(){
 return data.count%3===2?2:data.water
}
function optionsFor(bait){
 const zone=catchZone()
 if(data.count<20){
   const available=firstCatches[zone].filter(i=>!data.seen[i])
   const preferred=available.filter(i=>guide[i].lure===bait)
   if(preferred.length)return preferred
   // Com a mesma isca, complete a seleção sem repetir espécies.
   if(available.length)return available
 }
 return catches[zone][bait]
}
function chooseFish(){
 const zone=catchZone()
 const options=optionsFor(data.bait)
 if(data.count<20&&options.some(i=>!data.seen[i])){
   const id=options.find(i=>!data.seen[i])
   const key=zone+'-'+guide[id].lure
   data.rounds[key]=[...(data.rounds[key]||[]),id]
   data.last[key]=id
   return id
 }
 const key=zone+'-'+data.bait
 const fresh=options.filter(i=>!data.seen[i])
 const remaining=options.filter(i=>!(data.rounds[key]||[]).includes(i))
 let pool=fresh.length?fresh:remaining
 if(!pool.length){
   data.rounds[key]=[]
   pool=options.filter(i=>i!==data.last[key])
 }
 const featured=pool.find(i=>['Corvina','Papa-terra','Tucunaré','Peixe-espada'].includes(species[i]))
 const id=(fresh.length?featured:undefined)??pool[Math.floor(Math.random()*pool.length)]
 data.rounds[key]=[...(data.rounds[key]||[]),id]
 data.last[key]=id
 return id
}
let hooked,turns=0,totalTurns=3,extra=0,progress=0
function reelLabel(){
 action.classList.add('reeling')
 action.innerHTML=svg(path('M63 30A25 25 0 1 0 61 49','none',ink,7)+path('M47 26L65 36L74 15',ink,ink,3)+oval(39,35,11,11,'var(--reel)',ink,4))+'<span>Girar!<small>'+turns+' de '+totalTurns+' giros</small></span>'
 action.ariaLabel='Girar a carretilha, '+turns+' de '+totalTurns+' giros'
}
// A ponta flexiona mais do que a base. Os passadores acompanham a curva.
function pullFrame(turn,effort,rotation=turn,tug=0){
 const t=turn/3
 const bend=1-t,dx=-60*bend-35*effort-52*tug,dy=112*bend-53*effort+92*tug
 const size=floatSize()+(1-floatSize())*t
 const near=waterYAt(.62)
 const surface=castY+(near-castY)*Math.min(1,t*1.5)
 const x=castX+(780-castX)*t
 const y=surface-(near-365)*Math.pow(t,3)-40*effort
 const tipX=831+dx,tipY=279+dy
 rodCurve(dx,dy)
 $('line').querySelectorAll('path').forEach(el=>el.setAttribute('d','M'+rodEnd(tipX-8,tipY+8).join(' ')+'L'+x+' '+y))
 $('crank').setAttribute('transform','rotate('+rotation*360+')')
 $('bobber').setAttribute('transform',floatTransform(x,y,size,540))
 $('ripples').setAttribute('transform',floatTransform(x,surface,size,531))
 $('ripples').style.opacity=1-t
 const scale=size*(.6+.14*data.hook+.38*power)*(shark(hooked)?1.25:1)*(1+t*.55)
 $('onHook').setAttribute('transform','translate('+x+' '+y+') rotate('+(-23-41*t+effort*13)+') scale('+scale+') translate(-148 -52)')
 $('onHook').style.opacity=.55+.45*Math.min(1,2*t)
 $('spray').setAttribute('transform','translate('+x+' '+surface+') scale('+size*(effort+.25)+')')
 $('spray').style.opacity=effort
}
function bite(){
 turns=0;hooked=chooseFish();const [lo,hi]=ranges[+shark(hooked)][data.hook];lengthCm=Math.round(lo+(hi-lo)*power)
 totalTurns=3;progress=0
 extra=lengthCm>=42 && Math.random()<.68 ? 1+Math.floor(Math.random()*3) : 0
 $('app').className='pull';action.disabled=false;reelLabel()
 $('onHook').innerHTML=specimen(hooked,'hookedPhoto')
 pullFrame(0,0);play(800,1050)
}
function wind(){
 action.disabled=true;$('album').disabled=true
 play(320,440,570)
 const fighting=turns===1 && extra>0
 const target=fighting ? .75:progress+(3-progress)/(totalTurns-turns)
 if(fighting){
   totalTurns+=extra
   $('distance').textContent='Ele está puxando!'
   $('distance').style.background='#ffed87'
   play(380,260,180)
 }else if(turns>1 && extra){
   $('distance').textContent='Quase lá!'
   $('distance').style.background=''
 }
 const start=performance.now()
 function frame(now){
   const dt=Math.min(1,Math.max(0,(now-start)/(fighting?950:520))),p=dt*dt*(3-2*dt)
   const tug=fighting?Math.sin(Math.PI*p):0
   pullFrame(progress+(target-progress)*p+.6*tug,Math.sin(Math.PI*p),turns+p,tug)
   action.querySelector('svg').style.transform='rotate('+p*360+'deg)'
   if(dt<1)return requestAnimationFrame(frame)
   progress=target;turns++;reelLabel()
   if(turns===totalTurns)landFish()
   else{action.disabled=false;$('album').disabled=false}
 }
 requestAnimationFrame(frame)
}
function landFish(){
 const i=hooked,from=$('onHook').getBoundingClientRect()
 data.count++;data.seen[i]=(data.seen[i]||0)+1;update()
 $('app').className='landed'
 $('trophy').style.width=$('shade').style.width='min('+(38+data.hook*10+power*25)+'vw,'+(26+data.hook*7+power*15)+'vh)'
 $('shade').style.top='calc(54% + min('+(38+data.hook*10+power*25)*.285+'vw,'+(26+data.hook*7+power*15)*.285+'vh))'
 $('report').innerHTML='<strong>'+species[i]+'</strong><span>'+lengthCm+' cm · '+(data.seen[i]===1?'Nova espécie na coleção!':'Na coleção ×'+data.seen[i])+'</span>'
 $('trophy').innerHTML=specimen(i,'catchPhoto',true)
 const to=$('trophy').getBoundingClientRect()
 const a=from.left+from.width/2-to.left-to.width/2,b=from.top+from.height/2-to.top-to.height/2
 $('trophy').animate([{transform:'translate('+a+'px,'+b+'px) rotate(-64deg) scale(.55)'},{transform:'translateY(-22vh) rotate(16deg) scale(.85)'},{transform:'rotate(-6deg)'}],{duration:600,easing:'ease-in-out'})
 play(523,659,784)
 if(data.sound){
   const replay=document.createElement('button')
   replay.id='replay';replay.ariaLabel='Ouvir o nome de novo'
   replay.innerHTML=$('sound').innerHTML
   replay.onclick=()=>announce(i)
   $('report').prepend(replay)
   announce(i,.63)
 }
 $('again').focus()
}
$('again').onclick=()=>{stopVoice();reset();equipment();action.focus()}
let power=0,charging=false,chargeStart,chargeFrame,castX=701,castY=540,lengthCm
let gesture=null
function paintCharge(){
 action.style.transform='translateY('+power*5+'px) scale('+(1-power*.055)+')'
 $('meter').firstChild.style.width=(power*100)+'%'
 $('gear').style.transform='translateX(-50%) rotate('+power*19+'deg)'
}
function charge(){
 if($('app').className||action.disabled)return
 power=0;charging=true;chargeStart=performance.now()
 $('app').className='charging'
 document.querySelectorAll('nav button,.items button,#album').forEach(b=>b.disabled=true)
 action.innerHTML='<span>Solte!<small id="meter"><i></i></small></span>'
 function fill(){
   if(!charging||gesture?.swipe)return
   power=Math.min(1,(performance.now()-chargeStart)/1500)
   paintCharge()
   if(power<1)chargeFrame=requestAnimationFrame(fill)
 }
 fill()
}
function cancelGesture(){
 gesture=null
 if(charging){stopCharge();reset()}
}
function startGesture(e){
 if(e.button!==0||!e.isPrimary||gesture||$('app').className||action.disabled)return
 const onWater=e.currentTarget===world
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,swipe:onWater,dy:0}
 e.currentTarget.setPointerCapture(e.pointerId)
 charge()
 if(onWater)moveGesture(e)
}
function moveGesture(e){
 if(!gesture||gesture.id!==e.pointerId||!charging)return
 const dy=Math.max(0,gesture.y-e.clientY)
 if((!gesture.swipe&&dy<14)||dy<gesture.dy)return
 gesture.swipe=true
 gesture.dy=dy
 power=Math.max(power,Math.min(1,dy/Math.min(150,innerHeight*.20)))
 paintCharge()
 $('app').className='charging dragging'
 $('distance').textContent=dy<14?'↑ Arraste para cima':Math.round(5+power*35)+' m'
 const dx=gesture.dx=e.clientX-gesture.x
 $('aim').setAttribute('d','M'+gesture.x+' '+gesture.y+' Q'+(gesture.x+.25*dx)+' '+(gesture.y-dy*.67)+' '+e.clientX+' '+e.clientY)
}
function endGesture(e){
 if(!gesture||gesture.id!==e.pointerId)return
 moveGesture(e)
 if(gesture.swipe&&gesture.dy<14){cancelGesture();return}
 release()
}
for(const target of [world,action]){
 target.onpointerdown=startGesture
 target.onpointermove=moveGesture
 target.onpointerup=endGesture
 target.onpointercancel=target.onlostpointercapture=e=>{if(e.pointerId===gesture?.id)cancelGesture()}
}
function stopCharge(){
 cancelAnimationFrame(chargeFrame);charging=false
 action.style.transform='';$('gear').style.transform=''
}
// Project the cast into the water between the beach and the distant horizon.
function waterYAt(depth){
 const gear=$('gear')
 const style=getComputedStyle(gear),height=parseFloat(style.height)
 return (innerHeight*(depth-1)+parseFloat(style.bottom)+height)*900/height
}
function targetY(){
 const far=data.water ? .405 : .343
 return waterYAt(far+(.683-far)*Math.pow(1-power,1.35))
}
function floatSize(){return 1-.45*power}
function floatTransform(x,y,scale,anchor){
 return 'translate('+x+' '+y+') scale('+scale+') translate(-701 '+(-anchor)+')'
}
function release(){
 if(!charging)return
 if(!gesture?.swipe)power=Math.min(1,(performance.now()-chargeStart)/1500)
 const swipe=gesture?.swipe
 const sideways=swipe?Math.max(-1,Math.min(1,gesture.dx/(innerWidth*.3))):0
 gesture=null
 stopCharge()
 castX=swipe?701+sideways*225:775-power*207;castY=targetY()
 $('app').className='casting';action.disabled=true
 action.textContent=Math.round(5+power*35)+' m'
 play(360,540,720)
 const start=performance.now()
 action.animate([{transform:'scale(.95)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:360})
 $('gear').animate([{transform:'translateX(-50%) rotate('+power*19+'deg)'},{transform:'translateX(-50%) rotate(-6deg)'},{transform:'translateX(-50%) rotate(0deg)'}],{duration:640,easing:'ease-out'})
 function fly(now){
   const p=Math.min(1,Math.max(0,(now-start)/(850+power*550)))
   const travel=1-Math.pow(1-p,1.55)
   const x=701+(castX-701)*travel
   const y=540+(castY-540)*travel-(160+50*power)*Math.sin(Math.PI*p)
   positionFloat(x,y,1-(1-floatSize())*travel)
   $('ripples').style.opacity=p===1?1:0
   if(p<1)return requestAnimationFrame(fly)
   play(440,220);waitForBite()
 }
 requestAnimationFrame(fly)
}
function positionFloat(x,y,size=1){
 $('bobber').setAttribute('transform',floatTransform(x,y,size,540))
 $('ripples').setAttribute('transform',floatTransform(x,y,size,531))
 $('line').querySelectorAll('path').forEach(el=>el.setAttribute('d','M'+(x)+' '+(y-43*size)+'Q'+x+' '+((y+rodEnd(823,287)[1])*.5)+' '+rodEnd(823,287).join(' ')))
}
action.onkeydown=e=>{
 if([' ','Enter'].includes(e.key)){
   e.preventDefault()
   if(!e.repeat&&!gesture){if($('app').className==='pull')wind();else charge()}
 }
}
action.onkeyup=e=>{if(!gesture&&[' ','Enter'].includes(e.key)){e.preventDefault();release()}}
window.addEventListener('blur',cancelGesture)
action.onclick=()=>{
 if($('app').className==='pull')wind()
 else if(!$('app').className){charge();release()}
}

function reset(){
 $('app').className=''
 action.disabled=false;action.classList.remove('reeling')
 action.removeAttribute('aria-label')
 action.innerHTML='<span>Lançar!<small>Arraste para cima ↑</small></span>'
 document.querySelectorAll('nav button,.items button,#album').forEach(b=>b.disabled=false)
}
function waitForBite(){
 {
   $('ripples').animate([{opacity:1,strokeWidth:5},{opacity:.35},{opacity:1}],{duration:850})
   $('spray').setAttribute('transform','translate('+castX+' '+castY+') scale('+floatSize()*.56+')')
   $('spray').animate([{opacity:0},{opacity:.95,offset:.24},{opacity:0}],{duration:420})
 }
 $('app').className='wait'
 $('distance').textContent='Lançamento de '+Math.round(5+power*35)+' m'
const origin=castX
const dir=Math.abs(origin-701)>65?Math.sign(701-origin):Math.random()<.5?-1:1
const strength=(data.count%3===2?1.22:.94)+data.hook*.065
const distance=(still?22:96)*strength*dir
const start=performance.now()
let last=0,seconds=0
function tick(now){
 const p=Math.min(1,(now-start)/5000)
 if(now-last<32&&p<1){requestAnimationFrame(tick);return}
 last=now
 const left=Math.ceil(5*(1-p))
 if(left!==seconds&&left){action.textContent='Aguarde '+left+' s';seconds=left}
 const ramp=(a,b)=>smooth(Math.min(1,Math.max(0,(p-a)/(b-a))))
 const run=ramp(.04,.25)-.65*ramp(.26,.42)+1.06*ramp(.47,.67)-.63*ramp(.68,.8)+.46*ramp(.82,.96)
 const pulse=(a,b)=>Math.sin(Math.PI*ramp(a,b))
 const jerk=.48*pulse(.06,.25)+.69*pulse(.26,.44)+pulse(.47,.69)+.6*pulse(.68,.81)+pulse(.82,.97)
 const load=ramp(.76,1)
 const size=floatSize()
 castX=origin+run*distance
 const waterY=castY+size*9*Math.sin(5*Math.PI*p)*Math.sin(Math.PI*p)
 const depth=jerk*size*(still?3:22)
 const dx=-60*load-19*jerk+dir*jerk*13,dy=112*load+55*jerk
 const [tx,ty]=rodEnd(823+dx,287+dy)
 rodCurve(dx,dy)
 const offset=(dir*jerk)*14
 $('bobber').setAttribute('transform','rotate('+offset+' '+castX+' '+(waterY+depth)+') '+floatTransform(castX,waterY+depth,size,540))
 $('ripples').setAttribute('transform',floatTransform(castX,waterY,size*(1+.29*jerk),531))
 $('line').querySelectorAll('path').forEach(el=>el.setAttribute('d','M'+tx+' '+ty+'Q'+((tx+castX)*.5-22*(1-load)*(1-jerk))+' '+((ty+waterY)*.5+32*(1-load)*(1-jerk))+' '+castX+' '+(waterY+depth-16*size*(1-load))))
 $('spray').setAttribute('transform','translate('+castX+' '+waterY+') scale('+size*(.12+jerk*.26)+')')
 $('spray').style.opacity=jerk*.78
 if(p<1)requestAnimationFrame(tick)
 else bite()
}
tick(start)}
window.onresize=()=>{
 scene(data.water)
 if(!$('gear').children.length)equipment()
 if($('app').matches('.casting,.wait,.pull')){
   castY=targetY()
   if($('app').className==='wait')positionFloat(castX,castY,floatSize())
   if($('app').className==='pull')pullFrame(progress,0,turns)
 }
}
window.onresize();update();reset()
