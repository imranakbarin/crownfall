import {newGame, gameAction, publicGame, orderCheck} from "./engine.js";
import {chooseOrder, PERSONALITIES, AI_VERSION} from "./ai.js";

// Separate local session, never sent through the multiplayer transport.
export function newSolo(personality="strategist"){
  if(!Object.hasOwn(PERSONALITIES,personality))throw new Error("Unknown AI personality");
  const players=[{id:"human",name:"You"},{id:"bot",name:PERSONALITIES[personality].name}];
  return {mode:"solo",aiVersion:AI_VERSION,personality,players,game:newGame(players)};
}
export function projectSolo(state){
  return {players:state.players,game:publicGame(state.game)};
}
export function playSolo(state,order){
  const g=state.game, fail=reason=>({ok:false,state,reason});
  const reason=orderCheck(g,"human",order);
  if(reason)return fail(reason);
  const botOrder=chooseOrder(publicGame(g),"bot",state.personality);
  if(!botOrder)return fail("AI could not propose a legal order.");
  const human=gameAction(g,"human",order);
  if(!human.ok)return fail(human.reason);
  const bot=gameAction(human.game,"bot",botOrder);
  if(!bot.ok)return fail("AI order rejected: "+bot.reason);
  return {ok:true,state:{...state,game:bot.game},botOrder};
}
