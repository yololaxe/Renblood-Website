import React,{useEffect,useState} from "react";
import {Link} from "react-router-dom";
import {FaFeatherAlt, FaMapMarkedAlt, FaScroll, FaTasks, FaRegCompass} from "react-icons/fa";
import axios from "../../services/axiosInstance";
import {useUser} from "../../context/UserContext";
import Writing,{Links} from "./Writing";
import {Terrain,Tasks,Checks} from "./Terrain";
import Rehearsal from "./Rehearsal";
import {steps,project,cloneProject} from "./model.mjs";
import "./studio.css";

const url="/quests/studio/";
const tabs=[["Dossier",FaScroll],["Écriture",FaFeatherAlt],["Terrain",FaMapMarkedAlt],["Essai joueur",FaRegCompass],["Contrôles",FaTasks]];
const count=(n,label)=>n+" "+label+(n>1?"s":"");
const fresh=()=>({stage:"DRAFT",data:project()});
const fail=e=>e.response?.data?.message||e.response?.data?.error||"Connexion impossible. Ton dossier reste dans l’éditeur.";
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const forget=k=>{try{localStorage.removeItem(k)}catch{/* storage disabled */}};

export default function Studio(){
  const {userId}=useUser();
  const [index,setIndex]=useState(null), [row,setRow]=useState(fresh),[doc,setDoc]=useState(row.data);
  const [busy,lock]=useState(false),[notice,say]=useState(""),[tab,show]=useState(0),[position,select]=useState(0);
  const [tested,confirmTest]=useState(false),[search,filter]=useState(""),[recovery,recover]=useState(null);
  const [shelf,toggleShelf]=useState(false);
  const [now,tick]=useState(Date.now);
  const dirty=doc!==row.data;
  const frozen=["OPEN","ARCHIVED"].includes(row.stage);
  const next=Object.keys(steps)[Object.keys(steps).indexOf(row.stage)+1];
  const storage="renblood-studio:v1:"+axios.defaults.baseURL+":"+userId+":"+(row._id||"new");
  const expired=row.report&&now-row.report.time*1000>1800000;
  const ready=row.check?.current&&!expired&&!row.check.errors.length&&row.report?.results.every(r=>r.state==="ok");
  const patch=data=>{setDoc(d=>({...d,...data}));confirmTest(false);say("")};
  const allow=()=>!dirty||window.confirm("Quitter cette version ? La copie locale sera proposée à la prochaine ouverture.");
  async function catalogue(){
    const {data}=await axios.get(url);setIndex(data);
  }
  useEffect(()=>{
    let active=true;
    axios.get(url).then(({data})=>{if(active)setIndex(data)}).catch(e=>{if(active)say(fail(e))});
    return ()=>{active=false};
  },[]);
  useEffect(()=>{
    if(!row.report)return;
    const timeout=setTimeout(()=>tick(Date.now()),Math.max(1,row.report.time*1000+1800001-Date.now()));
    return ()=>clearTimeout(timeout);
  },[row.report]);
  useEffect(()=>{
    const saved=read(storage);
    recover(saved?.data&&JSON.stringify(saved.data)!==JSON.stringify(row.data)?saved:null);
  },[storage,row]);
  useEffect(()=>{
    if(!dirty||!userId)return;
    try{localStorage.setItem(storage,JSON.stringify({data:doc,revision:row.revision}))}
    catch{say("Stockage local indisponible. Enregistre le dossier avant de quitter.")}
    const leave=e=>{e.preventDefault();e.returnValue=""};
    window.addEventListener("beforeunload",leave);
    return ()=>window.removeEventListener("beforeunload",leave);
  },[dirty,doc,storage,userId,row.revision]);

  function install(value,newTab=0){
    toggleShelf(false);setRow(value);setDoc(value.data);select(0);show(newTab);say("");confirmTest(false);tick(Date.now());
  }
  async function load(code,keep=false){
    if(busy||!allow())return;
    if(!code){install(fresh());return}
    lock(true);
    try{
      const {data}=await axios.get(url+code+"/");
      install(data,keep?tab:0);
      if(keep)await catalogue();
    }catch(e){say(fail(e))}finally{lock(false)}
  }
  async function save(stage){
    if(busy)return;
    if(stage==="OPEN"&&!window.confirm("Publier ces nouvelles quêtes dans le catalogue actif ? Les joueurs pourront les découvrir."))return;
    if(stage==="ARCHIVED"&&!window.confirm("Archiver ce dossier ? Les quêtes ouvertes et les progressions resteront disponibles."))return;
    lock(true);
    try{
      const payload=stage?{action:"advance",stage,tested}:{action:"save",data:doc};
      const {data}=await axios.post(url+(row._id||"new")+"/",{...payload,revision:row.revision});
      forget(storage);
      setRow(data);setDoc(data.data);confirmTest(false);tick(Date.now());
      if(stage)show(4);
      setIndex(old=>({...old,projects:[data,...old.projects.filter(p=>p._id!==data._id)]}));
      say(stage==="OPEN"?"Ouvert. Relance le contrôle en jeu pour confirmer le chargement du catalogue.":"Dossier enregistré.");
      if(stage==="OPEN")await catalogue();
    }catch(e){say(fail(e))}finally{lock(false)}
  }
  function copy(source){
    if(row._id && read(storage.slice(0,storage.lastIndexOf(":")+1)+"new") && !window.confirm("Remplacer le brouillon local non enregistré par cette copie ?"))return;
    install(fresh());setDoc(cloneProject(source));say("Copie privée. Vérifie les rôles et les identifiants avant l’enregistrement.");
  }
  const projects=index?.projects.filter(p=>p.data.title.toLocaleLowerCase("fr").includes(search.toLocaleLowerCase("fr")))||[];
  return <main className="studio"><div className="st-shell">
    <header className="st-line"><Link to="/admin-dashboard">← Administration</Link><small>Renblood &nbsp; / &nbsp; Préparation de session</small>
      <Link to="/admin/quests">Quêtes en ligne ↗</Link></header>
    <div className="st-line st-title"><h1>Atelier des aventures</h1>
      <button disabled={busy} onClick={()=>load(null)}>+ Nouveau dossier</button>
      <button disabled={busy} onClick={()=>catalogue().then(()=>say("Répertoire actualisé.")).catch(e=>say(fail(e)))}>Actualiser le répertoire</button>
    </div>
    {!index?<p role="status">{notice||"Ouverture du registre…"}</p>:
    <div className="st-layout">
      <button className="st-reveal" aria-expanded={shelf} onClick={()=>toggleShelf(!shelf)}>Registre · {index.projects.length} {shelf?"−":"+"}</button>
      <aside className={"st-shelf"+(shelf?" is-open":"")}><small>Registre · {index.projects.length}</small>
        <input aria-label="Filtrer les dossiers" placeholder="Rechercher…" value={search} onChange={e=>filter(e.target.value)}/>
        <div>{projects.map(p=><button key={p._id} disabled={busy} aria-pressed={p._id===row._id} onClick={()=>load(p._id)}>
          <strong>{p.data.title}</strong><span>{steps[p.stage]} · v{p.revision}</span></button>)}</div>
        {!projects.length&&<p>{search?"Aucun résultat":"Ton premier dossier apparaîtra ici."}</p>}
      </aside>
      <div>
        <nav className="st-line">{tabs.map(([label,Icon],i)=><button key={label} aria-pressed={tab===i} onClick={()=>show(i)}><Icon aria-hidden/>{label}</button>)}</nav>
        <div className="st-line st-track">{Object.entries(steps).map(([id,label])=><span key={id} aria-current={row.stage===id?"step":undefined}>{label}</span>)}</div>
        {recovery&&!dirty&&<div className="st-line"><b>Une copie locale existe.</b>
          <button onClick={()=>{if(recovery.revision===row.revision&&!frozen)setDoc(recovery.data);else copy(recovery.data);recover(null)}}>{recovery.revision===row.revision&&!frozen?"Restaurer":"Récupérer dans une copie"}</button>
          <button onClick={()=>{forget(storage);recover(null)}}>Ignorer</button></div>}
        <p role="status" className="st-notice">{notice}</p>
        <fieldset disabled={busy||frozen} className="st-body" key={tab+"-"+(row._id||"new")}>
          {tab===0&&<>
            <label className="st-name">Nom du dossier<input placeholder="Les lanternes de Shaleton" maxLength="160" value={doc.title} onChange={e=>patch({title:e.target.value})}/></label>
            <div className="st-columns"><div>
              <label>Notes privées de l’équipe<textarea rows="5" placeholder="Scène, intentions, responsables…" value={doc.notes} onChange={e=>patch({notes:e.target.value})}/></label>
              <Links label="Quêtes déjà ouvertes · liens de contexte" values={doc.related} options={index.quests.map(q=>[q.questId,q.name+" · "+q.questId])} change={related=>patch({related})}/>
            </div><aside className="st-print"><small>Déroulé</small>
              <h2>{count(doc.quests.length,"quête")} à préparer</h2>
              {doc.quests.map((q,i)=><button key={i} onClick={()=>{select(i);show(1)}}>{q.name||q.questId}</button>)}
              <p>{count(doc.shops.length,"boutique")} · {count(doc.routes.length,"route")} · {count(doc.inns.length,"auberge")} · {count(doc.halls.length,"hall")}</p>
              <p>Écris les scènes, relie les installations, puis joue la remise. Les contrôles indiquent ce qui manque avant l’ouverture.</p>
              <button onClick={()=>show(1)}>Passer à l’écriture →</button></aside>
            </div><Tasks doc={doc} patch={patch}/>
          </>}
          {tab===1&&<Writing {...{doc,index,patch,position,select}}/>}
          {tab===2&&<Terrain {...{doc,index,patch}}/>}
        </fieldset>
        {tab===3&&<Rehearsal key={(row._id||"new")+":"+row.revision} doc={doc} index={index} supplies={!dirty?row.check?.supplies:[]} sessionKey={storage+":essai:"+row.revision}/>}
        {tab===4&&<><Checks row={expired?{...row,check:{...row.check,current:false}}:row} dirty={dirty} refresh={()=>load(row._id,true)}/>
          {row.stage==="TEST"&&<label className="st-check"><input type="checkbox" checked={tested} onChange={e=>confirmTest(e.target.checked)}/>J’ai testé ce parcours et vérifié les avertissements.</label>}
          {!frozen&&row._id&&<button disabled={dirty||busy} onClick={()=>save("ARCHIVED")}>Archiver sans publier</button>}
        </>}
        <div className="st-actions st-line">
          <span>{dirty?"Modifications locales":row._id?"Version "+row.revision:"Dossier privé"} · {steps[row.stage]}</span>
          {row._id&&<button disabled={busy} onClick={()=>copy(doc)}>Copier</button>}
          {!frozen&&<button className="st-gold" disabled={busy||!dirty||!doc.title.trim()} onClick={()=>save()}>Enregistrer</button>}
          {row._id&&next&&<button disabled={busy||dirty||(next==="READY"&&(!ready||!tested))||(next==="OPEN"&&!ready)}
            onClick={()=>save(next)}>{next==="OPEN"?"Ouvrir aux joueurs":next==="ARCHIVED"?"Archiver le dossier":"Passer à « "+steps[next]+" »"}</button>}
        </div>
        {row._id&&<p className="st-foot">{doc.title} · {row._id} · {frozen?"Le dossier est figé. Les quêtes publiées restent jouables.":"Toute modification du contenu invalide les contrôles du terrain."}</p>}
      </div>
      <datalist id="studio-items">{index.items.map(r=><option key={r.item_id} value={r.item_id}>{r.display_name}</option>)}</datalist>
    </div>}
  </div></main>
}
