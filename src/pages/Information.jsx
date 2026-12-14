import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiArrowDownRight, FiSearch } from "react-icons/fi";
import { FaBalanceScale, FaBook, FaBookOpen, FaChessRook, FaFileContract, FaHammer, FaLandmark, FaMapMarkedAlt, FaMedal, FaNewspaper, FaShieldAlt, FaStore, FaTasks, FaUserTie, FaUsers } from "react-icons/fa";
import "../components/guide.css";
const GlobalSearch = lazy(() => import("../components/GlobalSearch"));
const guideGroups = [{
  title: "Je débute",
  desc: "Les premières étapes pour prendre tes repères.",
  links: [{
    to: "/histoires/lois",
    label: "Règles de base",
    desc: "Lois, sanctions et cadre RP."
  }, {
    to: "/quests",
    label: "Premières quêtes",
    desc: "Objectifs et progression."
  }, {
    to: "/histoires/metiers",
    label: "Choisir un métier",
    desc: "Activités, XP et spécialités."
  }, {
    href: "https://discord.gg/uwNy5tM8jU",
    label: "Discord",
    desc: "Rejoindre la communauté."
  }]
}, {
  title: "Mon personnage",
  desc: "Fiche, progression et capacités.",
  links: [{
    to: "/character",
    label: "Personnage",
    desc: "Stats, argent, traits et licences."
  }, {
    to: "/talents",
    label: "Talents",
    desc: "Arbres et spécialisations."
  }, {
    to: "/histoires/metiers",
    label: "Métiers",
    desc: "Métiers disponibles et progression."
  }, {
    to: "/histoires/titres",
    label: "Titres",
    desc: "Rangs et distinctions."
  }]
}, {
  title: "Le monde",
  desc: "Territoires, lignées et pouvoirs.",
  links: [{
    to: "/histoires/chronologie",
    label: "Chronologie",
    desc: "Les âges, événements et parcours du royaume."
  }, {
    to: "/histoires/reperes",
    label: "Mes repères",
    desc: "Mes fiches, passages et notes personnelles."
  }, {
    to: "/map",
    label: "Carte",
    desc: "Villes, comtés et territoires."
  }, {
    to: "/histoires/personnages",
    label: "Registre des personnages",
    desc: "Personnes, fonctions et liens familiaux."
  }, {
    to: "/histoires/familles",
    label: "Familles",
    desc: "Lignées, alliances et arbres."
  }, {
    to: "/histoires/politique",
    label: "Politique",
    desc: "Pouvoirs et gouvernance."
  }, {
    to: "/histoires/armee",
    label: "Armée",
    desc: "Forces militaires et défense."
  }]
}, {
  title: "Règles importantes",
  desc: "Les repères utiles avant d’agir.",
  links: [{
    to: "/histoires/lois",
    label: "Lois",
    desc: "Infractions, justice et sanctions."
  }, {
    to: "/market-prices",
    label: "Prix des marchés",
    desc: "Prix pratiqués dans les villes."
  }, {
    to: "/histoires/metiers",
    label: "Économie et métiers",
    desc: "Gagner de l’argent et produire."
  }, {
    to: "/histoires/titres",
    label: "Rangs et droits",
    desc: "Statuts et permissions RP."
  }]
}, {
  title: "À qui parler ?",
  desc: "Les figures, guildes et autorités du royaume.",
  links: [{
    to: "/histoires/npcs",
    label: "PNJ",
    desc: "Personnages et lieux associés."
  }, {
    to: "/histoires/guildes",
    label: "Guildes",
    desc: "Organisations et objectifs."
  }, {
    to: "/players",
    label: "Joueurs",
    desc: "Citoyens et personnages."
  }, {
    to: "/histoires/politique",
    label: "Autorités",
    desc: "Responsables et rôles politiques."
  }]
}, {
  title: "Actualités",
  desc: "Les événements et changements du royaume.",
  links: [{
    to: "/histoires/journal",
    label: "Journal",
    desc: "Nouvelles, événements et mises à jour."
  }, {
    to: "/histoires/livres",
    label: "Livres",
    desc: "Chroniques, récits et archives."
  }, {
    to: "/histoires/guildes",
    label: "Vie des guildes",
    desc: "Organisations et mouvements."
  }, {
    to: "/histoires/familles",
    label: "Familles et notables",
    desc: "Grandes maisons et familles secondaires."
  }]
}];
const archiveLinks = [{
  to: "/histoires/personnages",
  icon: <FaUsers />,
  label: "Les Personnages",
  desc: "Fiches, conjoints, fonctions et généalogies."
}, {
  to: "/histoires/livres",
  icon: <FaBook />,
  label: "Les Livres",
  desc: "Chroniques et légendes anciennes."
}, {
  to: "/histoires/familles",
  icon: <FaLandmark />,
  label: "Les Familles",
  desc: "Lignées nobles et alliances."
}, {
  to: "/histoires/lois",
  icon: <FaBalanceScale />,
  label: "Les Lois",
  desc: "Code pénal et règles de vie."
}, {
  to: "/histoires/politique",
  icon: <FaChessRook />,
  label: "La Politique",
  desc: "Intrigues et gouvernance."
}, {
  to: "/histoires/armee",
  icon: <FaShieldAlt />,
  label: "L’Armée",
  desc: "Forces militaires et défense."
}, {
  to: "/histoires/titres",
  icon: <FaMedal />,
  label: "Les Titres",
  desc: "Rangs et distinctions."
}, {
  to: "/histoires/guildes",
  icon: <FaUsers />,
  label: "Les Guildes",
  desc: "Organisations et confréries."
}, {
  to: "/histoires/metiers",
  icon: <FaHammer />,
  label: "Les Métiers",
  desc: "Savoir-faire et artisanat."
}, {
  to: "/histoires/npcs",
  icon: <FaUserTie />,
  label: "Les PNJ",
  desc: "Habitants et figures locales."
}, {
  to: "/histoires/journal",
  icon: <FaNewspaper />,
  label: "Le Journal",
  desc: "Nouvelles et chroniques."
}, {
  to: "/market-prices",
  icon: <FaStore />,
  label: "Prix des marchés",
  desc: "Prix publics des villes."
}];
const quickTools = [{
  to: "/quests",
  icon: <FaTasks />,
  label: "Quêtes"
}, {
  to: "/map",
  icon: <FaMapMarkedAlt />,
  label: "Carte"
}, {
  to: "/character",
  icon: <FaFileContract />,
  label: "Mon personnage"
}, {
  to: "/histoires/journal",
  icon: <FaNewspaper />,
  label: "Journal"
}];
const groupIds = ["guide-debuter", "guide-personnage", "guide-monde", "guide-regles", "guide-interlocuteurs", "guide-actualites"];
const groupIcons = [FaBookOpen, FaFileContract, FaMapMarkedAlt, FaBalanceScale, FaUsers, FaNewspaper];

