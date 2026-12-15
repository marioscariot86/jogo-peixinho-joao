// Uma imagem por prancha, compartilhada pela linha, pela captura e pelo álbum.
const sheets=__PACK_sheets__
const artBounds=__PACK_artBounds__
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs id="fishDefs"></defs></svg>')
const fishDefs=document.getElementById('fishDefs')
function renderArt(i,onLine=false){
 const [key,...boxes]=artBounds[i]
 const sheetId='sheet-'+key,clipId='crop-'+i
 if(!document.getElementById(sheetId)){
   const [width,height,src]=sheets[key]
   fishDefs.insertAdjacentHTML('beforeend','<image id="'+sheetId+'" width="'+width+'" height="'+height+'" href="'+src+'"/>')
 }
 // Recortes adicionais incluem pontas de nadadeiras sem mostrar o peixe vizinho.
 if(!document.getElementById(clipId)){
   const regions=boxes.map(([x,y,w,h])=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>').join('')
   fishDefs.insertAdjacentHTML('beforeend','<clipPath id="'+clipId+'">'+regions+'</clipPath>')
 }
 const x=Math.min(...boxes.map(b=>b[0])),y=Math.min(...boxes.map(b=>b[1]))
 const w=Math.max(...boxes.map(b=>b[0]+b[2]))-x,h=Math.max(...boxes.map(b=>b[1]+b[3]))-y
 const scale=Math.min(149/w,103/h)
 const size=onLine?'x="'+(148-w*scale)+'" y="'+(52-h*scale/2)+'" width="'+(w*scale)+'" height="'+(h*scale)+'"':'width="160"'
 return '<svg class="specArt" aria-hidden="true" data-species="'+i+'" '+size+' viewBox="'+[x,y,w,h].join(' ')+'" style="overflow:hidden">'+
    '<g clip-path="url(#'+clipId+')"><use href="#'+sheetId+'"/></g></svg>'
}
