import React,{useState,useEffect} from "react";
import {Choice,jobs,Preview} from "./Writing";
import {kinds,wants,rehearse,purchase} from "./model.mjs";

const toggle=(array,value)=>array.includes(value)?array.filter(x=>x!==value):[...array,value];
const initial=()=>({completed:[],bag:{},actions:[],seen:false,slots:12,job:"merchant",xp:0,money:0,loot:[],spent:{}});

export default function Rehearsal({doc,index,supplies=[],sessionKey}){
  const signature=JSON.stringify(doc.quests);
  const [saved]=useState(()=>{
    try{
      const data=JSON.parse(sessionStorage.getItem(sessionKey));
      return data?.signature===signature?data:null;
    }catch{return null}
  });
  const [pos,select]=useState(saved?.pos??0),[state,set]=useState(saved?.state??initial),
    [message,notify]=useState(saved?"Essai restauré dans cet onglet.":"");
  useEffect(()=>{
    try{sessionStorage.setItem(sessionKey,JSON.stringify({signature,state,pos}))}catch{/* optional */}
  },[sessionKey,signature,state,pos]);
  const q=doc.quests[pos];
  const change=patch=>{set({...state,...patch});notify("")};
  if(!q)return <p>Ajoute une quête pour jouer le scénario. Pour un parcours sans quête, utilise le contrôle du terrain.</p>;
  const required=wants(q);
  const preset=delta=>Object.fromEntries(required.map(r=>[r.id,Math.max(0,r.count+delta)]));
  const prereqs=[...new Set([q.parentId,...q.prerequisitesAll,...q.prerequisitesAny].filter(Boolean))];
  const blocked=rehearse(q,state);
  const reconnect=()=>{
    let saved;
    try{saved=JSON.parse(sessionStorage.getItem(sessionKey))}catch{/* disabled */}
    if(!saved||saved.signature!==signature)return notify("Sauvegarde de session indisponible.");
    set(saved.state);select(saved.pos);
    notify("Session simulée restaurée. Les objectifs et le reçu sont conservés.");
  };
  function finish(){
    if(blocked)return notify(blocked);
    const bag={...state.bag};
    required.forEach(r=>{bag[r.id]-=r.count});
    change({completed:[...state.completed,q.questId],bag,slots:state.slots-q.rewards.length,
      money:state.money+q.money,xp:state.xp+(state.job===q.xp.job?q.xp.amount:0),loot:[...state.loot,...q.rewards]});
    notify("Remise simulée · +"+q.money+" fer · +"+q.xp.amount+" XP "+q.xp.job+". "+q.endText.fr);
  }
  return <div className="st-columns"><section><h2>Jouer le parcours</h2>
    <p>Simulation locale. Le sac et le solde sont fictifs. Une ligne de récompense occupe une place. Les compétences, les objets spéciaux et le terrain se vérifient en jeu.</p>
    <Choice label="Quête" value={String(pos)} options={doc.quests.map((x,i)=>[String(i),x.name||x.questId])} change={i=>{select(+i);change({actions:[],seen:false})}}/>
    <Choice label="Métier suivi" value={state.job} options={jobs.map(j=>[j.id,j.name])} change={job=>change({job,xp:0})}/>
    <div className="st-line">{[["Débutant",0,0],["Apprenti",100,64],["Expert",1000,640]].map(([label,xp,money])=>
      <button key={label} onClick={()=>change({...initial(),job:state.job,xp,money})}>{label}</button>)}</div>
    <p>{state.money} fer · {state.xp} XP · {state.loot.map(r=>r.count+" × "+r.itemId).join(", ")||"Aucun gain matériel"}</p>
    {prereqs.map(id=><label key={id} className="st-check"><input type="checkbox" checked={state.completed.includes(id)} onChange={()=>change({completed:toggle(state.completed,id)})}/>Prérequis déjà terminé · {id}</label>)}
    <label className="st-check"><input type="checkbox" checked={state.seen} onChange={()=>change({seen:!state.seen})}/>J’ai parlé au donneur</label>
    {state.seen&&<blockquote>{q.beginText.fr}</blockquote>}
    {supplies.filter(s=>required.some(r=>r.id===s.item)).map((s,i)=><div className="st-line" key={i}>
      <button onClick={()=>{try{change(purchase(state,s))}catch(e){notify(e.message)}}}>Acheter {s.lot} × {s.item} · {s.shop} · {Number(s.unit)*s.lot} fer</button>
    </div>)}
    {required.length>0&&<div className="st-line"><button onClick={()=>change({bag:preset(-1)})}>Un de moins</button><button onClick={()=>change({bag:preset(0)})}>Quantités exactes</button></div>}
    {required.map(r=><label key={r.id}>{r.id} · {r.count} requis<input type="number" min="0" value={state.bag[r.id]||0} onChange={e=>change({bag:{...state.bag,[r.id]:+e.target.value}})}/></label>)}
    {q.objectives.map((o,i)=><label className="st-check" key={i}><input type="checkbox" checked={state.actions.includes(o.id)} onChange={()=>change({actions:toggle(state.actions,o.id)})}/>{kinds[o.type]} · {o.description||o.target.coord||o.target.npcId||"Validation staff"}</label>)}
    <label>Places libres<input type="number" min="0" value={state.slots} onChange={e=>change({slots:+e.target.value})}/></label>
    <p role="status">{message||blocked||"La remise est possible."}</p>
    <div className="st-line"><button className="st-gold" onClick={finish}>Simuler la remise</button>
      <button onClick={reconnect}>Simuler la reconnexion</button><button onClick={()=>change(initial())}>Réinitialiser</button></div>
  </section><Preview q={q} index={index}/></div>
}
