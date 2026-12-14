import React,{useState} from "react";
import {Link} from "react-router-dom";
import {Links,npcLabel} from "./Writing";
import {npcOptions} from "../../services/npcSelection.mjs";
const assistants=[
  ["routes","Route commerciale","Nom exact ou identifiant",["/ns road list","/ns road economy"],["Tracer les points et terminer le parcours","Vérifier le sens, les délais et la ville","Observer un passage et un échange"]],
  ["inns","Auberge","Nom de l’établissement",["/ms auberge list","/ms auberge route list"],["Lier une route de type auberge","Composer 4 plats, 2 boissons et 2 entrées","Activer et servir un client"]],
  ["halls","Exploration","X Y Z du bloc du hall",["/ms exploration status","/ms exploration incidents"],["Vérifier le hall et les coffres libres","Sur copie du monde, tester refus, départ et reconnexion","Vérifier le retour des animaux, objets et joueurs"]]
];
export function Command({text}){
  const [message,set]=useState("Copier");
  return <div className="st-command"><code>{text}</code><button type="button" onClick={async()=>{
    try{await navigator.clipboard.writeText(text);set("Copié")}catch{set("Sélectionne le texte")}
  }}>{message}</button></div>
}
export function Tasks({doc,patch}){
  const [label,set]=useState(""),[kind,type]=useState("Construction");
  return <section><h3>Travaux et essais · {doc.tasks.filter(t=>t.done).length}/{doc.tasks.length}</h3>
    {doc.tasks.map((t,i)=><div className="st-line" key={i}><label className="st-check"><input type="checkbox" checked={t.done} onChange={()=>patch({tasks:doc.tasks.map((a,j)=>j===i?{...a,done:!a.done}:a)})}/>{t.kind} · {t.label}</label>
      <button onClick={()=>patch({tasks:doc.tasks.filter((_,j)=>i!==j)})}>Retirer</button></div>)}
    <div className="st-line"><select aria-label="Type de tâche" value={kind} onChange={e=>type(e.target.value)}>{["Construction","PNJ","Métier","Test","Décor"].map(v=><option key={v}>{v}</option>)}</select>
      <input placeholder="Ex. dégager le quai de Shaleton" aria-label="Tâche à réaliser" value={label} onChange={e=>set(e.target.value)}/>
      <button disabled={!label.trim()} onClick={()=>{patch({tasks:[...doc.tasks,{kind,label,done:false}]});set("")}}>Ajouter</button></div>
  </section>
}
function Assistant({spec,doc,patch}){
  const [key,title,placeholder,commands,tasks]=spec;
  const [value,set]=useState("");
  const ref=value.trim();
  return <article className="st-order"><h3>{title}</h3>
    <ol>{tasks.map(t=><li key={t}>{t}</li>)}</ol>
    {commands.map(text=><Command text={text} key={text}/>)}
    <div className="st-line"><input aria-label={title} value={value} placeholder={placeholder} onChange={e=>set(e.target.value)}/>
      <button disabled={!ref||doc[key].includes(ref)} onClick={()=>{patch({[key]:[...doc[key],ref]});set("")}}>Relier</button></div>
    {doc[key].map(id=><div key={id}><div className="st-line"><b>{id}</b>
      <button onClick={()=>patch({tasks:[...doc.tasks,...tasks.map(t=>({label:id+" · "+t,done:false,kind:title})).filter(t=>!doc.tasks.some(x=>x.label===t.label))]})}>Ajouter les étapes aux travaux</button>
      <button onClick={()=>patch({[key]:doc[key].filter(x=>x!==id)})}>Détacher</button></div>
      {key!=="halls"&&<Command text={(key==="routes"?"/ns road status ":"/ms auberge status ")+JSON.stringify(id)}/>}</div>)}
  </article>
}
export function Terrain({doc,patch,index}){
  const refs=new Set([...doc.npcs,...doc.quests.flatMap(q=>[q.startNpcId,q.completionNpcId,...q.objectives.map(o=>o.target.npcId)])].filter(Boolean));
  return <>
    <div className="st-columns"><section>
      <h2>Distribution</h2><p>Les rôles des quêtes sont inclus automatiquement. Ajoute ici les autres présences nécessaires.</p>
      <Links label="Autres personnages en jeu" values={doc.npcs} options={npcOptions(index.npcs).map(n=>[n.npc_id,npcLabel(n)])} change={npcs=>patch({npcs})}/>
      {[...refs].map(id=>{
        const npc=index.npcs.find(n=>n.npc_id===id);
        return <article className="st-order" key={id}><b>{npc?npcLabel(npc):id}</b>
          <p>{npc?.character_name||"Sans fiche de lore"} · {npc?.type||"Inconnu"}</p>
          {npc?.spawns?.length?npc.spawns.map(s=><Command key={s.spawn_id} text={"/ns npc info "+s.spawn_id}/>):<p>Aucun placement fixe actif</p>}
          <div className="st-line"><Link target="_blank" to={"/admin/characters?npc="+encodeURIComponent(id)}>Fiche et archivage ↗</Link>
            <Link target="_blank" to={"/histoires/npcs?npc="+encodeURIComponent(id)}>Rôles, dialogues et boutique ↗</Link></div>
        </article>
      })}
    </section><section><h2>Comptoirs</h2>
      <Links label="Sources d’approvisionnement" values={doc.shops} options={index.shops.map(s=>[s.id,s.name+(s.active?"":" · fermée")])} change={shops=>patch({shops})}/>
      <Link to="/admin/npc-shops" target="_blank">Catalogues, modèles et prix ↗</Link>
      <Command text="/ns shop create"/><Command text="/ns npc inspect"/>
      <p>Pour un même PNJ, le clic droit ouvre le dialogue et Maj + clic droit ouvre la boutique liée. Les articles restent gérés par leur comptoir.</p>
      <p>Déplace ou désactive une apparition avec son identifiant. Archive le profil depuis le répertoire pour suspendre toutes ses apparitions. La suppression définitive est réservée aux profils sans liens.</p>
    </section></div>
    <h2>Repères dans le monde principal</h2>
    <div className="st-guides">{assistants.map(spec=><Assistant key={spec[0]} spec={spec} doc={doc} patch={patch}/>)}</div>
    <Tasks doc={doc} patch={patch}/>
  </>
}

