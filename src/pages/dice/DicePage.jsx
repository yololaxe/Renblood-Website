import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiArrowLeft, FiCheck, FiChevronRight, FiClock, FiRefreshCw, FiSearch, FiVolume2, FiVolumeX } from "react-icons/fi";
import { FaDiceD20, FaDiceD6, FaPercentage } from "react-icons/fa";
import { useUser } from "../../context/UserContext";
import { getPlayers, getPlayerData } from "../../services/api";
import useDiceTable from "./useDiceTable";
import DiceArtwork from "./DiceArtwork";
import { rangeError, dieLabel } from "./dice-model.mjs";
import "./dice.css";

const ATTRIBUTES=[{key:"dodge",label:"Esquive"},{key:"discretion",label:"Discrétion"},{key:"charisma",label:"Charisme"},{key:"rethoric",label:"Rhétorique"},{key:"negotiation",label:"Négociation"},{key:"influence",label:"Influence"}];
const PRESETS=[{max:20,label:"D20",icon:FaDiceD20},{max:6,label:"D6",icon:FaDiceD6},{max:100,label:"D100",icon:FaPercentage}];
const playerLabel=player=>player?.pseudo_minecraft||[player?.name,player?.surname].filter(Boolean).join(" ")||"Personnage";
const signed=value=>`${value>=0?"+":"−"}${Math.abs(value)}`;

