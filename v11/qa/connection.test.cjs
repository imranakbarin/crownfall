const {createCanvas,Image}=require('@napi-rs/canvas'),fs=require('fs'),assert=require('assert/strict'),vm=require('vm'),{webcrypto}=require('crypto'),{BroadcastChannel}=require('worker_threads')
class E{constructor(){this.style={};this.hidden=true;this.dataset={};this.value='';this.textContent='';this.children=[];this.checked=true;this.classList={toggle(){}}}append(...x){this.children.push(...x)}setAttribute(){}focus(){}replaceChildren(...x){this.children=x}click(){}}
const path=require('path');process.chdir(path.join(__dirname,'..'));const js=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
function session(){
 const els={view:Object.assign(createCanvas(1100,730),{clientWidth:1100,clientHeight:730}),portrait:createCanvas(600,236),battle:createCanvas(1200,600),field:Object.assign(createCanvas(1140,720),{clientWidth:1140,clientHeight:720}),mini:createCanvas(256,212)}
 const document={body:new E(),getElementById:k=>els[k]??=new E(),createElement:()=>new E(),createTextNode:t=>t,querySelector:k=>els[k]??=new E(),addEventListener(){}}
 const ctx=vm.createContext({document,Image,devicePixelRatio:1,requestAnimationFrame:()=>{},window:{addEventListener(){}},confirm:()=>true,localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]??null}},console,performance,crypto:webcrypto,BroadcastChannel,setTimeout,clearTimeout,setInterval,clearInterval})
 vm.runInContext(js,ctx)
 return {run:s=>vm.runInContext(s,ctx),els}
}
const wait=async(fn,label)=>{for(let i=0;i<80;i++){if(fn())return;await new Promise(r=>setTimeout(r,40))}throw Error('Timed out: '+label)}
;(async()=>{
 const host=session(),guest=session(),third=session()
 const all=[host,guest,third]
 try {
 host.run("$('difficulty5').value='relaxed';$('house6').value='0';$('frontier').onclick();$('transport10').value='local';connect9('host')")
 await wait(()=>host.run('net9.stage===1'),'host registration')
 const code=host.run('net9.code')
 guest.run("$('transport10').value='local';$('roomCode9').value='"+code+"';connect9('guest')")
 await wait(()=>guest.run('net9.connected')&&host.run('net9.connected'),'shared campaign')
 assert.equal(guest.run('net9.stage'),3);assert.equal(guest.run('war.sites[0].name'),host.run('war.sites[0].name'))
 assert.equal(guest.run('warOpen'),true)
 // issue valid ally order: host must acknowledge and guest must clear pending
 guest.run("war.selected=[war.units.find(u=>!u.f).id];orderOperation11(3)")
 await wait(()=>host.run('net9.lastSeq===1')&&guest.run('net9.pendingSeq===0&&net9.lastAck===1'),'guest order acknowledgement')
 assert.equal(host.run('war.units.find(u=>!u.f).goal.x'),host.run('war.sites[3].x'))
 third.run("$('transport10').value='local';$('roomCode9').value='"+code+"';connect9('guest')")
 await wait(()=>third.run("net9.role==='solo'&&$('roomStatus9').textContent.includes('room full')"),'third browser rejection')
 guest.run('closeNet9()')
 await wait(()=>host.run('!net9.connected&&!net9.link'),'guest disconnect')
 guest.run("$('transport10').value='local';$('roomCode9').value='"+code+"';connect9('guest')")
 await wait(()=>guest.run('net9.connected')&&host.run('net9.connected'),'rejoin same code')
 assert.equal(guest.run('net9.stage'),3)
 guest.run('net9.lastSnapshot=performance.now()-15000;war.selected=[war.units.find(u=>!u.f).id];orderLand9(950,950)')
 assert.equal(guest.run('net9.seq'),0)
 console.log('PASS local transport host/guest snapshot, authoritative command and acknowledgement, full-room rejection, disconnect, rejoin and stale-command rejection')
 } finally {for(const c of all)c.run('closeNet9()')}
})().catch(e=>{console.error(e);process.exitCode=1})