const labels={npc:"PNJ",shop:"Boutique",item:"Objet",quest:"Quête",route:"Route",inn:"Auberge",hall:"Hall"};
export function Checks({row,dirty,refresh}){
  const c=row.check;
  const current=c?.current&&!dirty;
  const good=current&&row.report.results.every(r=>r.state==="ok");
  return <section>
    <div className="st-line"><h2>Est-ce jouable ?</h2>
      <button disabled={dirty||!row._id} onClick={refresh}>Actualiser les contrôles</button></div>
    {dirty||!c?<p>Enregistre pour recalculer les contrôles.</p>:<>
      <p role="status">{c.errors.length?c.errors.length+" blocage"+(c.errors.length>1?"s":""):good?"Contrôles confirmés":"Aucun blocage de configuration · terrain à confirmer"}</p>
      {c.errors.length>0&&<div className="st-line"><Link target="_blank" to="/admin/characters">Vérifier les profils ↗</Link>
        <Link target="_blank" to="/admin/npc-shops">Corriger les offres ↗</Link>
        <Link target="_blank" to="/admin/markets/reference-items">Définir les prix ↗</Link></div>}
      {c.errors.map((e,i)=><p className="st-error" key={i}>× {e}</p>)}
      {c.warnings.map((e,i)=><p key={i}>△ {e}</p>)}
      {c.supplies.length>0&&<h3>Approvisionnement du dossier</h3>}
      {c.supplies.map((s,i)=><p key={i}>{s.item} × {s.count} · {s.shop} · {s.lots} lot(s) · {s.cost} fer · {s.enough?"stock suffisant":"stock insuffisant"}</p>)}
      {row.stage==="DRAFT"?<p>Passe à l’installation pour recevoir les commandes en jeu.</p>:row.stage!=="ARCHIVED"&&<>
        <h3>Contrôle sur place</h3><Command text={"/mc admin atelier "+row._id}/>
        {row.data.quests.length>0&&<Command text={"/mc admin atelier "+row._id+" apercu"}/>}
        <p>Exécute le contrôle sur le serveur, puis actualise ici. Tu peux te déplacer et recommencer pour les zones éloignées. Les observations durent 30 minutes sur la même instance.</p>
      </>}
      {row.report&&<p>{current?"Observation":"Observation périmée"} · {new Date(row.report.time*1000).toLocaleString("fr-FR")} · {row.report.instance.slice(0,8)}</p>}
      {c.probes.map((p,i)=>{
        const result=current?row.report.results[i]:null;
        return <div className="st-result" key={i}><strong>{labels[p.kind]} · {p.name||p.id}</strong>
          <span className={result?.state==="ok"?"st-good":result?.state==="error"?"st-error":""}>{result?.message||"À vérifier"}{result?.cached?" · vu précédemment":""}</span>
          {p.spawns?.map(s=><small key={s.spawn_id}>{s.world} · {[s.x,s.y,s.z].map(Math.floor).join(" ")}</small>)}
        </div>
      })}
    </>}
  </section>
}
