// Teste isolado do arquivo completo, sem gravação no perfil do jogador.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
;(async()=>{
  const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']})
  try{
    const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:816}})
    page.setDefaultTimeout(22000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const url='http://localhost:3000/'
    await page.route(url,r=>r.fulfill({path:path.resolve(__dirname,'../game/index.html'),contentType:'text/html'}))
    await page.goto(url)
    await page.waitForSelector('#action span')
    await page.tap('#boat')
    await page.waitForFunction(()=>panorama&&$('boat').getAttribute('aria-pressed')==='true')
    for(const [width,height] of [[320,568],[390,816],[446,932],[491,900],[844,390],[1366,768],[390,816]]){
      await page.setViewportSize({width,height})
      assert.ok(await page.evaluate(()=>{
        const box=s=>document.querySelector(s).getBoundingClientRect()
        return box('nav').right<box('#album').left&&box('#sound').right<=innerWidth&&box('#kit').right<box('#action').left
      }), 'Controles sobrepostos em '+width+'×'+height)
    }
    const sky=()=>page.evaluate(()=>$('world').getContext('2d').getImageData(0,Math.floor(world.height*.29),world.width,1).data.join(','))
    const start=await sky()
    await page.tap('#bait')
    assert.equal(await page.innerText('dialog h2'),'Iscas do rio')
    await page.tap('.choices button:nth-child(3)')
    const c=await page.context().newCDPSession(page)
    const touch=(type,x,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
    await touch('touchStart',180,520);await touch('touchMove',186,327);await touch('touchEnd')
    await page.waitForSelector('.wait')
    assert.ok(await page.isDisabled('#sea'))
    assert.equal(await page.innerText('#distance'),'Lançamento de 40 m')
    const pos=await page.evaluate(()=>({y:$('ripples').getBoundingClientRect().top/innerHeight, x:castX}))
    assert.ok(pos.y>.39&&pos.y<.47)
    await page.waitForSelector('.pull')
    assert.notEqual(start,await sky())
    assert.ok(await page.evaluate(x=>Math.abs(castX-x)>5&&guide[hooked].zone===0,pos.x))
    for(let j=0;j<6;j++){
      await page.tap('#action')
      await page.waitForSelector('.landed, #action:enabled')
      if(await page.isVisible('#landing'))break
    }
    await page.waitForSelector('.landed #trophy svg')
    assert.equal(await page.innerText('#report strong'),'Tucunaré')
    await page.tap('#again')
    await page.reload()
    await page.waitForSelector('#boat[aria-pressed=true]')
    assert.deepEqual(await page.evaluate(()=>[data.water,data.boat,data.count,data.seen[1]]),[0,true,1,1])
    await page.tap('#album')
    assert.equal(await page.innerText('.tabs button[aria-pressed=true]'),'Rio')
    await page.tap('.close')
    await page.tap('#sea')
    assert.deepEqual(await page.evaluate(()=>[data.water,data.boat]),[1,false])
    await page.tap('#river')
    assert.deepEqual(await page.evaluate(()=>[data.water,data.boat]),[0,false])
    await page.tap('#boat')
    assert.equal(await page.evaluate(()=>{data.count=2;return guide[chooseFish()].zone}),2)
    assert.deepEqual(errors,[])
    console.log('Barco OK • movimento, controles, lançamento a 40 m, tucunaré, coleção, ambientes e 3ª captura')
  }finally{await browser.close()}
})()
