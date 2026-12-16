// A viagem usa a fauna de água doce. O barco é um ponto de pesca, não um bioma.
const shoreY=524, bankSpan=2020, tripSeconds=54
let panorama

// Alinha as duas margens pela linha d'água e costura os extremos na mata.
// O último trecho se une ao primeiro sem um salto na volta.
function makePanorama(){
 const strip=document.createElement('canvas')
 strip.width=bankSpan*2;strip.height=724
 const brush=strip.getContext('2d')
 const banks=[views[4],views[5]]
 function paint(idx,sx,dx,width){
   const img=banks[idx],edge=[524,553][idx]
   brush.drawImage(img,sx,0,width,edge,dx,0,width,shoreY)
   brush.drawImage(img,sx,edge,width,img.height-edge,dx,shoreY,width,strip.height-shoreY)
 }
 for(let i=0;i<2;i++)paint(i,0,i*bankSpan,bankSpan)
 const overlap=banks[0].width-bankSpan
 for(let i=0;i<2;i++){
   for(let x=0;x<overlap;x+=2){
     brush.globalAlpha=1-smooth(x/overlap)
     paint(1-i,bankSpan+x,bankSpan*i+x,2)
   }
 }
 return strip
}

function riverTrip(w,h,t){
 if(!panorama)panorama=makePanorama()
 const shore=Math.round(h*(.39+.0025*wave(t*2.1)))
 const scale=Math.max(shore/shoreY,w*.95/bankSpan)
 const scroll=panorama.width*t/tripSeconds
 const left=365+scroll-.50*w/scale
 // A janela da câmera pode atravessar a emenda durante a viagem.
 function slice(x,sy,sh,y,height){
   const src=fract(x/panorama.width)*panorama.width
   const first=Math.min(w/scale,panorama.width-src)
   const cut=Math.round(first*scale)
   if(cut)ctx.drawImage(panorama,src,sy,first,sh,0,y,cut,height)
   if(cut<w)ctx.drawImage(panorama,0,sy,(w-cut)/scale,sh,cut,y,w-cut,height)
 }
 slice(left,0,shoreY,0,shore)
 // A superfície corre em direção à proa. Os reflexos distantes acompanham a margem.
 const step=Math.max(1,Math.ceil((h-shore)/190))
 const water=panorama.height-shoreY
 for(let y=shore;y<h;y+=step){
   const d=(y-shore)/(h-shore)
   const ripple=wave(84*d-t*4.2)+.53*wave(151*d-t*6.1)
   const src=shoreY+water*(.98*d+.004*ripple*Math.min(1,d*13))
   const shift=(5+9*d)*ripple*Math.min(1,d*14)
   slice(left+shift,src,Math.max(1,water*step/(h-shore)),y,step)
 }
 const depth=ctx.createLinearGradient(0,shore,0,h)
 depth.addColorStop(0,'#083c4100');depth.addColorStop(.39,'#0077886e');depth.addColorStop(1,'#003d56ca')
 ctx.fillStyle=depth;ctx.fillRect(0,shore,w,h-shore)
 // Filetes e gotículas da queda d'água junto às pedras.
 const fallX=(1678-left)-panorama.width*Math.floor((1678-left+100)/panorama.width)
 if(fallX*scale<w+100){
   ctx.save();ctx.translate(fallX*scale,shore);ctx.scale(scale,shore/shoreY)
   for(let i=0;i<44;i++){
     const a=fract(t*(.84+.3*fract(i*.19))+i*.167)
     const x=(fract(i*.618)-.5)*93
     blob(x+18*(1-a),-148+141*a*a,1.3,2+10*a,'#ecffff75',.09)
     blob(x*1.56+2*wave(i),-6-16*a*(1-a),2+4*a,1+a,'#f4ffff99')
   }
   ctx.restore()
 }
 // Motes de espuma têm velocidade aparente maior quando passam perto do barco.
 for(let j=0;j<85;j++){
   const p=fract(j*.671+t*.12),d=p*p
   const x=fract(j*.373-t*.026-d*.23)*w
   const y=shore+(h-shore)*d
   const shine=.38+.31*wave(t*4+j*14)
   ctx.globalAlpha=shine*p
   blob(x,y,(1+10*d)*shine,.6+d,'#effffd',-.07)
 }
 ctx.globalAlpha=1
}

