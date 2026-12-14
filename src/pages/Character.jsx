import { PROFILE_SETTINGS_PATH } from "../services/profileNavigation";
import LivingPortrait from "../components/character/LivingPortrait";
import { useUser } from "../context/UserContext";
import CharacterJobRow from "../components/character/CharacterJobRow";
import CharacterLicenceDialog from "../components/character/CharacterLicenceDialog";
import "../components/character/character-sheet.css";
import { FiMapPin, FiEdit3, FiArrowUpRight, FiArrowDownRight, FiFileText } from "react-icons/fi";
// src/pages/Character.jsx
import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { listenToAuthChanges } from "../data/firebaseConfig";
import {
  getPlayerFullProfile,
  initializeStatsBonus,
  getPlayerDiscord,
  getDiscordLink,
  unlinkDiscord,
  getOnlineDiscordMembers,
  managePlayerLicences,
} from "../services/api";
import { MoneyDisplay } from "../components/MoneyDisplay";
import Toast from "../components/Toast";
import LoadingButton from "../components/LoadingButton";
import StatCard from "../components/character/StatCard";
import {
  FaSync,
  FaUserCircle,
  FaDiscord,
  FaHeart,
  FaFistRaised,
  FaBolt,
  FaBullseye,
  FaShieldAlt,
  FaHeartbeat,
  FaPalette,
  FaBoxOpen,
  FaMagic,
  FaRunning,
  FaUserNinja,
  FaSmile,
  FaBullhorn,
  FaHandshake,
  FaCrown,
  FaGraduationCap,
  FaFileContract,
  FaTimes,
  FaStar,
  FaLink,
  FaUnlink
} from "react-icons/fa";

// définitions de métiers en français
import { categories, specials } from "../data/metiers";

// --- CONFIGURATION DES STATS ---
const STAT_GROUPS = {
  physical: {
    label: "Physique & Combat",
    color: "text-red-400",
    border: "border-red-500/30",
    bg: "bg-red-500/10",
    stats: [
      { key: "life", icon: <FaHeart />, label: "Vie" },
      { key: "strength", icon: <FaFistRaised />, label: "Force" },
      { key: "resistance", icon: <FaShieldAlt />, label: "Résistance" },
      { key: "regeneration", icon: <FaHeartbeat />, label: "Régénération" },
    ]
  },
  agility: {
    label: "Agilité & Compétence",
    color: "text-yellow-400",
    border: "border-yellow-500/30",
    bg: "bg-yellow-500/10",
    stats: [
      { key: "speed", icon: <FaBolt />, label: "Vitesse" },
      { key: "dodge", icon: <FaRunning />, label: "Esquive" },
      { key: "haste", icon: <FaPalette />, label: "Célérité" },
      { key: "reach", icon: <FaBullseye />, label: "Portée" },
      { key: "skill", icon: <FaGraduationCap />, label: "Compétence" },
    ]
  },
  social: {
    label: "Social & Mental",
    color: "text-amber-300",
    border: "border-amber-600/30",
    bg: "bg-blue-500/10",
    stats: [
      { key: "mana", icon: <FaMagic />, label: "Mana" },
      { key: "charisma", icon: <FaSmile />, label: "Charisme" },
      { key: "rethoric", icon: <FaBullhorn />, label: "Rhétorique" },
      { key: "negotiation", icon: <FaHandshake />, label: "Négociation" },
      { key: "influence", icon: <FaCrown />, label: "Influence" },
      { key: "discretion", icon: <FaUserNinja />, label: "Discrétion" },
    ]
  }
};

// Traduction camel_case → Title Case
const formatTypeLabel = (raw) =>
  raw.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

