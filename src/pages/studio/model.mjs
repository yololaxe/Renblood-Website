export const steps = {DRAFT:"Brouillon",INSTALL:"À installer",TEST:"À tester",READY:"Prêt",OPEN:"Ouvert",ARCHIVED:"Archivé"};
export const kinds = { ITEM:"Livraison", TALK:"Dialogue", LOCATION:"Lieu", RP:"Action RP", CONSTRUCTION:"Construction" };
const uid = () => crypto.randomUUID().slice(0,8);
export const project = () => ({title:"", notes:"", quests:[], related:[], npcs:[], shops:[], routes:[], inns:[], halls:[], tasks:[]});
export const quest = () => ({
  questId:"aventure_"+uid(), name:"", category:"Secondary", type:"Solo", parentId:"",
  startNpcId:"",completionNpcId:"",prerequisitesAll:[],prerequisitesAny:[],
  description:{fr:"",en:""},beginText:{fr:"",en:""},endText:{fr:"",en:""},
  objectives:[],xp:{job:"merchant",amount:0},money:0,rewards:[],
  implementation:{status:"TODO",summary:"",tasks:[]}
});
export function objective(type, target={}) {
  return {id:"obj_"+uid(),type,description:"",validation:["RP","CONSTRUCTION"].includes(type)?"ADMIN":"AUTO",
    target:{...(type==="ITEM"?{items:[{itemId:"",count:1}]}:{}), ...target}};
}
export function duplicate(q){
  const copy=structuredClone(q);
  copy.name=(q.name||"Quête").replace(/ · copie$/,"")+" · copie";
  copy.questId="aventure_"+uid();
  copy.implementation.status="TODO";
  copy.implementation.tasks.forEach(t=>{ t.status="TODO"; });
  return copy;
}
export function cloneProject(doc) {
  const copy=structuredClone(doc);
  copy.title+=" · copie";
  copy.tasks.forEach(t=>{t.done=false});
  copy.quests=doc.quests.map(duplicate);
  const keys=new Map(doc.quests.map((q,i)=>[q.questId,copy.quests[i].questId]));
  const remap=k=>keys.get(k)||k;
  for(const q of copy.quests) {
    q.parentId=remap(q.parentId);
    q.prerequisitesAll=q.prerequisitesAll.map(remap);
    q.prerequisitesAny=q.prerequisitesAny.map(remap);
  }
  return copy;
}
const isText=x=>typeof x==="string";
function ensure(ok,message){if(!ok) throw new Error(message)}
function items(rows) {
  ensure(Array.isArray(rows)&&rows.every(r=>isText(r?.itemId)&&Number.isInteger(r.count)&&r.count>0),"Chaque objet demande un itemId et une quantité entière positive.");
  return rows.map(({itemId,count})=>({itemId,count}));
}
export function review(text) {
  ensure(text.length<=350000,"Fichier trop volumineux.");
  const source=JSON.parse(text);
  ensure(isText(source?.questId)&&isText(source.name)&&Array.isArray(source.objectives),"Il faut une quête avec questId, name et objectives.");
  const q=quest();
  for (const k of ["questId","name","type","category","parentId","startNpcId","completionNpcId"]) {
    ensure(source[k]==null||isText(source[k]),"Texte attendu pour "+k);
    q[k]=source[k]??q[k];
  }
  for(const k of ["prerequisitesAny","prerequisitesAll"]){
    const values=source[k]??[];
    ensure(Array.isArray(values)&&values.every(isText),"Liste d’identifiants attendue pour "+k);
    q[k]=values;
  }
  for(const k of ["description","beginText","endText"]){
    for(const lang of ["fr","en"]){
      const value=source[k]?.[lang]??"";
      ensure(isText(value)&&!isText(source[k]),"Texte localisé attendu pour "+k);
      q[k][lang]=value;
    }
  }
  q.money=source.money??0;
  q.xp={job:source.xp?.job??"merchant",amount:source.xp?.amount??0};
  ensure(isText(q.xp.job)&&[q.money,q.xp.amount].every(n=>Number.isSafeInteger(n)&&n>=0),"Récompenses invalides.");
  q.rewards=items(source.rewards??[]);
  q.objectives=source.objectives.map((o,i)=>{
    const type=o?.type==="NPC"?"TALK":o?.type;
    ensure(Object.hasOwn(kinds,type),"Type d’objectif inconnu à la ligne "+(i+1));
    const obj=objective(type);
    obj.id=o.id??obj.id;
    obj.description=o.description??"";
    if(type==="LOCATION")obj.target.coord=o.target?.coord??o.coord??"";
    if(["ITEM","TALK"].includes(type))obj.target.npcId=o.target?.npcId??o.npcId??(type==="ITEM"?q.completionNpcId:"");
    if(type==="ITEM")obj.target.items=items(o.target?.items??o.items);
    ensure([obj.id,obj.description,obj.target.coord??"",obj.target.npcId??""].every(isText),"Cible ou consigne invalide.");
    return obj;
  });
  const impl=source.implementation;
  if(impl){
    ensure(isText(impl.summary??"")&&isText(impl.status??"")&&Array.isArray(impl.tasks??[]),"Préparation invalide.");
    q.implementation={summary:impl.summary??"",status:impl.status??"TODO",tasks:(impl.tasks??[]).map(t=>{
      ensure(isText(t?.label)&&Object.values(t).every(isText),"Tâche invalide.");
      return {...t,status:t.status||"TODO"};
    })};
  }
  return q;
}

