import test from "node:test";
import assert from "node:assert/strict";
import {rangeError,diceSocketUrl,localRoll,dieLabel,sharedRoll} from "./dice-model.mjs";

test("incomplete, fractional, reversed and out-of-range dice cannot roll",()=>{
  for(const [min,max] of [[20,1],[0,20],[1,101],["",20],[1,2.5],[1,NaN]])assert.ok(rangeError(min,max));
});
test("both bounds are included, including a fixed-value die",()=>{
  assert.equal(localRoll(1,20,0,()=>0).base,1);
  assert.equal(localRoll(1,20,0,()=>.999999).base,20);
  assert.equal(localRoll(6,6,0).base,6);
  assert.equal(dieLabel(1,100),"D100");assert.equal(dieLabel(4,8),"4–8");
});
test("positive and negative modifiers do not change the natural roll",()=>{
  assert.deepEqual(localRoll(1,20,3,()=>.999999),{base:20,mod:3,value:23,min:1,max:20});
  assert.deepEqual(localRoll(1,20,-2,()=>0),{base:1,mod:-2,value:-1,min:1,max:20});
});
test("invalid settings fail before generating a number",()=>{
  let called=false;
  assert.throws(()=>localRoll(20,1,0,()=>{called=true;return .5;}));assert.equal(called,false);
  assert.throws(()=>localRoll(1,20,Infinity));
});
test("a local API cannot broadcast test rolls to a configured production socket",()=>{
  assert.equal(diceSocketUrl("http://127.0.0.1:8000","wss://production.example/ws","http://localhost:5173"),"ws://127.0.0.1:8000/ws/dice/");
  assert.equal(diceSocketUrl("http://localhost:8000",null,"http://localhost:5173"),"ws://localhost:8000/ws/dice/");
});
test("remote WebSocket configuration remains compatible without duplicate suffixes",()=>{
  assert.equal(diceSocketUrl("https://staging.example","wss://staging.example/ws","https://front.example"),"wss://staging.example/ws/dice/");
  assert.equal(diceSocketUrl("https://api.example","wss://api.example/ws/dice/","https://front.example"),"wss://api.example/ws/dice/");
  assert.equal(diceSocketUrl("https://api.example","file:///not-a-websocket","https://front.example"),null);
});

test("shared rolls retain the authoritative scope, base and identifier",()=>{
  const event={type:"dice_result",id:"5f1a3835-c980-4ca2-859d-4c8f89d960fe",scope:"PLAYER",min:1,max:20,base:12,mod:3,value:15,created:123};
  assert.deepEqual(sharedRoll(event),{...event,source:"shared"});
  for(const invalid of [{...event,value:17},{...event,scope:"INVALID"},{...event,base:21},{...event,id:null}])assert.equal(sharedRoll(invalid),null);
});