export default function DicePage() {
  const {mfa}=useUser(), isAdmin=mfa.canAdmin;
  const table=useDiceTable();
  const [players,setPlayers]=useState([]),[loadingList,setLoadingList]=useState(false),[listError,setListError]=useState("");
  const [listRetry,setListRetry]=useState(0),[playerRetry,setPlayerRetry]=useState(0),[query,setQuery]=useState("");
  const [selectedPlayer,setSelectedPlayer]=useState(null),[stats,setStats]=useState(null),[loadingPlayer,setLoadingPlayer]=useState(false),[playerError,setPlayerError]=useState("");
  const [attribute,setAttribute]=useState(""),[min,setMin]=useState(1),[max,setMax]=useState(20);
  const busy=table.rolling||table.waiting;
  const invalid=rangeError(min,max);
  const bonusEntries=stats?.real_charact?.[attribute];
  const knownBonus=(Array.isArray(bonusEntries)?bonusEntries:bonusEntries?[bonusEntries]:[]).reduce((sum,item)=>sum+(Number(item?.count)||0),0);
  const modifier=isAdmin&&stats&&attribute&&Number.isFinite(Number(stats[attribute]))?Number(stats[attribute])+knownBonus:0;
  const unlinked=Boolean(selectedPlayer&&stats&&!/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(stats.id_minecraft||""));
  const selectedAttribute=ATTRIBUTES.find(item=>item.key===attribute);
  const result=table.result;
  const displayMin=result?.min??min,displayMax=result?.max??max;
  const extreme=result?.base!==undefined&&result.max>result.min?(result.base===result.max?"high":result.base===result.min?"low":""):"";
  const filtered=players.filter(player=>playerLabel(player).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().includes(query.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()));
  const reveal={initial:table.reduced?false:{opacity:0,y:14},animate:{opacity:1,y:0},transition:{duration:.5,ease:[.22,1,.36,1]}};

  useEffect(()=>{
    if(!isAdmin)return;
    let active=true;setLoadingList(true);setListError("");
    getPlayers("Admin").then(list=>{if(!active)return;if(Array.isArray(list))setPlayers(list);else setListError("La liste des joueurs est indisponible.");}).catch(()=>{if(active)setListError("La liste des joueurs est indisponible.");}).finally(()=>{if(active)setLoadingList(false);});
    return()=>{active=false;};
  },[isAdmin,listRetry]);
  useEffect(()=>{
    let active=true;setStats(null);setAttribute("");setPlayerError("");
    if(!isAdmin||!selectedPlayer){setLoadingPlayer(false);return;}
    setLoadingPlayer(true);
    getPlayerData(selectedPlayer.id).then(data=>{if(!active)return;if(data)setStats(data);else setPlayerError("Les caractéristiques n’ont pas pu être chargées.");}).catch(()=>{if(active)setPlayerError("Les caractéristiques n’ont pas pu être chargées.");}).finally(()=>{if(active)setLoadingPlayer(false);});
    return()=>{active=false;};
  },[isAdmin,selectedPlayer,playerRetry]);

  const roll=()=>{
    if(!isAdmin||invalid||busy||loadingPlayer||unlinked||selectedPlayer&&!stats||table.connection!=="shared")return;
    table.roll({min:Number(min),max:Number(max),mod:modifier,scope:selectedPlayer?"PLAYER":"ALL",playerId:selectedPlayer?.id,attribute:attribute||undefined});
  };
  return <main className="realm-page dice-page"><div className="dice-shell">
    <header className="dice-topline"><p className="dice-kicker">La table / Lancer de dés</p><div className={`dice-connection dice-connection--${table.connection}`} role="status"><i aria-hidden="true"/>{table.connection==="shared"?"Partagé en direct":table.connection==="connecting"?"Connexion…":"Table indisponible"}{table.connection==="local"&&<button type="button" onClick={table.reconnect} disabled={busy} aria-label="Reconnecter les dés partagés"><FiRefreshCw aria-hidden="true"/></button>}</div></header>
    <motion.header className="dice-intro" {...reveal}><div><h1>Lancer de dé</h1><p>{isAdmin?"Choisissez le dé, ajoutez un modificateur et lancez.":"Les lancers partagés apparaissent ici en direct."}</p></div><button type="button" className="dice-sound" onClick={table.toggleMute} aria-pressed={!table.muted} aria-label={table.muted?"Activer le son du dé":"Couper le son du dé"}>{table.muted?<FiVolumeX aria-hidden="true"/>:<FiVolume2 aria-hidden="true"/>}<span>{table.muted?"Son désactivé":"Son activé"}</span></button></motion.header>
    <div className={`dice-layout ${isAdmin?"dice-layout--admin":"dice-layout--spectator"}`}>
      <motion.section className="dice-stage" aria-labelledby="dice-stage-title" {...reveal}>
        <div className="dice-stage-heading"><p className="dice-kicker">{isAdmin?"Le jet":"La table commune"}</p><span id="dice-stage-title">{result?.source==="shared"?"Jet partagé":isAdmin?dieLabel(displayMin,displayMax):"En attente d’un lancer"}</span></div>
        <div className={`dice-tabletop${table.rolling?" is-rolling":""}`} aria-hidden="true">
          <div className="dice-table-orbit"/><div className="dice-table-shadow"/>
          <motion.div key={table.rollKey} className="dice-sculpture" initial={false} animate={table.rolling&&!table.reduced?{rotateX:[0,230,570,720],rotateY:[0,280,610,720],rotateZ:[0,-22,13,0],y:[0,-24,-8,0],scale:[1,.92,1.04,1]}:{rotateX:0,rotateY:0,rotateZ:0,y:0,scale:1}} transition={{duration:table.reduced||!table.rolling?0:.96,ease:[.32,.08,.28,1]}}>
            <DiceArtwork min={displayMin} max={displayMax} value={table.rolling?null:result?.source==="local"?result.base:null} caption={result?.source==="shared"||!isAdmin?"✦":dieLabel(displayMin,displayMax)} rolling={table.rolling}/>
          </motion.div>
          <AnimatePresence>{result&&!table.rolling&&!table.reduced&&<motion.div key={result.id} className="dice-landing-ring" initial={{scale:.6,opacity:.65}} animate={{scale:1.2,opacity:0}} exit={{opacity:0}} transition={{duration:.65}}/>}</AnimatePresence>
        </div>
        <div className="dice-outcome" role="status" aria-live="polite" aria-atomic="true">
          <p className="dice-result-label">{table.waiting?"En attente du serveur":table.rolling?"Le dé roule…":result?"Résultat du lancer":"La table est prête"}</p>
          {!table.rolling&&!table.waiting&&result?<motion.div key={result.id} initial={table.reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.28}}><strong className={`dice-result${extreme?` dice-result--${extreme}`:""}`}>{result.value}</strong><p className="dice-breakdown">{`${result.base}${result.mod!==0?` ${signed(result.mod)} = ${result.value}`:""} · ${dieLabel(result.min,result.max)} · ${result.scope==="PLAYER"?"Privé":"Tous les joueurs"}`}</p>{result.player&&<p className="dice-result-player">{result.player}{result.attribute?` · ${result.attribute}`:""}</p>}{extreme&&<span className={`dice-extreme dice-extreme--${extreme}`}>{extreme==="high"?"Maximum naturel":"Minimum naturel"}</span>}</motion.div>:<p className="dice-stage-hint">{table.rolling?"Le résultat arrive dans un instant.":table.waiting?"Le résultat sera diffusé après confirmation.":isAdmin?(invalid?"Corrigez les bornes pour lancer le dé.":`De ${min} à ${max}${modifier?`, puis ${signed(modifier)}`:""}.`):table.connection==="shared"?"L’administrateur peut lancer le dé pour le groupe.":"Les jets partagés seront visibles une fois la connexion rétablie."}</p>}
        </div>
        {isAdmin&&<button type="button" className="dice-roll-button" onClick={roll} disabled={busy||Boolean(invalid)||loadingPlayer||unlinked||Boolean(selectedPlayer&&!stats)||table.connection!=="shared"}><FaDiceD20 aria-hidden="true"/>{table.waiting?"Confirmation…":table.rolling?"Lancer en cours…":"Lancer le dé"}<FiChevronRight aria-hidden="true"/></button>}
        {isAdmin&&<p className="dice-local-note">{table.connection==="shared"?(selectedPlayer?`Jet privé pour ${playerLabel(selectedPlayer)} · jeu et site.`:"Jet ALL · tous les joueurs connectés, jeu et site."):"La table commune doit être connectée pour lancer."}</p>}
        {table.queued>0&&<p className="dice-queued" role="status">{table.queued} lancer{table.queued>1?"s":""} en attente</p>}
        {table.error&&<p className="dice-error" role="alert">{table.error}</p>}
      </motion.section>

      {isAdmin&&<>
        <motion.aside className="dice-people" aria-labelledby="dice-people-title" {...reveal}>
          <p className="dice-kicker">01 / Personnage</p><h2 id="dice-people-title">Pour qui ?</h2><p className="dice-section-note">Choisissez tous les joueurs ou un destinataire privé.</p><button type="button" className="dice-back dice-audience" aria-pressed={!selectedPlayer} disabled={busy} onClick={()=>setSelectedPlayer(null)}><FiCheck aria-hidden="true"/>Tous les joueurs (ALL)</button>
          {selectedPlayer?<>
            <button type="button" className="dice-back" disabled={busy} onClick={()=>setSelectedPlayer(null)}><FiArrowLeft aria-hidden="true"/>Changer de joueur</button>
            <div className="dice-selected-player"><span aria-hidden="true">{playerLabel(selectedPlayer).slice(0,1)}</span><div><h3>{playerLabel(selectedPlayer)}</h3><p>{selectedPlayer.rank||"Personnage"} · Jet privé</p></div></div>{unlinked&&<p className="dice-error">Ce personnage doit lier son compte Minecraft.</p>}
            {loadingPlayer?<p className="dice-empty" role="status">Chargement des caractéristiques…</p>:playerError?<div className="dice-error" role="alert"><p>{playerError}</p><button type="button" onClick={()=>setPlayerRetry(n=>n+1)}>Réessayer</button></div>:<div className="dice-attributes" aria-label="Modificateur de caractéristique"><button type="button" aria-pressed={!attribute} onClick={()=>setAttribute("")} disabled={busy}><span>Sans modificateur</span><strong>0</strong></button>{ATTRIBUTES.map(item=><button type="button" key={item.key} aria-pressed={attribute===item.key} disabled={busy} onClick={()=>setAttribute(attribute===item.key?"":item.key)}><span>{item.label}</span><strong>{signed((Number(stats?.[item.key])||0)+(Array.isArray(stats?.real_charact?.[item.key])?stats.real_charact[item.key]:stats?.real_charact?.[item.key]?[stats.real_charact[item.key]]:[]).reduce((sum,entry)=>sum+(Number(entry?.count)||0),0))}</strong>{attribute===item.key&&<FiCheck aria-hidden="true"/>}</button>)}</div>}
          </>:<>
            <label className="dice-player-search"><FiSearch aria-hidden="true"/><span className="sr-only">Rechercher un joueur</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Nom du joueur" disabled={busy}/></label>
            {loadingList?<p className="dice-empty" role="status">Chargement des joueurs…</p>:listError?<div className="dice-error" role="alert"><p>{listError}</p><button type="button" onClick={()=>setListRetry(n=>n+1)}>Réessayer</button></div>:<div className="dice-player-list">{filtered.length?filtered.map(player=><button type="button" key={player.id} disabled={busy} onClick={()=>setSelectedPlayer(player)}><span className="dice-player-initial" aria-hidden="true">{playerLabel(player).slice(0,1)}</span><span>{playerLabel(player)}<small>{player.rank||"Personnage"}</small></span><FiChevronRight aria-hidden="true"/></button>):<p className="dice-empty">{query?"Aucun joueur ne correspond.":"Aucun joueur disponible."}</p>}</div>}
          </>}
        </motion.aside>

        <motion.aside className="dice-settings" aria-labelledby="dice-settings-title" {...reveal}>
          <p className="dice-kicker">02 / Réglages</p><h2 id="dice-settings-title">Le dé & ses bornes</h2>
          <fieldset disabled={busy} className="dice-settings-fields"><legend className="sr-only">Configurer le dé</legend><div className="dice-presets">{PRESETS.map(preset=><button type="button" key={preset.max} aria-pressed={Number(min)===1&&Number(max)===preset.max} onClick={()=>{setMin(1);setMax(preset.max);}}><preset.icon aria-hidden="true"/>{preset.label}</button>)}</div>
            <div className="dice-bounds"><label htmlFor="dice-min">Minimum<input id="dice-min" type="number" min="1" max="100" step="1" value={min} onChange={event=>setMin(event.target.value)} aria-invalid={Boolean(invalid)} aria-describedby={invalid?"dice-range-error":undefined}/></label><span aria-hidden="true">—</span><label htmlFor="dice-max">Maximum<input id="dice-max" type="number" min="1" max="100" step="1" value={max} onChange={event=>setMax(event.target.value)} aria-invalid={Boolean(invalid)} aria-describedby={invalid?"dice-range-error":undefined}/></label></div>
            <p className="dice-section-note">Bornes incluses, de 1 à 100.</p>{invalid&&<p id="dice-range-error" className="dice-error" role="alert">{invalid}</p>}
          </fieldset>
          <dl className="dice-summary"><div><dt>Dé configuré</dt><dd>{invalid?"À corriger":dieLabel(min,max)}</dd></div><div><dt>Modificateur</dt><dd>{signed(modifier)}</dd></div><div><dt>Caractéristique</dt><dd>{selectedAttribute?.label||"Aucune"}</dd></div></dl>
          <p className="dice-settings-help">Le modificateur s’ajoute au jet. Il ne change pas les bornes du dé.</p>
        </motion.aside>
      </>}
    </div>
    <section className="dice-history" aria-labelledby="dice-history-title"><header><div><p className="dice-kicker">Le registre / Cette visite</p><h2 id="dice-history-title">Derniers lancers</h2></div><span>10 derniers résultats</span></header>{table.history.length?<ol>{table.history.map(item=><li key={item.id}><span className={`dice-history-source${item.source==="local"?" is-local":""}`}>{item.scope==="PLAYER"?"Privé":"ALL"}</span><strong>{item.value}</strong><span className="dice-history-description">{item.player||"Tous les joueurs"}{item.base!==undefined&&item.mod!==0&&<small>{item.base} {signed(item.mod)}</small>}</span><time><FiClock aria-hidden="true"/>{item.time}</time></li>)}</ol>:<p className="dice-empty">Les résultats de vos prochains lancers apparaîtront ici.</p>}</section>
    <footer className="dice-footer">Renblood · La table de jeu<span>{isAdmin?"Administration des lancers":"Vue des joueurs"}</span></footer>
  </div></main>;
}
