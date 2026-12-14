import React,{useState} from "react";
import {bundle} from "./model.mjs";
import {priceState} from "../../utils/npcPrices.mjs";

const patterns={
  Éclairage:["minecraft:torch","minecraft:candle","minecraft:lantern"],
  Vivres:["minecraft:bread","minecraft:wheat","minecraft:carrot"],
  Voyage:["minecraft:lead","minecraft:compass","minecraft:map"]
};

export default function ShopTools({draft,change,disabled}){
  const [list,set]=useState(""),[message,say]=useState(""),[lot,quantity]=useState(1);
  function append(ids){
    try{
      const fresh=bundle(ids,draft.offers,draft.references).map(o=>priceState(o,draft.references,true));
      if(fresh.length)change("offers",[...draft.offers,...fresh]);
      say(fresh.length+" article(s) ajouté(s) à stock nul. Vérifie le stock et les prix avant enregistrement. Doublons et identifiants invalides ignorés.");
    }catch(e){say(e.message)}
  }
  return <fieldset disabled={disabled}>
    <details><summary style={{cursor:"pointer",color:"#dfc184"}}>Modèles et édition en lot</summary>
      <div className="npc-shops-links">{Object.entries(patterns).map(([name,ids])=><button type="button" key={name} onClick={()=>append(ids)}>+ {name}</button>)}</div>
      <div className="npc-shops-fields">
        <label>Objets simples · un identifiant par ligne ou séparés par des virgules
          <textarea style={{background:"#182019",padding:10}} value={list} onChange={e=>set(e.target.value)} placeholder="minecraft:torch, minecraft:bread"/>
        </label>
        <button type="button" onClick={()=>append(list.split(/[\s,;]+/))}>Ajouter la liste</button>
        <label>Taille des lots<input type="number" min="1" max="64" value={lot} onChange={e=>quantity(+e.target.value)}/></label>
        <button type="button" disabled={!Number.isInteger(lot)||lot<1||lot>64} onClick={()=>change("offers",draft.offers.map(o=>({...o,lot})))}>Appliquer à tous les lots</button>
        <button type="button" onClick={()=>change("offers",draft.offers.map(o=>priceState(o,draft.references,false)))}>Figer les prix actuels</button>
      </div>
      <p role="status">{message}</p>
    </details>
  </fieldset>
}
