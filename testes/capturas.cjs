const fs=require('fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('game/index.html','utf8')
const guide=JSON.parse(src.match(/const guide=(.*)/)[1]).map(({name,zone,lure})=>({name,zone,lure}))
const species=guide.map(f=>f.name)
let data
const {chooseFish,optionsFor,firstCatches}=eval('(()=>{'+src.match(/const catches=.*/)[0]+'\n'+src.slice(src.indexOf('const firstCatches='),src.indexOf('let hooked,'))+';return {chooseFish,optionsFor,firstCatches}})()')
for(let test=0;test<506;test++){
 data={count:0,seen:{},rounds:{},last:{}}
 for(let i=0;i<100;i++){
 data.water=test<6?test%2:Math.floor(Math.random()*2)
 data.bait=test<6?Math.floor(test/2):Math.floor(Math.random()*3)
 const options=optionsFor(data.bait)
 const id=chooseFish(),zone=i%3===2?2:data.water
 assert.equal(guide[id].zone,zone)
 assert(options.includes(id))
 if(i<20){
 assert(firstCatches[zone].includes(id))
 assert(!data.seen[id])
 if(firstCatches[zone].some(j=>!data.seen[j]&&guide[j].lure===data.bait))assert.equal(guide[id].lure,data.bait)
 }else assert.equal(guide[id].lure,data.bait)
 data.seen[id]=(data.seen[id]||0)+1;data.count++
 if(i===19)assert.equal(Object.keys(data.seen).length,20)
 }
}
console.log('506 jogos com 100 capturas cada, OK')
