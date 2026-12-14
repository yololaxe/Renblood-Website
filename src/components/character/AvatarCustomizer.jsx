import { useId, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiUser, FiScissors, FiLayers, FiFeather, FiSun, FiShuffle, FiCornerUpLeft, FiDownload, FiCheck } from "react-icons/fi";
import AvatarPortrait from "./AvatarPortrait";
import { AVATAR_OPTIONS, resolveAvatar, randomAvatar, avatarOption } from "../../services/avatar";
import "./avatar.css";

const TABS = [{ id: "face", label: "Visage", icon: FiUser }, { id: "hair", label: "Cheveux", icon: FiScissors }, { id: "outfit", label: "Tenue", icon: FiLayers }, { id: "details", label: "Détails", icon: FiFeather }, { id: "background", label: "Fond", icon: FiSun }];
export default function AvatarCustomizer({ value, portrait, onChange, name, error, eyebrow = "Apparence" }) {
  const [tab, setTab] = useState("face"), [canUndo, setCanUndo] = useState(false), [notice, setNotice] = useState("");
  const history = useRef([]), preview = useRef(null), tabList = useRef(null), id = useId();
  const reduced = useReducedMotion();
  const avatar = resolveAvatar(value, portrait);
  const change = next => {
    if (JSON.stringify(next) === JSON.stringify(avatar)) return;
    history.current = [...history.current.slice(-19), avatar]; setCanUndo(true); setNotice(""); onChange(next);
  };
  const undo = () => { const previous = history.current.pop(); if (previous) { onChange(previous); setCanUndo(history.current.length > 0); setNotice("Dernier changement annulé."); } };
  const download = () => {
    const node = preview.current?.querySelector("svg"); if (!node) return;
    const blob = new Blob([new XMLSerializer().serializeToString(node)], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob), link = document.createElement("a"); link.href = url; link.download = "renblood-portrait.svg"; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setNotice("Portrait exporté. Pensez à enregistrer votre profil pour le conserver sur le site.");
  };
  const group = (key, label, style = "text") => <fieldset className="avatar-choice-group"><legend>{label}<span>{avatarOption(key, avatar[key]).label}</span></legend>
    <div className={`avatar-options avatar-options--${style}`}>{AVATAR_OPTIONS[key].map(option => <button key={option.id} type="button" className={`avatar-option${avatar[key] === option.id ? " is-selected" : ""}`} aria-pressed={avatar[key] === option.id} aria-label={`${label} : ${option.label}`}
      title={option.label} onClick={() => change({ ...avatar, [key]: option.id })}>
      {style === "color" ? <><span className="avatar-color" style={{ "--swatch": option.color }} />{avatar[key] === option.id && <FiCheck className="avatar-color-check" aria-hidden="true" />}<span className="sr-only">{option.label}</span></> : <>
        {style === "illustrated" && <AvatarPortrait avatar={{ ...avatar, [key]: option.id }} label={option.label} />}<span>{option.label}</span></>}
    </button>)}</div></fieldset>;
  return <section className="avatar-atelier" aria-labelledby={`${id}-title`} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} tabIndex="-1">
    <header className="avatar-heading"><div><p className="realm-eyebrow">{eyebrow}</p><h3 id={`${id}-title`}>Votre portrait</h3></div><p>Choisissez les traits,<br />la tenue et les détails.</p></header>
    <div className="avatar-toolbar"><button type="button" onClick={() => change(randomAvatar())}><FiShuffle aria-hidden="true" />Au hasard</button><button type="button" disabled={!canUndo} onClick={undo}><FiCornerUpLeft aria-hidden="true" />Annuler</button><button type="button" onClick={download}><FiDownload aria-hidden="true" />Exporter</button></div>
    <div className="avatar-tab-list" role="tablist" aria-label="Personnaliser le portrait" ref={tabList} onKeyDown={event => {
      const current = TABS.findIndex(item => item.id === tab); let next;
      if (event.key === "ArrowRight") next = (current + 1) % TABS.length;
      if (event.key === "ArrowLeft") next = (current + TABS.length - 1) % TABS.length;
      if (event.key === "Home") next = 0; if (event.key === "End") next = TABS.length - 1;
      if (next !== undefined) { event.preventDefault(); setTab(TABS[next].id); tabList.current.children[next].focus(); }
    }}>{TABS.map(item => <button type="button" key={item.id} id={`${id}-tab-${item.id}`} role="tab" aria-selected={tab === item.id} tabIndex={tab === item.id ? 0 : -1} aria-controls={`${id}-panel-${item.id}`} onClick={() => setTab(item.id)}><item.icon aria-hidden="true"/>{item.label}</button>)}</div>
    <div className="avatar-workbench"><figure className="avatar-live-preview" ref={preview}><div className="avatar-preview-halo" aria-hidden="true"/><AvatarPortrait avatar={avatar} /><figcaption><strong>{name || "Votre personnage"}</strong><span className="avatar-preview-label">Aperçu en direct</span></figcaption></figure>
      <motion.div key={tab} initial={reduced ? false : {opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22}} className="avatar-controls" role="tabpanel" id={`${id}-panel-${tab}`} aria-labelledby={`${id}-tab-${tab}`} tabIndex="0">
        {tab === "face" && <>{group("face", "Traits", "illustrated")}{group("age", "Âge apparent")}{group("gaze", "Regard")}{group("brows", "Sourcils")}{group("nose", "Nez")}{group("mouth", "Expression")}{group("skin", "Carnation", "color")}{group("eyes", "Iris", "color")}{group("ears", "Oreilles")}{group("mark", "Singularité")}</>}
        {tab === "hair" && <>{group("hair", "Coiffure", "illustrated")}{group("hairColor", "Couleur des cheveux", "color")}{group("beard", "Pilosité")}</>}
        {tab === "outfit" && <>{group("outfit", "Vêtement", "illustrated")}{group("cloth", "Étoffe", "color")}{group("emblem", "Motif de la tenue")}</>}
        {tab === "details" && <>{group("headwear", "Couvre-chef", "illustrated")}{group("accessory", "Ornement")}<p className="avatar-help">Le couvre-chef peut masquer une partie de la coiffure.</p></>}
        {tab === "background" && <>{group("background", "Arrière-plan", "color")}{group("scene", "Décor", "illustrated")}<p className="avatar-help">Les couleurs et les ornements sont purement visuels. Ils ne changent ni votre maison ni votre métier en jeu.</p></>}
      </motion.div>
    </div>
    {error && <p id={`${id}-error`} className="registration-error-text" role="alert">{error}</p>}
    <p className="avatar-save-hint">Vos choix seront sauvegardés avec votre profil.</p><span className="avatar-status" role="status">{notice}</span>
  </section>;
}
