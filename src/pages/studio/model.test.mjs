import test from "node:test";
import assert from "node:assert/strict";
import {review,cloneProject,project,quest,objective,wants,rehearse,bundle,purchase} from "./model.mjs";
const delivery=()=>({...quest(),name:"Vivres",questId:"food",completionNpcId:"a",objectives:[
  {...objective("ITEM",{npcId:"a",items:[{itemId:"minecraft:bread",count:2},{itemId:"minecraft:bread",count:1}]}),id:"order"}
]});
test("JSON contrôlé, rôles et quantité cumulée",()=>{
  const q=review(JSON.stringify(delivery()));
  assert.deepEqual(wants(q),[{id:"minecraft:bread",count:3}]);
  assert.equal(q.objectives[0].target.npcId,"a");
});
test("Imports illisibles ou dangereux refusés avant mutation",()=>{
  for(const p of [{money:-1},{name:{}},{objectives:[{type:"__proto__"}]},{rewards:[{count:0}]}])
    assert.throws(()=>review(JSON.stringify({...delivery(),...p})));
});
test("Dupliquer réécrit les liens internes et conserve les externes",()=>{
  const doc=project();
  doc.quests=[delivery(),{...quest(),parentId:"food",prerequisitesAll:["food","existing"]}];
  const copy=cloneProject(doc);
  assert.notEqual(copy.quests[0].questId,"food");
  assert.deepEqual(copy.quests[1].prerequisitesAll,[copy.quests[0].questId,"existing"]);
  assert.equal(copy.quests[1].parentId,copy.quests[0].questId);
  assert.equal(doc.quests[1].parentId,"food");
});
test("Éligibilité, inventaire et remise unique",()=>{
  const q=delivery(), state={completed:[],seen:false,actions:["order"],bag:{},slots:0};
  assert.match(rehearse(q,state),/cachée/);
  state.seen=true;state.bag["minecraft:bread"]=2;
  assert.match(rehearse(q,state),/manque 1/);
  state.bag["minecraft:bread"]=3;
  q.prerequisitesAny=["test","parent"];
  assert.match(rehearse(q,state),/verrouillée/);
  state.completed.push("parent");
  assert.equal(rehearse(q,state),"");
  q.rewards=[{itemId:"minecraft:torch",count:1}];
  assert.match(rehearse(q,state),/place/);
  state.completed.push(q.questId);
  assert.match(rehearse(q,state),/second/);
});
test("Modèle de boutique sans stock offert, sans doublons ni NBT injecté",()=>{
  const next=bundle(["minecraft:bread","minecraft:bread","bad","minecraft:torch"],[{item_id:"minecraft:torch"}],[]);
  assert.equal(next.length,1);
  assert.equal(next[0].stock,0);
  assert.equal(next[0].nbt,'{Count:1b,id:"minecraft:bread"}');
  assert.throws(()=>bundle(["minecraft:wheat"],Array(54).fill({}),[]));
});

test("Achat fictif par lots avec stock et solde isolés",()=>{
  const state={bag:{},spent:{},money:12};
  const offer={shopId:"s",item:"minecraft:wheat",lot:3,stock:5,unit:"2"};
  const after=purchase(state,offer);
  assert.equal(after.money,6);
  assert.equal(after.bag[offer.item],3);
  assert.equal(state.money,12);
  assert.throws(()=>purchase(after,offer),/Stock/);
  assert.throws(()=>purchase({...after,money:0},{...offer,stock:null}),/Solde/);
});
