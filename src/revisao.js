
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

const guide=__PACK_guide__

const $=id=>document.getElementById(id)
let choices={}
try{choices=JSON.parse(localStorage.fishReview1||'{}')}catch{}
const order=guide.map((_,i)=>i).sort((a,b)=>Number(guide[a].done)-Number(guide[b].done))
let pos=Math.max(0,order.indexOf(Number(location.hash.slice(1)||0)))
$('fish').innerHTML=order.map((n,i)=>'<option value="'+i+'">'+(i+1)+' / 67 · '+guide[n].name+(guide[n].done?' ✓':'')+'</option>').join('')
function draw(){
 const i=order[pos],f=guide[i],grade=f.grade.split('').map(Number)
 $('fish').value=pos
 const label=f.done?'Aprovada e aplicada':({'Aprovar':'Aprovação marcada','Manter foto':'Manter foto','Refazer':'Pedir nova versão'})[choices[i]]||'Aguardando aprovação'
 $('card').innerHTML='<header><h1>'+f.name+'</h1><mark>'+label+'</mark></header><i>'+f.taxon+'</i> · '+['Rio','Mar','Tubarões'][f.zone]+
 '<div class="pair"><figure><figcaption>Foto original</figcaption><div><img alt="Foto de '+f.name+'" src="'+f.photo+'"></div></figure><figure><figcaption>Recriação com IA</figcaption><div>'+renderArt(i)+'</div></figure></div><small>'+f.author+' · <a href="'+f.url+'" target="_blank" rel="noopener">Fonte da foto</a> · '+f.license+'</small>'+
 '<section>'+['Perfil','Contraste','Recorte'].map((s,j)=>'<span>'+s+' '+grade[j]+'/2</span>').join('')+'</section><p id="note">'+f.review+'</p>'+
 '<div id="links">'+f.links.map((n,j)=>'<a target="_blank" rel="noopener" href="'+n+'">'+['GBIF','iNaturalist','Foto 1','Foto 2','Foto 3'][j]+'</a>').join('')+'</div>'
 $('buttons').innerHTML=f.done?'<b>Esta ilustração já está no jogo.</b>':['Aprovar','Manter foto','Refazer'].map(n=>'<button class="'+(choices[i]===n?'active':'')+'">'+n+'</button>').join('')
 $('buttons').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 choices[i]=btn.textContent
 try{localStorage.fishReview1=JSON.stringify(choices)}catch{}
 draw()
 })
 $('status').textContent=Object.keys(choices).length+' de 48 novas propostas avaliadas. As escolhas ficam neste navegador. Para aplicá-las, copie e envie as decisões no chat.'
 $('prev').disabled=pos===0;$('next').disabled=pos===66;$('out').hidden=true
}
function go(n){pos=n;location.hash=order[n];draw();window.scrollTo(0,0)}
$('fish').onchange=e=>go(+e.target.value)
$('prev').onclick=()=>go(pos-1);$('next').onclick=()=>go(pos+1)
$('copy').onclick=async()=>{
 const s=Object.entries(choices).map(([i,v])=>guide[i].name+' — '+v).join('\n')
 if(!s){$('copy').textContent='Escolha uma opção primeiro';return}
 $('out').hidden=false;$('out').value=s;$('out').select()
 try{await navigator.clipboard.writeText(s);$('copy').textContent='Copiado!'}catch{$('copy').textContent='Copie o texto selecionado'}
}
draw()
