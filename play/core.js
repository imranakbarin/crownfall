import {newGame,gameAction,publicGame} from "./engine.js";
export function initialRoom(code,name){return {protocol:2,code,revision:0,phase:"lobby",players:[{id:"host",name,ready:false,online:true,markers:0,seq:0}]}}
export function changeRoom(state,action){const s=JSON.parse(JSON.stringify(state));const fail=reason=>({ok:false,reason,state});const p=s.players.find(x=>x.id===action.id);switch(action.type){
case "join":if(s.phase!=="lobby"||s.players.length>=6||p||typeof action.id!=="string"||typeof action.name!=="string"||!action.name.trim()||action.name.length>24)return fail("Room full, started, or invalid guest");s.players.push({id:action.id,name:action.name.trim(),ready:false,online:true,markers:0,seq:0});break;
case "online":if(!p||typeof action.value!=="boolean"||p.online===action.value)return fail("No presence change");p.online=action.value;if(!p.online&&s.phase==="lobby")p.ready=false;break;
case "ready":if(!p||!p.online||s.phase!=="lobby"||typeof action.value!=="boolean"||p.ready===action.value)return fail("Cannot change ready state");p.ready=action.value;break;
case "start":if(action.id!=="host"||s.phase!=="lobby"||s.players.length<2||!s.players.every(x=>x.online&&x.ready))return fail("All players must be connected and ready");s.phase="playing";s.game=newGame(s.players);break;
case "order":{if(!p||!p.online||s.phase!=="playing")return fail("Player not active");const result=gameAction(s.game,p.id,action.order);if(!result.ok)return fail(result.reason);s.game=result.game;break;}
default:return fail("Unknown action");}
s.revision++;return {ok:true,state:s}}

export function projectRoom(room){return room.game?{...room,game:publicGame(room.game)}:room;}