export function wants(q) {
  const totals=new Map();
  for(const obj of q.objectives)for(const r of obj.target.items||[])totals.set(r.itemId,(totals.get(r.itemId)||0)+r.count);
  return [...totals].map(([id,count])=>({id,count}));
}
export function rehearse(q, state) {
  const done=new Set(state.completed);
  if(done.has(q.questId))return "Déjà terminée. Aucun second versement.";
  if([q.parentId,...q.prerequisitesAll].some(x=>x&&!done.has(x)) ||
    (q.prerequisitesAny.length&&!q.prerequisitesAny.some(x=>done.has(x))))return "Quête verrouillée. Vérifie les prérequis.";
  if(!state.seen)return "Quête cachée jusqu’à la rencontre avec le donneur.";
  if(!q.objectives.length)return "Aucun objectif défini.";
  const missing=wants(q).filter(r=>!r.id||r.count>(state.bag[r.id]||0));
  if(missing.length)return "Il manque "+missing.map(r=>(r.count-(state.bag[r.id]||0))+" × "+r.id).join(", ")+".";
  if(q.objectives.some(o=>!state.actions.includes(o.id)))return "Des objectifs restent à valider.";
  if(q.rewards.length>state.slots)return "Prévois de la place pour les récompenses.";
  return "";
}

export function purchase(state,offer){
  const key=offer.shopId+":"+offer.item;
  const cost=Number(offer.unit)*offer.lot;
  const used=(state.spent[key]||0)+offer.lot;
  ensure(Number.isSafeInteger(cost)&&cost>0,"Prix invalide.");
  ensure(offer.stock==null||used<=offer.stock,"Stock simulé insuffisant.");
  ensure(state.money>=cost,"Solde simulé insuffisant.");
  return {...state,money:state.money-cost,spent:{...state.spent,[key]:used},
    bag:{...state.bag,[offer.item]:(state.bag[offer.item]||0)+offer.lot}};
}

export function bundle(ids, existing, references) {
  const seen=new Set(existing.map(o=>o.item_id));
  const result=[];
  for(const id of ids){
    if(!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(id)||seen.has(id)||id==="minecraft:air")continue;
    const ref=references.find(r=>r.item_id===id);
    result.push({id:"new-"+id,item_id:id,name:ref?.name||id,nbt:'{Count:1b,id:"'+id+'"}',
      automatic:false, buy_enabled:true,sell_enabled:false,buy_price:"0",sell_price:"0",
      lot:1,stock:0,restock_seconds:0,restock_target:0});
    seen.add(id);
  }
  ensure(existing.length+result.length<=54,"Le catalogue serait trop grand. Limite de 54 articles.");
  return result;
}
