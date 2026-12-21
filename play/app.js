import {initialRoom,changeRoom,projectRoom} from "./core.js";
import {mountBoard,renderBoard} from "./board.js?v=terrain-v1";
const $=id=>document.getElementById(id);
const codePattern=/^[A-F0-9]{16}$/;
const tokenPattern=/^[a-f0-9]{32}$/;
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,"0")).join("");
const peerId=code=>"crownfall-frontier-v2-"+code.toLowerCase();
const guestPeerId=()=>"crownfall-frontier-guest-"+randomHex(16);
const timeoutDetails={
 signaling:"Could not reach the room directory. Check your internet connection and try again.",
 opening:"The room directory connected, but the game connection did not open. Check that the host is online and try a network that allows WebRTC.",
 welcoming:"The game connection opened, but the host did not confirm your seat. Ask the host to check the room, then retry.",
};
const params=new URLSearchParams(location.search);
let peer=null,host=false,room=null,me=null,code="",link=null,token="",pending=false,busy=false,connected=false,generation=0,timer=null;
const connections=new Map(),secrets=new Map();
const status=t=>{$("status").textContent=t};
const error=t=>{$("error").textContent=t||""};
const cleanName=()=>$("name").value.trim().slice(0,24);
function stored(key,value){try{if(value!==undefined)sessionStorage.setItem(key,value);return sessionStorage.getItem(key)||""}catch{return ""}}
function setPending(v){pending=v;render()}
function clearTimer(){clearTimeout(timer);timer=null}
function send(c,m){if(!c?.open)return false;try{c.send(m);return true}catch{return false}}
function broadcast(){for(const c of connections.values())send(c,{type:"snapshot",room:projectRoom(room)});render()}
function act(a){const r=changeRoom(room,a);if(!r.ok){error(r.reason);return false}room=r.state;error("");broadcast();return true}
function reset(){
 generation++;clearTimer();const old=peer;peer=null;link=null;connected=false;pending=false;busy=false;room=null;me=null;host=false;connections.clear();secrets.clear();
 if(old)try{old.destroy()}catch{}
 render();
}
function exit(){if(host&&room&&!confirm("Closing this host ends the live room. This prototype cannot restore it. Leave anyway?"))return;reset();status("Ready to create or join a room.");error("")}
function nullRoom(){return {game:null}}
function render(){
 $("entry").hidden=!!room;$("lobby").hidden=!room;
 $("create").disabled=busy;$("join").disabled=busy;$("cancel").hidden=!busy;
 if(!room){renderBoard(nullRoom(),null,false);return;}
 $("roomCode").textContent=room.code;$("phase").textContent=room.phase==="lobby"?"Waiting room":"Frontier campaign";$("revision").textContent="Revision "+room.revision;
 $("authority").textContent=host?"You are the host. Keep this tab open.":connected?"Connected to host":"Host connection lost";
 $("players").replaceChildren();
 for(const p of room.players){
  const item=document.createElement("div");item.className="player";
  const head=document.createElement("div");head.className="player-head";
  const name=document.createElement("strong");name.textContent=p.name+(p.id===me?" (you)":"");head.append(name);
  const tag=document.createElement("span");tag.className="tag";tag.textContent=p.id==="host"?"Host":p.online?"Guest":"Offline";head.append(tag);
  const detail=document.createElement("p");detail.textContent=room.phase==="lobby"?(p.online?(p.ready?"Ready":"Not ready"):"Disconnected"):(host?Object.hasOwn(room.game.orders,p.id):room.game.locked.includes(p.id))?"Order locked":p.online?"Planning":"Offline";
  item.append(head,detail);$("players").append(item);
 }
 const self=room.players.find(p=>p.id===me),can=connected&&!pending&&!!self;
 $("ready").hidden=room.phase!=="lobby";$("ready").textContent=self?.ready?"Not ready":"I'm ready";$("ready").disabled=!can;
 $("start").hidden=!host||room.phase!=="lobby";$("start").disabled=!can||room.players.length<2||!room.players.every(p=>p.online&&p.ready);
 renderBoard(host?projectRoom(room):room,me,can);
 $("reconnect").hidden=host||connected;$("copy").disabled=!connected;
 $("hint").textContent=room.phase==="lobby"?"Invite at least one guest. Everyone must be ready before the host starts.":"Plan a claim, fortification or hold. All locked orders resolve simultaneously.";
}
function attachHost(c,gen){
 if(gen!==generation||!host){c.close();return}
 let seat=null,helloTimer=setTimeout(()=>{if(!seat)c.close()},12000);
 c.on("data",m=>{
  if(gen!==generation||!room||!m||typeof m!=="object")return;
  if(!seat){
   if(m.type!=="hello"||m.protocol!==2||!tokenPattern.test(m.token||"")||typeof m.name!=="string"||!m.name.trim()||m.name.length>24){send(c,{type:"reject",reason:"Invalid guest handshake"});setTimeout(()=>c.close(),150);return}
   const existing=secrets.get(m.token);
   if(existing&&connections.has(existing)){send(c,{type:"reject",reason:"This guest is already connected. Use another window or private profile."});setTimeout(()=>c.close(),150);return}
   const id=existing||"guest-"+randomHex(8);
   const r=changeRoom(room,existing?{type:"online",id,value:true}:{type:"join",id,name:m.name});
   if(!r.ok){send(c,{type:"reject",reason:r.reason});setTimeout(()=>c.close(),150);return}
   room=r.state;seat=id;secrets.set(m.token,id);connections.set(id,c);clearTimeout(helloTimer);
   send(c,{type:"welcome",id,room:projectRoom(room)});broadcast();return;
  }
  if(connections.get(seat)!==c)return;
  let a;
  if(m.type==="ready"&&typeof m.value==="boolean")a={type:"ready",id:seat,value:m.value};
  else if(m.type==="order"&&m.order&&typeof m.order==="object")a={type:"order",id:seat,order:m.order};
  else {send(c,{type:"rejectAction",reason:"Unsupported action"});return}
  const r=changeRoom(room,a);if(!r.ok){send(c,{type:"rejectAction",reason:r.reason});return}
  room=r.state;broadcast();
 });
 const closed=()=>{clearTimeout(helloTimer);if(gen!==generation||!seat||connections.get(seat)!==c)return;connections.delete(seat);const r=changeRoom(room,{type:"online",id:seat,value:false});if(r.ok){room=r.state;broadcast()}};
 c.on("close",closed);c.on("error",()=>{closed();try{c.close()}catch{}});
}
function goodSnapshot(s){return s?.protocol===2&&s.code===code&&Number.isSafeInteger(s.revision)&&s.revision>=0&&["lobby","playing"].includes(s.phase)&&Array.isArray(s.players)&&s.players.length>=1&&s.players.length<=6&&new Set(s.players.map(p=>p.id)).size===s.players.length&&s.players.every(p=>typeof p.id==="string"&&typeof p.name==="string"&&p.name.length<=24&&typeof p.online==="boolean"&&typeof p.ready==="boolean"&&Number.isSafeInteger(p.markers)&&p.markers>=0&&Number.isSafeInteger(p.seq)&&p.seq>=0)&&(s.phase==="lobby"?!s.game:validGame(s.game,s.players))}
function validGame(g,players){return !!g&&Number.isInteger(g.round)&&g.round>=1&&g.round<=7&&g.maxRounds===7&&typeof g.finished==="boolean"&&Array.isArray(g.cells)&&g.cells.length===37&&g.cells.every(c=>Number.isInteger(c.q)&&Number.isInteger(c.r)&&c.id===c.q+","+c.r&&["capital","crown","quarry","forest","plains"].includes(c.terrain)&&Number.isInteger(c.fort)&&c.fort>=0&&c.fort<=2&&(c.owner===null||players.some(p=>p.id===c.owner)))&&new Set(g.cells.map(c=>c.id)).size===37&&Array.isArray(g.locked)&&g.locked.every(id=>players.some(p=>p.id===id))&&players.every(p=>Number.isInteger(g.treasury?.[p.id])&&g.treasury[p.id]>=0&&g.treasury[p.id]<=12)&&Array.isArray(g.log)&&g.log.length<=7&&!Object.hasOwn(g,"orders");}
function failJoin(message){
 reset(); status("Unable to join."); error(message);
}
function joinLink(gen,name,onOpen){
 status("Room directory connected; opening game connection…");
 link=peer.connect(peerId(code),{serialization:"json",reliable:true});
 const c=link;
 c.on("open",()=>{
  if(gen!==generation)return;
  onOpen();
  status("Game connection opened; waiting for the host…");
  if(!send(c,{type:"hello",protocol:2,name,token}))failJoin("Could not send the seat request to the host. Please retry.");
 });
 c.on("data",m=>{
  if(gen!==generation||!m||typeof m!=="object")return;
  if(m.type==="reject"){const reason=m.reason;reset();error(reason||"Host rejected connection");status("Unable to join.");return}
  if(m.type==="welcome"&&!connected){
   if(!goodSnapshot(m.room)||!m.room.players.some(p=>p.id===m.id)){
    failJoin("The host replied with an invalid room state. Ask everyone to reload Crownfall and create a new room.");return;
   }
   me=m.id;room=m.room;connected=true;busy=false;pending=false;clearTimer();stored("cf-frontier-token-"+code,token);stored("cf-frontier-name",name);status("Connected to room "+code);error("");render();return}
  if(m.type==="snapshot"&&connected&&goodSnapshot(m.room)&&m.room.players.some(p=>p.id===me)&&m.room.revision>=room.revision){room=m.room;pending=false;error("");render();return}
  if(m.type==="rejectAction"){pending=false;error(m.reason||"Action rejected");render()}
 });
 const lost=()=>{if(gen!==generation)return;clearTimer();connected=false;busy=false;pending=false;status("Host connection lost. Reconnect when the host is online.");if(!room){reset();error("Could not connect. Confirm room code and that the host tab is open.");}render()};
 c.on("close",lost);c.on("error",lost);
}
function connect(asHost,existingCode){
 const name=cleanName();if(!name){error("Enter a player name.");return}
 const wanted=asHost?randomHex(8).toUpperCase():existingCode.trim().toUpperCase();
 if(!codePattern.test(wanted)){error("Enter the full 16-character room code.");return}
 if(!window.Peer){error("PeerJS could not load. Check the network or browser restrictions.");return}
 reset();code=wanted;host=asHost;busy=true;error("");status(asHost?"Creating room…":"Connecting to room…");render();
 const gen=generation;token=asHost?"":stored("cf-frontier-token-"+code)||randomHex(16);
 let stage="signaling";
 try{
  // Allocate an ephemeral guest ID locally; host and guest both register through the same signaling path.
  peer=new window.Peer(asHost?peerId(code):guestPeerId(),{debug:1});
  if(asHost)peer.on("connection",c=>attachHost(c,gen));
  peer.on("open",()=>{
   if(gen!==generation)return;
   if(asHost){clearTimer();room=initialRoom(code,name);me="host";connected=true;busy=false;stored("cf-frontier-name",name);status("Room created. Share the invite.");render()}
   else {stage="opening";joinLink(gen,name,()=>{stage="welcoming"})}
  });
  peer.on("error",e=>{
   if(gen!==generation)return;
   if(!room||!connected){const msg=e.type||e.message||"network error";reset();status("Connection failed.");error("Unable to connect: "+msg+". Check room code, host and network.");}
   else error("Signaling warning: "+(e.type||e.message||"network error")+". Existing peer connections may still work.");
  });
  peer.on("disconnected",()=>{if(gen===generation)error("Signaling disconnected. New guests may not connect; existing channels may still work.")});
  timer=setTimeout(()=>{if(gen!==generation||!busy)return;reset();status("Connection timed out.");error(timeoutDetails[stage]);},25000);
 }catch(e){reset();status("Unable to connect.");error(e.message||"Network error")}
}
function command(type,order){
 if(!room||!connected||pending)return;
 const p=room.players.find(x=>x.id===me);if(!p)return;
 const a=type==="ready"?{type,value:!p.ready}:type==="order"?{type,order}:{type};
 if(host)act({...a,id:me});else if(send(link,a)){setPending(true);const gen=generation;setTimeout(()=>{if(gen===generation&&pending){setPending(false);error("No confirmation yet. Check the connection before retrying.")}},5000)}else error("Host connection unavailable.");
}
$("create").onclick=()=>connect(true,"");$("join").onclick=()=>connect(false,$("code").value);
$("cancel").onclick=()=>{reset();status("Connection cancelled.");error("")};$("leave").onclick=exit;
$("ready").onclick=()=>command("ready");$("start").onclick=()=>command("start");mountBoard(order=>command("order",order));
$("reconnect").onclick=()=>{const oldCode=code;$("code").value=oldCode;connect(false,oldCode)};
$("copy").onclick=async()=>{const u=new URL(location.href);u.search="";u.searchParams.set("room",code);try{await navigator.clipboard.writeText(u.href);status("Invite copied.")}catch{prompt("Copy invitation link",u.href)}};
$("name").value=stored("cf-frontier-name");$("code").value=params.get("room")||"";render();
window.addEventListener("beforeunload",e=>{if(host&&room){e.preventDefault();e.returnValue=""}});