// Jacaré-açu à superfície, com reflexo, rastro em V e um breve mergulho.
function caiman(w,h,t){
 const age=(t+4.25)%17
 if(age>12)return
 const L=Math.min(w*.54,h*.39)
 const x=w+L*.58-(w+L*1.16)*age/12
 const y=h*(.493+.012*wave(t*.65))
 const dive=smooth(Math.max(0,1-Math.abs(age-7.45)*1.12))
 ctx.save()
 ctx.translate(x,y);ctx.scale(L,L)
 const height=.102,base=-height+dive*.108+.004*wave(3*t)
 ctx.save()
 ctx.beginPath();ctx.rect(-.52,-.16,1.05,.16);ctx.clip()
 ctx.drawImage(views[7],0,255,2172,220,-.5,base,1,height)
 ctx.restore()
 ctx.globalAlpha=.23*(1-dive)
 ctx.save();ctx.scale(1,-.48)
 ctx.drawImage(views[7],0,255,2172,220,-.5,-height,1,height)
 ctx.restore()
 ctx.globalAlpha=1
 for(let i=0;i<4;i++){
   const f=fract(i/4+t*.77)
   ctx.lineWidth=.0035
   ctx.strokeStyle='rgba(232,255,254,'+(.75*(1-f))+')'
   ctx.beginPath();ctx.ellipse(.04+f*.16,.007,.53+f*.14,.008+f*.05,0,0,Math.PI);ctx.stroke()
 }
 strokeLine([[-.48,.002],[-.34,.008],[-.08,.002],[.18,.009],[.48,0]],'#e8f6daa8',.006)
 ctx.restore()
}

// Vitória-régia com borda alta, nervuras radiais e flor, na água mais próxima.
function lily(x,y,r,flower,t){
 ctx.save();ctx.translate(x,y);ctx.rotate(.03*wave(2*t+x*.01));ctx.scale(r,r)
 blob(.06,.08,1.04,.34,'#002f3585')
 blob(0,.04,1,.32,'#3a6a24')
 blob(0,0,1,.32,'#c8dc5f')
 blob(0,0,.97,.30,'#69a139')
 for(let i=0;i<15;i++){
   const angle=i*TAU/15
   strokeLine([[0,0],[.9*Math.cos(angle),.27*wave(angle)]],'#b0d451a6',.018)
 }
 if(flower){
   for(let j=0;j<9;j++){
     const a=(j-4)*.34
     blob(.29*wave(a),-.27*Math.cos(a),.093,.32,j%2?'#ffb6cf':'#fff1ec',a)
   }
   blob(0,-.12,.165,.092,'#ffc849')
 }
 ctx.restore()
}

function bow(w,h,t,landed){
 // Nos monitores largos o casco segue para fora da tela, sem expor o corte da foto.
 const size=landed?Math.max(2.24*h,1.05*w):Math.max(.72*h,.93*w)
 const height=landed?1.12*h:Math.min(size*.5,.475*h)
 const tip=landed?-.088*h:.682*h
 const pitch=h*.006*(wave(t*2.1)+.36*wave(t*3.6))
 ctx.save()
 ctx.translate(w*.5,tip+height+pitch)
 ctx.rotate(.012*wave(t*1.45))
 if(!landed){
   // As duas marolas divergem da ponta do casco à medida que a espuma se desfaz.
   for(const side of [-1,1]){
     for(let i=0;i<100;i++){
       const d=fract(i*.731+t*.72),spread=fract(i*.374)
       const x=side*size*(.028+.54*d+.055*spread+.017*wave(i*3+t*5))
       const y=height*(-.899+.78*d-.084*spread)
       ctx.globalAlpha=(1-d)*Math.min(1,d*6)*.87
       blob(x,y,(.006+.008*spread)*size,.006*height,'#e4fffd',side*.45)
       blob(x*1.05,y-height*.04,1+spread*1.4,1+spread,'#ecffff')
     }
   }
   ctx.globalAlpha=1
 }
 ctx.drawImage(views[6],-size/2,-height,size,height)
 ctx.restore()
}

function boatFrame(w,h,landed){
 const t=habitatTime-riverStart
 if(!panorama&&!views.slice(4,8).every(img=>img.naturalWidth))return
 riverTrip(w,h,t)
 if(!landed){
   wildlife(w,h,habitatTime,false)
   caiman(w,h,t)
   const r=Math.min(w,h)*.08
   const x=w+4*r-(w+8*r)*fract(t/11+.68)
   lily(x+1.5*r,h*.67,r*.67,false,t)
   lily(x,h*.69,r,true,t)
   lily(x-1.4*r,h*.715,r*.56,false,t)
 }
 bow(w,h,t,landed)
 weather(w,h,habitatTime)
}