// Niveaux témoins (xpThreshold → level)
const LEVEL_THRESHOLDS = [
  { thresh: 3000, level: 15 },
  { thresh: 2000, level: 14 },
  { thresh: 1600, level: 13 },
  { thresh: 1250, level: 12 },
  { thresh: 1000, level: 11 },
  { thresh: 750, level: 10 },
  { thresh: 600, level: 9 },
  { thresh: 450, level: 8 },
  { thresh: 350, level: 7 },
  { thresh: 270, level: 6 },
  { thresh: 200, level: 5 },
  { thresh: 140, level: 4 },
  { thresh: 90, level: 3 },
  { thresh: 50, level: 2 },
  { thresh: 20, level: 1 },
  { thresh: 0, level: 0 },
];

// Métiers exceptionnels (pas de max=10)
const EXCEPTIONS = new Set(["bestiaire", "banquier", "politique", "builder"]);

// Trouve l’xp nécessaire pour atteindre `targetLevel`
function xpForLevel(targetLevel) {
  const entry = LEVEL_THRESHOLDS.find((e) => e.level === targetLevel);
  return entry ? entry.thresh : null;
}

// --- COMPOSANTS UI ---

export default function Character() {
  const { onboarding } = useUser();
  const reduced = useReducedMotion();
  const [expandedBio, setExpandedBio] = useState(false);
  const [requestVersion, setRequestVersion] = useState(0);
  const reveal = (delay = 0) => reduced ? { initial:false } : { initial:{opacity:0,y:18}, whileInView:{opacity:1,y:0}, viewport:{once:true,amount:.12}, transition:{duration:.65,delay,ease:[.22,1,.36,1]} };
  const jump = (event, target) => {const node=document.getElementById(target);if(node){event.preventDefault();node.scrollIntoView({behavior:reduced ? "auto":"smooth",block:"start"});}};
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [player, setPlayer] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [userId, setUserId] = useState(null);
  const [discordInfo, setDiscordInfo] = useState(null);
  const [onlineMembers, setOnlineMembers] = useState([]);
  const [licences, setLicences] = useState([]);
  const [selectedLicence, setSelectedLicence] = useState(null);
  const [toast, setToast] = useState({ status: null, message: "" });
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  // Map jobId → nom français & image
  const jobMetaMap = useMemo(() => {
    const all = [...categories.flatMap((cat) => cat.jobs), ...specials];
    return all.reduce((m, job) => {
      m[job.id] = { name: job.name, image: job.image };
      return m;
    }, {});
  }, []);

  // Helper pour extraire le tableau de licences
  const extractLicences = (data) => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.licences)) return data.licences;
    return [];
  };

  // Scope asynchronous responses and cache entries to the current Google account.
  useEffect(() => {
    let generation = 0;
    const unsub = listenToAuthChanges(async user => {
      const current = ++generation;
      if (!user) { navigate("/auth"); return; }
      setAuthUser(user); setUserId(user.uid); setLoading(true); setError(null);
      setLicences([]); setOnlineMembers([]); setDiscordInfo(null);
      try {
        let cached = null;
        try {
          const candidate = JSON.parse(sessionStorage.getItem("mcFullProfile") || "null");
          if (candidate?.id === user.uid && requestVersion === 0) cached = candidate;
        } catch { sessionStorage.removeItem("mcFullProfile"); }
        const [data, discord] = await Promise.all([
          cached ? Promise.resolve(cached) : getPlayerFullProfile(user.uid),
          getPlayerDiscord(user.uid).catch(() => null),
        ]);
        if (current !== generation) return;
        if (!data || data.id !== user.uid) throw new Error("Profil indisponible");
        setPlayer(data); setDiscordInfo(discord);
        sessionStorage.setItem("mcFullProfile", JSON.stringify(data));
        if (discord?.discord_id) getOnlineDiscordMembers().then(members => { if (current === generation) setOnlineMembers(members); }).catch(() => {});
        if (data.id_minecraft) {
          try {
            const lics = await managePlayerLicences(data.id_minecraft, { action: "list" });
            if (current === generation) setLicences(extractLicences(lics));
          } catch { if (current === generation) setLicences([]); }
        }
      } catch {
        if (current === generation) setError("Votre fiche n’a pas pu être chargée. Vous pouvez réessayer.");
      } finally { if (current === generation) setLoading(false); }
    });
    return () => { generation++; unsub(); };
  }, [navigate, requestVersion]);

  const handleReloadStats = async () => {
    if (!userId) return;
    setRefreshing(true);
    try {
      await initializeStatsBonus(userId);
      const full = await getPlayerFullProfile(userId);
      sessionStorage.setItem("mcFullProfile", JSON.stringify(full));
      setPlayer(full);
      if (full.id_minecraft) {
        const lics = await managePlayerLicences(full.id_minecraft, { action: "list" });
        setLicences(extractLicences(lics));
      }
      setToast({ status: "success", message: "Données mises à jour !" });
    } catch {
      setError("Erreur lors du rafraîchissement.");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLinkDiscord = async () => {
    const url = await getDiscordLink(userId);
    window.location.href = url;
  };

  const handleUnlinkDiscord = async () => {
    try {
      await unlinkDiscord(userId);
      setDiscordInfo(null);
      setToast({ status: "success", message: "Discord délié !" });
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      setToast({ status: "error", message: "Échec du déliement." });
    }
  };

  if (loading) return <main className="realm-page character-page"><div className="character-loading" role="status"><span className="character-loading-mark" aria-hidden="true"><FaCrown/></span><p>Ouverture de votre fiche…</p></div></main>;
  if (error) return <main className="realm-page character-page"><div className="character-error" role="alert"><p>{error}</p><button className="character-button" onClick={()=>setRequestVersion(n=>n+1)}>Réessayer</button></div></main>;

  const {
    pseudo_minecraft,
    rank,
    description,
    name,
    surname,
    money,
    divin,
    traits: rawTraits = [],
    actions: rawActions = [],
    real_charact = {},
    experiences = {},
  } = player;

  const traits = Array.isArray(rawTraits) ? rawTraits : [];
  const actions = Array.isArray(rawActions) ? rawActions : [];
  const getStatDetails = (key) => {
    const base = Number(player[key]) || 0;
    const bonuses = Array.isArray(real_charact[key])
      ? real_charact[key]
      : real_charact[key]
      ? [real_charact[key]]
      : [];
    const totalBonus = bonuses.reduce((sum, bonus) => sum + (Number(bonus?.count) || 0), 0);

    const getBonusLabel = (bonus) => {
      const type = String(bonus?.type || "Autre");
      if (type.startsWith("talent_tree_")) return formatTypeLabel(type.replace("talent_tree_", ""));
      if (type.startsWith("trait_")) {
        const id = Number(type.split("_")[1]);
        return traits.find((trait) => trait.id === id)?.Name || "Trait";
      }
      return type;
    };

    return {
      totalBonus,
      total: base + totalBonus,
      tooltip: `Base : ${base}` + bonuses.map((bonus) => `, +${Number(bonus?.count) || 0} (${getBonusLabel(bonus)})`).join("")
    };
  };

  const inventoryStat = getStatDetails("place");
  const unlockedJobsCount = Object.values(experiences?.jobs || {}).filter(job => job && job.xp !== -1).length;

  return <main className="realm-page character-page">
    <div className="character-shell" aria-hidden={selectedLicence ? true : undefined}>
      <div className="character-page-heading"><span className="character-kicker">Le registre / Votre personnage</span><span className="character-page-index" aria-hidden="true">I · Renblood</span></div>
      <header className="character-hero">
        <motion.figure className="character-portrait-stage" {...reveal(0)}>
          <div className="character-portrait-halo" aria-hidden="true"><i/><i/><i/></div>
          <LivingPortrait portrait={onboarding?.profile?.portrait} avatar={onboarding?.profile?.avatar || player.avatar}/>
          <figcaption><span className={`character-status-dot${onboarding?.profile?.minecraft?.verified ? " is-linked" : ""}`} aria-hidden="true"/>{onboarding?.profile?.minecraft?.verified ? "Présence en jeu associée" : "Une histoire dans le royaume"}</figcaption>
        </motion.figure>
        <motion.div className="character-identity" {...reveal(.08)}>
          <div className="character-identity-meta"><span className="character-rank"><FaCrown aria-hidden="true"/>{rank}</span>{pseudo_minecraft && <span>{pseudo_minecraft}</span>}</div>
          <h1>{name || "Votre personnage"}<em>{surname}</em></h1>
          {onboarding?.profile?.origin && <p className="character-origin"><FiMapPin aria-hidden="true"/>{onboarding.profile.origin}</p>}
          <div className="character-biography"><p className={expandedBio ? "" : "is-collapsed"}>{description || "Aucune présentation renseignée."}</p>{description?.length > 240 && <button type="button" aria-expanded={expandedBio} onClick={() => setExpandedBio(v=>!v)}>{expandedBio ? "Réduire la présentation" : "Lire la présentation"}</button>}</div>
          <div className="character-hero-actions"><button className="character-button character-button--primary" onClick={() => navigate(PROFILE_SETTINGS_PATH)}><FiEdit3 aria-hidden="true"/>Modifier ma fiche<FiArrowUpRight aria-hidden="true"/></button><LoadingButton className="character-button character-button--quiet" loading={refreshing} loadingLabel="Actualisation…" onClick={handleReloadStats}><FaSync aria-hidden="true"/>Actualiser</LoadingButton></div>
        </motion.div>
        <motion.dl className="character-resources" {...reveal(.16)}>
          <div><dt>Bourse</dt><dd><MoneyDisplay value={money}/></dd></div>
          <div><dt>Affinité divine</dt><dd><FaMagic aria-hidden="true"/>{divin && divin!=="Aucun" ? divin : "Aucune divinité"}</dd></div>
          <div><dt>Inventaire</dt><dd><FaBoxOpen aria-hidden="true"/>{inventoryStat.total}<span>places{inventoryStat.totalBonus > 0 ? ` · +${inventoryStat.totalBonus}` : ""}</span></dd></div>
        </motion.dl>
      </header>

      <motion.nav className="character-index" aria-label="Sections de ma fiche" {...reveal(.2)}>
        {[
          ["character-jobs",unlockedJobsCount,"Métiers actifs"],
          ["character-identity",traits.length,"Traits"],
          ["character-identity",actions.length,"Actions"],
          ["character-licences",licences.length,"Licences"],
        ].map(([target,value,label])=><a key={label} href={`#${target}`} onClick={event=>jump(event,target)}><strong>{String(value).padStart(2,"0")}</strong><span>{label}</span><FiArrowDownRight aria-hidden="true"/></a>)}
      </motion.nav>

      <div className="character-main-grid">
        <motion.section className="character-abilities" id="character-abilities" aria-labelledby="character-abilities-title" {...reveal()}>
          <div className="character-section-heading"><div><p className="character-kicker">01 / Aptitudes</p><h2 id="character-abilities-title">Vos aptitudes</h2></div><p>Vos valeurs en jeu. <br/>Cliquez sur une valeur pour son détail.</p></div>
          <div className="character-stat-groups">{Object.entries(STAT_GROUPS).map(([key,group])=><section className="character-stat-group" key={key} data-group={key} aria-label={group.label}><h3><span aria-hidden="true">{group.stats[0].icon}</span>{group.label}</h3><div>{group.stats.map(({key,icon,label})=>{const stat=getStatDetails(key);return <StatCard key={key} icon={icon} label={label} value={stat.total} bonus={stat.totalBonus} tooltip={stat.tooltip}/>;})}</div></section>)}</div>
        </motion.section>

        <aside className="character-aside">
          <motion.section className="character-personality" id="character-identity" aria-labelledby="character-identity-title" {...reveal(.05)}>
            <p className="character-kicker">Vos singularités</p><h2 id="character-identity-title">Traits & actions</h2>
            <div className="character-tags-group"><h3>Traits</h3><div className="character-tags">{traits.length ? traits.map(t=><span key={t.id} className="character-tag"><FaHeartbeat aria-hidden="true"/>{t.Name}</span>) : <p className="character-muted">Aucun trait pour le moment.</p>}</div></div>
            <div className="character-tags-group"><h3>Actions</h3><div className="character-tags">{actions.length ? actions.map(a=><span key={a.id} className="character-tag character-tag--action"><FaBolt aria-hidden="true"/>{a.Name}</span>) : <p className="character-muted">Aucune action débloquée.</p>}</div></div>
          </motion.section>
          <motion.section className="character-social" id="discord" aria-label="Compte Discord" {...reveal(.08)}><span className="character-social-mark" aria-hidden="true"><FaDiscord/></span><div><h3>{discordInfo?.discord_id ? "Discord associé" : "Votre compte Discord"}</h3><p>{discordInfo?.discord_id ? "Votre compte est relié au personnage." : "Associez Discord à votre fiche."}</p></div><button type="button" className="character-social-action" onClick={discordInfo?.discord_id ? handleUnlinkDiscord : handleLinkDiscord}>{discordInfo?.discord_id ? "Délier" : "Associer"}<FiArrowUpRight aria-hidden="true"/></button></motion.section>
        </aside>
      </div>

      <motion.section className="character-career" id="character-jobs" aria-labelledby="character-jobs-title" {...reveal()}>
        <div className="character-section-heading"><div><p className="character-kicker">02 / Savoir-faire</p><h2 id="character-jobs-title">Métiers & expérience</h2></div><p>{unlockedJobsCount} métier{unlockedJobsCount>1 ? "s" : ""} actif{unlockedJobsCount>1 ? "s" : ""}</p></div>
        {unlockedJobsCount ? <div className="character-jobs">{Object.entries(experiences.jobs || {}).filter(([,job])=>job && job.xp!==-1).map(([jobKey,job])=>{const meta=jobMetaMap[jobKey] || {name:jobKey,image:null};return <CharacterJobRow key={jobKey} label={meta.name} image={meta.image} xp={job.xp} level={job.level} maxLevel={EXCEPTIONS.has(jobKey)?20:10} nextXp={xpForLevel(job.level+1) || job.xp} previousXp={xpForLevel(job.level) || 0} reduced={reduced}/>;})}</div> : <div className="character-empty"><FaStar aria-hidden="true"/><p>Aucun métier débloqué.<span>Les métiers débloqués et leur progression apparaîtront dans cette section.</span></p></div>}
      </motion.section>

      <motion.section className="character-licences" id="character-licences" aria-labelledby="character-licences-title" {...reveal()}>
        <div className="character-section-heading"><div><p className="character-kicker">03 / Titres & documents</p><h2 id="character-licences-title">Vos licences</h2></div><p>{licences.length ? "Ouvrez un document pour ses détails." : "Les documents associés à votre personnage."}</p></div>
        {licences.length ? <div className="character-documents">{licences.map(lic=><motion.button type="button" key={lic.id} className="character-document" whileHover={reduced ? {} : { y:-3 }} onClick={()=>setSelectedLicence(lic)} aria-label={`Consulter la licence ${lic.name}`}><span className="character-document-mark" aria-hidden="true"><FiFileText/></span><span><strong>{lic.name}</strong><small>{lic.owner_name || "Propriétaire non renseigné"}</small></span><FiArrowUpRight aria-hidden="true"/></motion.button>)}</div> : <div className="character-empty"><FiFileText aria-hidden="true"/><p>Aucune licence active.<span>Vos droits et documents seront regroupés ici.</span></p></div>}
      </motion.section>
      <footer className="character-footer"><span>Renblood <i>·</i> Registre personnel</span><button type="button" onClick={()=>navigate(PROFILE_SETTINGS_PATH)}>Modifier ma fiche<FiArrowUpRight aria-hidden="true"/></button></footer>
    </div>
    <AnimatePresence>{selectedLicence && <CharacterLicenceDialog key={selectedLicence.id} licence={selectedLicence} onClose={()=>setSelectedLicence(null)}/>}</AnimatePresence>
    <Toast status={toast.status} message={toast.message} onClose={()=>setToast({status:null,message:""})}/>
  </main>;

}
