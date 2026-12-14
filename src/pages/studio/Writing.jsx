import React,{useState} from "react";
import { Link } from "react-router-dom";
import { categories,specials } from "../../data/metiers";
import { npcOptions } from "../../services/npcSelection.mjs";
import { kinds,objective,quest,duplicate,review } from "./model.mjs";

export const jobs=[...categories.flatMap(c=>c.jobs),...specials];
export const npcLabel=n=>n.name+" · "+(n.region||"Royaume")+(n.enabled?"":" · indisponible");
const replace=(list,i,value)=>list.map((x,j)=>i===j?value:x);
const remove=(list,i)=>list.filter((_,j)=>j!==i);
export function Choice({label,value,options,change,empty="Choisir…"}){
  return <label>{label}<select value={value||""} onChange={e=>change(e.target.value)}>
    <option value="">{empty}</option>
    {value&&!options.some(o=>o[0]===value)&&<option value={value}>{value} · à vérifier</option>}
    {options.map(([id,text])=><option key={id} value={id}>{text}</option>)}
  </select></label>
}
export function Links({label,values,options,change}){
  return <div><Choice label={label} options={options.filter(([id])=>!values.includes(id))} value="" change={id=>id&&change([...values,id])}/>
    <div className="st-line">{values.map(id=><button key={id} onClick={()=>change(values.filter(x=>x!==id))} title="Détacher">{options.find(o=>o[0]===id)?.[1]||id} ×</button>)}</div>
  </div>
}
function Items({label,rows,change}){
  return <div><div className="st-line"><b>{label}</b><button onClick={()=>change([...rows,{itemId:"",count:1}])}>+ Objet</button></div>
    {rows.map((r,i)=><div className="st-items" key={i}>
      <input aria-label="Objet Minecraft" list="studio-items" placeholder="minecraft:wheat" value={r.itemId} onChange={e=>change(replace(rows,i,{...r,itemId:e.target.value}))}/>
      <input aria-label="Quantité" type="number" min="1" max="2304" value={r.count} onChange={e=>change(replace(rows,i,{...r,count:+e.target.value}))}/>
      <button aria-label="Retirer cet objet" onClick={()=>change(remove(rows,i))}>×</button></div>)}
  </div>
}
function Orders({q,update,people}){
  const [pattern,setPattern]=useState(null);
  const rows=q.objectives, set=objectives=>update({objectives});
  return <section><h3>Objectifs</h3>
    {rows.map((o,i)=>{
      const edit=patch=>set(replace(rows,i,{...o,...patch}));
      const target=patch=>edit({target:{...o.target,...patch}});
      return <article className="st-order" key={i}>
        <div className="st-line"><b>{i+1} · {kinds[o.type]}</b><span>{o.validation==="ADMIN"?"Validation staff":"En jeu"}</span>
          <button onClick={()=>setPattern(o)}>Mémoriser</button>
          <button onClick={()=>set([...rows,{...o,id:objective(o.type).id}])}>Dupliquer</button>
          <button onClick={()=>set(remove(rows,i))}>Retirer</button></div>
        <label>Consigne du journal<input value={o.description} placeholder="Décris l’action attendue du joueur" onChange={e=>edit({description:e.target.value})}/></label>
        {o.type==="ITEM"&&<Items label="À remettre" rows={o.target.items} change={items=>target({items})}/>}
        {["ITEM","TALK"].includes(o.type)&&<Choice label={o.type==="ITEM"?"Destinataire":"Interlocuteur"} options={people} value={o.target.npcId} change={npcId=>target({npcId})}/>}
        {o.type==="LOCATION"&&<label>Position X Y Z · tolérance d’un bloc par axe<input value={o.target.coord||""} placeholder="-727 72 -1283" onChange={e=>target({coord:e.target.value})}/></label>}
      </article>
    })}
    <div className="st-line">{Object.entries(kinds).map(([id,name])=><button key={id} onClick={()=>set([...rows,objective(id,id==="ITEM"?{npcId:q.completionNpcId}:{})])}>+ {name}</button>)}
      {pattern&&<button onClick={()=>set([...rows,{...pattern,id:objective(pattern.type).id}])}>+ Modèle · {kinds[pattern.type]}</button>}</div>
  </section>
}

