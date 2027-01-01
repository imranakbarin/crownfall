const {createCanvas,Image}=require('@napi-rs/canvas'),fs=require('fs'),assert=require('assert/strict')
class E{constructor(){this.style={};this.hidden=true;this.dataset={};this.value='';this.textContent='';this.children=[];this.checked=true}append(...x){this.children.push(...x)}setAttribute(){}focus(){}replaceChildren(...x){this.children=x}click(){}}
const els={view:Object.assign(createCanvas(1100,730),{clientWidth:1100,clientHeight:730}),portrait:createCanvas(600,236),battle:createCanvas(1200,600),field:Object.assign(createCanvas(1140,720),{clientWidth:1140,clientHeight:720}),mini:createCanvas(256,212),ordersMap11:createCanvas(1140,720)}
const document={body:new E(),getElementById:k=>els[k]??=new E(),createElement:()=>new E(),createTextNode:t=>t,querySelector:k=>els[k]??=new E(),addEventListener(){}},devicePixelRatio=1,requestAnimationFrame=()=>{},window={addEventListener(){}},confirm=()=>true,localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]??null}}
const path=require('path');process.chdir(path.join(__dirname,'..'))
eval(fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]+String.raw`
;(async()=>{
 await Promise.all([grass.decode(),atlas.decode(),worldArt.decode(),shipArt7.decode(),cityArt8.decode()])
 assert.equal(worldArt.width,1586);assert.equal(atlas.width,1254);assert.equal(shipArt7.width,1536)
 $('difficulty5').value='relaxed';$('house6').value='0';$('fog6').checked=true;$('frontier').onclick()
 const b=war
 setTab(5);hudWar();const first=councilModel11(b);assert(first.known.some(q=>q.name==='Millford'));assert(!first.known.some(q=>q.name==='Redwall'));assert.equal(first.troops.length,1)
 assignGroup11(0);assert.equal(groups11[0].length,1);b.selected=[];recallGroup11(0);assert.equal(b.selected.length,1)
 assert.equal(orderOperation11(3),true);assert(b.units.find(u=>!u.f).goal)
 Object.assign(cam,{x:710,y:1050,s:.83,w:1140,h:720,ready:true});drawOrders11(b,cam)
 assert(els.ordersMap11.getContext('2d').getImageData(0,0,1140,720).data.some(x=>x>0))
 $('overlay11').onclick();drawOrders11(b,cam);assert(!els.ordersMap11.getContext('2d').getImageData(0,0,1140,720).data.some(x=>x>0));$('overlay11').onclick()
 resetCouncil11();assert.equal(groups11[0].length,0)
 resetCouncil11();b.units.find(u=>!u.f).goal=null
 assert.equal(progress10(b).length,7);assert.equal(progress10(b).filter(x=>x.done).length,0)
 $('coach5').onclick();for(let i=0;i<180;i++)stepWar(b,.05);assert(has(b,0))
 hudWar();$('coach5').onclick();for(let i=0;i<200;i++)stepWar(b,.05);assert.equal(b.sites[3].owner,0);assert.equal(progress10(b).filter(x=>x.done).length,2)
 Object.assign(cam,{x:710,y:1050,s:.83,w:1140,h:720,ready:true});engine.field(b,cam);assert(els.field.toBuffer('image/png').length>10000)
 const snap=encode5(b);assert.equal(restore5(snap).b.sites[3].owner,0)
 const u=b.units.find(u=>!u.f);assert(validCommand9({type:'order',protocol:11,seq:1,kind:'land',x:1000,y:1000,ids:[u.id],form:0,stance:0},b,0))
 console.log('PASS assets, campaign, council fog-of-war, tactical groups, operation orders, overlay toggle, save and room validation')
})().catch(e=>{console.error(e);process.exitCode=1})
`)
