const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const catalog = require('../src/especies.json')
const atlas = require('../src/pranchas.json')
const html = fs.readFileSync('game/index.html','utf8')
for (const f of catalog) {
  assert.ok(f.done, f.name)
  assert.ok(!html.includes(fs.readFileSync('assets/'+f.photo).toString('base64')), 'Foto no jogo: '+f.name)
}
for (const [,,file] of Object.values(atlas)) {
  assert.ok(html.includes(fs.readFileSync('assets/'+file).toString('base64')), 'Faltou '+file)
}
;(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
  try {
    const p=await browser.newPage({viewport:{width:390,height:740},isMobile:true,hasTouch:true})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto('http://localhost:3000/')
    await p.waitForSelector('#action span')
    const checks=await p.evaluate(fish=>{
      data.sound=false
      let checked=0
      function check(where,f){
        const root=document.querySelector(where)
        const svg=root.querySelector('.specArt')
        const [key,...box]=f.art
        const areas=[box,...(f.extras||[])]
        const clip=$('crop-'+f.id)
        const bounds=svg?.getBoundingClientRect()
        if(!svg || !bounds.width || !bounds.height || +svg.dataset.species!==f.id ||
           root.querySelector('img') || svg.querySelector('use').getAttribute('href')!=='#sheet-'+key ||
           svg.querySelector('g').getAttribute('clip-path')!=='url(#crop-'+f.id+')' ||
           !clip || clip.children.length!==areas.length ||
           areas.some((area,n)=>area.some((v,j)=>v!==+clip.children[n].getAttribute(['x','y','width','height'][j])))){
          throw Error(f.name+' em '+where)
        }
        checked++
      }
      for(const zone of [0,1,2]){
        gallery(zone)
        for(const f of fish.filter(f=>f.zone===zone))check('.entry[data-idx="'+f.id+'"]',f)
      }
      for(const f of fish){
        detail(f.id)
        check('.artwork',f)
        modal.close()
        // Simula a escolha aleatória para cobrir todas as espécies de forma determinística.
        chooseFish=()=>f.id
        data.water=f.zone===0?0:1
        bite()
        check('#onHook',f)
        landFish()
        check('#trophy',f)
        reset()
      }
      return checked
    },catalog)
    assert.equal(checks,4*catalog.length)
    assert.deepEqual(errors,[])
    console.log(catalog.length+' espécies, '+checks+' exibições conferidas, sem fotos no jogo.')
  } finally {await browser.close()}
})()