export function Preview({q,index}){
  const who=id=>{const n=index.npcs.find(n=>n.npc_id===id);return n?npcLabel(n):id||"PNJ à choisir"};
  const item=id=>index.items.find(i=>i.item_id===id)?.display_name||id||"Objet à choisir";
  return <aside className="st-print">
    <small>Journal du joueur</small><h2>{q.name||"Quête sans titre"}</h2><p>{q.description.fr}</p>
    <p>Départ · {who(q.startNpcId)}<br/>Fin · {who(q.completionNpcId)}</p>
    <h3>Objectifs</h3>
    {q.objectives.map((o,i)=><div key={i}><p>◇ {o.description||(o.type==="TALK"?"Parler à "+who(o.target.npcId):o.type==="LOCATION"?"Se rendre en "+(o.target.coord||"…"):kinds[o.type])}</p>
      {o.type==="ITEM"&&<p>À remettre à {who(o.target.npcId)}<br/>{o.target.items.map(r=>r.count+" × "+item(r.itemId)).join(", ")}</p>}
    </div>)}
    <h3>Récompenses</h3><p>{[q.money>0&&q.money+" fer",q.xp.amount>0&&q.xp.amount+" XP · "+q.xp.job,...q.rewards.map(r=>r.count+" × "+item(r.itemId))].filter(Boolean).join(" · ")||"Aucune"}</p>
    {q.beginText.fr&&<blockquote>« {q.beginText.fr} »</blockquote>}
    {q.endText.fr&&<details><summary>Dialogue de fin</summary><p>{q.endText.fr}</p></details>}
  </aside>
}