function GuideLink({ link }) {
  const content = <><span className="guide-link-text"><span className="guide-link-label">{link.label}</span><span className="guide-link-description">{link.desc}</span></span><FiArrowUpRight aria-hidden="true"/></>;
  return link.href ? <a href={link.href} target="_blank" rel="noopener noreferrer" className="guide-link">{content}<span className="sr-only"> (nouvel onglet)</span></a> : <Link to={link.to} className="guide-link">{content}</Link>;
}

export default function Information() {
  const [searchOpen, setSearchOpen] = useState(false);
  const reduced = useReducedMotion();
  const reveal = (delay = 0) => ({initial:reduced ? false : {opacity:0,y:16},whileInView:{opacity:1,y:0},viewport:{once:true,amount:.08},transition:{duration:.55,delay,ease:[.22,1,.36,1]}});
  return <main className="realm-page guide-page">
    <div className="guide-shell">
      <header className="guide-topline"><p className="guide-kicker">Le registre / Guide de Renblood</p><a href="#guide-archives" className="guide-index-link">Index des rubriques<FiArrowDownRight aria-hidden="true"/></a></header>
      <motion.div className="guide-intro" {...reveal()}>
        <div><h1>Guide</h1><p>Personnages, histoire et règles du royaume.<br/>Les repères utiles, au même endroit.</p></div>
        <button type="button" className="guide-search" onClick={() => setSearchOpen(true)} aria-label="Rechercher dans le guide"><FiSearch aria-hidden="true"/><span>Rechercher dans le guide</span><kbd aria-hidden="true">Ctrl K</kbd></button>
      </motion.div>
      <nav className="guide-quick-links" aria-label="Accès rapides">
        {quickTools.map((tool,index) => <Link key={tool.to} to={tool.to}><span className="guide-quick-number">0{index+1}</span><span className="guide-quick-icon" aria-hidden="true">{tool.icon}</span><span>{tool.label}</span><FiArrowUpRight aria-hidden="true"/></Link>)}
      </nav>

      <section className="guide-directory" aria-labelledby="guide-sections-title">
        <motion.header className="guide-section-heading" {...reveal()}><div><p className="guide-kicker">01 / S’orienter</p><h2 id="guide-sections-title">Les registres essentiels</h2></div><p>Choisissez un sujet pour trouver votre prochaine lecture.</p></motion.header>
        <div className="guide-groups">
          {guideGroups.map((group,index) => {
            const Icon = groupIcons[index];
            return <motion.section key={group.title} id={groupIds[index]} className="guide-group" aria-labelledby={`guide-group-title-${index}`} {...reveal(index % 3 * .04)}>
              <header><span className="guide-group-number" aria-hidden="true">0{index+1}</span><div><span className="guide-group-icon" aria-hidden="true"><Icon/></span><h3 id={`guide-group-title-${index}`}>{group.title}</h3><p>{group.desc}</p></div></header>
              <div className="guide-group-links">{group.links.map(link => <GuideLink key={link.label} link={link}/>)}</div>
            </motion.section>;
          })}
        </div>
      </section>

      <section id="guide-archives" className="guide-archives" aria-labelledby="guide-archives-title">
        <motion.header className="guide-section-heading" {...reveal()}><div><p className="guide-kicker">02 / Index complet · {archiveLinks.length} rubriques</p><h2 id="guide-archives-title">Toutes les archives</h2></div><p>Chroniques, institutions et ressources du royaume.</p></motion.header>
        <div className="guide-archive-links">{archiveLinks.map(({to,icon,label,desc},index) => <motion.div key={to} {...reveal(index % 3 * .025)}><Link to={to} className="guide-archive-link"><span className="guide-archive-icon" aria-hidden="true">{icon}</span><span className="guide-link-text"><span className="guide-link-label">{label}</span><span className="guide-link-description">{desc}</span></span><FiArrowUpRight aria-hidden="true"/></Link></motion.div>)}</div>
      </section>

      <footer className="guide-footer"><span><FaBookOpen aria-hidden="true"/>Renblood · Les archives du royaume</span><button type="button" onClick={() => setSearchOpen(true)}>Trouver une information<FiSearch aria-hidden="true"/></button></footer>
    </div>
    {searchOpen && <Suspense fallback={<p role="status" className="guide-search-loading">Ouverture de la recherche…</p>}><GlobalSearch open onClose={() => setSearchOpen(false)}/></Suspense>}
  </main>;
}
