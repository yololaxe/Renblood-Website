import { useEffect, useRef, useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiX, FiFileText } from "react-icons/fi";
import { MoneyDisplay } from "../MoneyDisplay";

export default function CharacterLicenceDialog({ licence, onClose }) {
  const close = useRef(null), id = useId(), reduced = useReducedMotion();
  useEffect(() => {
    const previous = document.activeElement, overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";close.current?.focus();
    return () => { document.body.style.overflow = overflow;if(previous?.isConnected)previous.focus(); };
  }, []);
  return <motion.div className="character-dialog-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:reduced ? 0 : .2}} onClick={event => { if(event.target===event.currentTarget)onClose(); }}>
    <motion.section role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} className="character-dialog" initial={reduced ? false : {y:18,scale:.98}} animate={{y:0,scale:1}} exit={reduced ? {} : {y:12,scale:.98}} transition={{duration:reduced ? 0 : .25}} onKeyDown={event => {
      if(event.key==="Escape"){event.preventDefault();onClose();}
      if(event.key==="Tab"){
        const nodes=[...event.currentTarget.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')];
        const first=nodes[0],last=nodes[nodes.length-1];
        if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}
        if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
      }
    }}>
      <button ref={close} type="button" className="character-dialog-close" onClick={onClose} aria-label="Fermer la licence"><FiX/></button>
      <span className="character-document-mark" aria-hidden="true"><FiFileText/></span><p className="character-kicker">Registre des licences</p><h2 id={`${id}-title`}>{licence.name}</h2>
      <dl><div><dt>Propriétaire</dt><dd>{licence.owner_name || "Non renseigné"}</dd></div><div><dt>Exploitant</dt><dd>{licence.exploitant_name || "Non renseigné"}</dd></div><div><dt>Prix</dt><dd><MoneyDisplay value={licence.price}/></dd></div><div><dt>Validité</dt><dd>{licence.start_date || "—"}<span> au </span>{licence.end_date || "—"}</dd></div></dl>
      {licence.details && <p className="character-dialog-note">{licence.details}</p>}
    </motion.section>
  </motion.div>;
}
