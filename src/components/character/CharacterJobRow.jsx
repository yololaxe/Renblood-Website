import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa";

export default function CharacterJobRow({ label, xp, level, maxLevel, nextXp, previousXp, image, reduced }) {
  const maxed = level >= maxLevel;
  const span = nextXp - previousXp;
  const progress = maxed ? 100 : span > 0 ? Math.min(100, Math.max(0, (xp - previousXp) / span * 100)) : 0;
  return <motion.article className="character-job" initial={reduced ? false : { opacity:0, y:12 }} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.45}}>
    <div className="character-job-icon" aria-hidden="true">{image ? <img src={image} alt="" loading="lazy"/> : <FaStar/>}</div>
    <div className="character-job-body"><div className="character-job-label"><h3>{label}</h3><span>Niv. <strong>{level}</strong></span></div>
      <div className="character-job-track" role="progressbar" aria-label={`Progression en ${label}`} aria-valuenow={Math.round(progress)} aria-valuemin="0" aria-valuemax="100">
        <motion.span initial={reduced ? false : {width:0}} whileInView={{width:`${progress}%`}} viewport={{once:true}} transition={{duration:reduced ? 0 : .85,ease:[.22,1,.36,1]}}/>
      </div>
      <p><span>{xp} XP</span><span>{maxed ? "Palier atteint" : span > 0 ? `Prochain niveau · ${nextXp} XP` : "Progression à venir"}</span></p>
    </div>
  </motion.article>;
}