function Import({add,index,doc}){
  const [text,setText]=useState(""),[error,setError]=useState(""),[candidate,set]=useState(null);
  const reset=value=>{setText(value);set(null);setError("")};
  const conflict=candidate&&[...index.quests,...doc.quests].some(q=>q.questId.toLowerCase()===candidate.questId.toLowerCase());
  return <details><summary>Importer une quête JSON</summary>
    <input type="file" accept=".json,application/json" aria-label="Fichier JSON" onChange={async e=>{const file=e.target.files[0];if(file)reset(await file.text())}}/>
    <textarea aria-label="JSON à relire" placeholder="Colle le JSON de l’outil de création de quêtes" value={text} onChange={e=>reset(e.target.value)}/>
    <button onClick={()=>{try{set(review(text));setError("")}catch(e){setError(e.message)}}}>Relire avant ajout</button>
    {error&&<p role="alert">{error}</p>}
    {candidate&&<><Preview q={candidate} index={index}/><p>{candidate.questId} · {candidate.implementation.tasks.length} tâches. {conflict?"Identifiant déjà utilisé. Une copie recevra un nouvel identifiant.":""}</p>
      <button onClick={()=>{add(conflict?duplicate(candidate):candidate);reset("")}}>Ajouter au brouillon</button></>}
  </details>
}
export default function Writing({doc,index,patch,position,select}){
  const q=doc.quests[position];
  const add=one=>{patch({quests:[...doc.quests,one]});select(doc.quests.length)};
  const update=data=>patch({quests:replace(doc.quests,position,{...q,...data})});
  const people=npcOptions(index.npcs).map(n=>[n.npc_id,npcLabel(n)]);
  const options=[...index.quests,...doc.quests].filter(x=>x!==q&&x.questId).map(x=>[x.questId,x.name+" · "+x.questId]);
  return <>
    <div className="st-line">{doc.quests.map((row,i)=><button key={i} aria-pressed={i===position} onClick={()=>select(i)}>{i+1} · {row.name||"Sans titre"}</button>)}
      <button className="st-gold" disabled={doc.quests.length>=16} onClick={()=>add(quest())}>+ Écrire une quête</button></div>
    <Import add={add} index={index} doc={doc}/>
    {!q?<p>Commence une quête ou importe un fichier. Les notes du staff restent privées.</p>:
    <div className="st-columns"><div>
      <div className="st-line"><button onClick={()=>add(duplicate(q))}>Dupliquer la quête</button>
        <button onClick={()=>{if(window.confirm("Retirer cette quête du brouillon ?")){patch({quests:remove(doc.quests,position)});select(0)}}}>Retirer</button></div>
      <label>Titre<input value={q.name} onChange={e=>update({name:e.target.value})}/></label>
      <label>Identifiant unique<input value={q.questId} onChange={e=>update({questId:e.target.value})}/></label>
      <div className="st-pair"><Choice label="Donneur" options={people} value={q.startNpcId} change={startNpcId=>update({startNpcId,completionNpcId:q.completionNpcId||startNpcId})}/>
        <Choice label="Validation finale" options={people} value={q.completionNpcId} change={completionNpcId=>update({completionNpcId})}/></div>
      <Link to="/admin/characters" target="_blank">Créer un personnage ou l’incarner en PNJ ↗</Link>
      {["fr","en"].map(lang=><details open={lang==="fr"} key={lang}><summary>{lang==="fr"?"Récit et dialogues":"Version anglaise"}</summary>
        {Object.entries({description:"Description",beginText:"À l’acceptation",endText:"À la conclusion"}).map(([key,title])=>
          <label key={key}>{title}<textarea value={q[key][lang]} onChange={e=>update({[key]:{...q[key],[lang]:e.target.value}})}/></label>)}</details>)}
      <details><summary>Catégorie, mode et prérequis</summary>
        <div className="st-pair"><Choice label="Catégorie" value={q.category} change={category=>update({category})} options={[["Main","Principale"],["Secondary","Secondaire"],["Tertiary","Tertiaire"],["FullRP","RP"],["SemiRP","Semi-RP"]]}/>
          <Choice label="Mode" value={q.type} change={type=>update({type})} options={[["Solo","Solo"],["Multi","Multi"],["Hybrid","Hybride"]]}/></div>
        <Choice label="Quête parente" value={q.parentId} change={parentId=>update({parentId})} empty="Aucune" options={options}/>
        <Links label="Toutes requises" values={q.prerequisitesAll} options={options} change={prerequisitesAll=>update({prerequisitesAll})}/>
        <Links label="Au moins une" values={q.prerequisitesAny} options={options} change={prerequisitesAny=>update({prerequisitesAny})}/>
      </details>
      <Orders q={q} update={update} people={people}/>
      <h3>Récompenses</h3>
      <div className="st-pair"><label>Fer<input type="number" min="0" value={q.money} onChange={e=>update({money:+e.target.value})}/></label>
        <label>XP attribuée<input type="number" min="0" value={q.xp.amount} onChange={e=>update({xp:{...q.xp,amount:+e.target.value}})}/></label></div>
      <Choice label="Métier récompensé" value={q.xp.job} change={job=>update({xp:{...q.xp,job}})} options={jobs.map(j=>[j.id,j.name])}/>
      <Items label="Objets remis au joueur" rows={q.rewards} change={rewards=>update({rewards})}/>
      <details><summary>Préparation privée · {q.implementation.tasks.length} tâches importées</summary>
        <label>Notes<textarea value={q.implementation.summary} onChange={e=>update({implementation:{...q.implementation,summary:e.target.value}})}/></label>
        <label>État<select value={q.implementation.status} onChange={e=>update({implementation:{...q.implementation,status:e.target.value}})}>
          {Object.entries({TODO:"À faire",IN_PROGRESS:"En cours",BLOCKED:"Bloquée",DONE:"Terminée"}).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
        {q.implementation.tasks.map((t,i)=><label className="st-check" key={i}><input type="checkbox" checked={t.status==="DONE"} onChange={e=>update({implementation:{...q.implementation,tasks:replace(q.implementation.tasks,i,{...t,status:e.target.checked?"DONE":"TODO"})}})}/>{t.label} · {t.notes}</label>)}
      </details>
    </div><Preview q={q} index={index}/></div>}
  </>
}
