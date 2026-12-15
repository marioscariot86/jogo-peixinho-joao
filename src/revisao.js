const guide=__PACK_guide__

const $=id=>document.getElementById(id)
let choices={}
try{choices=JSON.parse(localStorage.fishReview1||'{}')}catch{}
const pending=guide.filter(f=>!f.done)
const order=guide.map((_,i)=>i).sort((a,b)=>Number(guide[a].done)-Number(guide[b].done))
let pos=Math.max(0,order.indexOf(Number(location.hash.slice(1)||0)))
$('fish').innerHTML=order.map((n,i)=>'<option value="'+i+'">'+(i+1)+' / '+guide.length+' · '+guide[n].name+(guide[n].done?' ✓':'')+'</option>').join('')
function draw(){
 const i=order[pos],f=guide[i],grade=f.grade.split('').map(Number)
 $('fish').value=pos
 const label=f.done?'Aprovada e aplicada':({'Aprovar':'Aprovação marcada','Manter foto':'Manter foto','Refazer':'Pedir nova versão'})[choices[i]]||'Aguardando aprovação'
 $('card').innerHTML='<header><h1>'+f.name+'</h1><mark>'+label+'</mark></header><i>'+f.taxon+'</i> · '+['Rio','Mar','Tubarões'][f.zone]+
 '<figure><figcaption>Ilustração do jogo · IA</figcaption><div>'+renderArt(i)+'</div></figure>'+
 '<details id="compare"><summary>Comparar com a foto original</summary><figure><div><img alt="Foto de '+f.name+'" src="'+f.photo+'"></div></figure><small>'+f.author+' · <a href="'+f.url+'" target="_blank" rel="noopener">Fonte da foto</a> · '+f.license+'</small>'+
 '<section>'+['Perfil','Contraste','Recorte'].map((s,j)=>'<span>'+s+' '+grade[j]+'/2</span>').join('')+'</section><p id="note">'+f.review+'</p>'+
 '<div id="links">'+f.links.map((n,j)=>'<a target="_blank" rel="noopener" href="'+n+'">'+['GBIF','iNaturalist','Foto 1','Foto 2','Foto 3'][j]+'</a>').join('')+'</div></details>'
 $('buttons').innerHTML=f.done?'<b>Esta ilustração já está no jogo.</b>':['Aprovar','Manter foto','Refazer'].map(n=>'<button class="'+(choices[i]===n?'active':'')+'">'+n+'</button>').join('')
 $('buttons').querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
 choices[i]=btn.textContent
 try{localStorage.fishReview1=JSON.stringify(choices)}catch{}
 draw()
 })
 $('copy').hidden=!pending.length
 $('status').textContent=pending.length
   ? pending.filter(f=>choices[f.id]).length+' de '+pending.length+' propostas avaliadas. Copie e envie as decisões no chat.'
   : guide.length+' de '+guide.length+' ilustrações aplicadas no jogo.'
 $('prev').disabled=pos===0;$('next').disabled=pos===order.length-1;$('out').hidden=true
}
function go(n){pos=n;location.hash=order[n];draw();window.scrollTo(0,0)}
$('fish').onchange=e=>go(+e.target.value)
$('prev').onclick=()=>go(pos-1);$('next').onclick=()=>go(pos+1)
$('copy').onclick=async()=>{
 const s=Object.entries(choices).filter(([i])=>!guide[i].done).map(([i,v])=>guide[i].name+' — '+v).join('\n')
 if(!s){$('copy').textContent='Escolha uma opção primeiro';return}
 $('out').hidden=false;$('out').value=s;$('out').select()
 try{await navigator.clipboard.writeText(s);$('copy').textContent='Copiado!'}catch{$('copy').textContent='Copie o texto selecionado'}
}
draw()
