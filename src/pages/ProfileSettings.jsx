import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowLeft, FiArrowUpRight, FiCheck, FiSave } from "react-icons/fi";
import { useUser } from "../context/UserContext";
import { IdentityFields } from "../components/character/ProfileFields";
import AvatarCustomizer from "../components/character/AvatarCustomizer";
import MinecraftLink from "../components/character/MinecraftLink";
import useProfileEditor from "../components/character/useProfileEditor";
import { ProfileGate } from "./Onboarding";
import { profileRequest } from "../services/onboardingApi";
import { changedFields } from "../services/profileDraft";
import "../components/character/onboarding.css";
import "../components/character/profile-settings.css";

function Settings() {
  const { onboarding, reloadUser, acceptProfile } = useUser();
  const { profile, settings } = onboarding;
  const editor = useProfileEditor();
  const reduced = useReducedMotion();
  const [cancelling, setCancelling] = useState(false);
  const dirty = Object.keys(changedFields(profile, editor.fields)).length > 0;
  const reveal = { initial:reduced ? false : {opacity:0,y:14}, whileInView:{opacity:1,y:0}, viewport:{once:true,amount:.08}, transition:{duration:.5,ease:[.22,1,.36,1]} };
  const cancelRequest = async type => {
    setCancelling(true);
    try { acceptProfile(await profileRequest("post", "requests/cancel/", { revision: profile.revision, type })); }
    catch (failure) { editor.report(failure); }
    finally { setCancelling(false); }
  };
  return <main className="realm-page registration-profile-page profile-editor-page">
    <div className="profile-editor-shell">
      <header className="registration-profile-toolbar profile-editor-topline">
        <p className="profile-editor-kicker">Le registre / Votre personnage</p>
        {onboarding.player_ready && <Link className="profile-editor-back" to="/character"><FiArrowLeft aria-hidden="true"/>Revenir à ma fiche</Link>}
      </header>
      <motion.div className="profile-editor-intro" {...reveal}>
        <div><h1>Modifier ma fiche</h1><p>Votre identité, votre portrait et vos comptes associés.</p></div>
        <span className="profile-editor-status"><i aria-hidden="true"/>{profile.status === "DRAFT" ? "Brouillon" : profile.status === "PENDING" ? "En attente du staff" : "Personnage enregistré"}</span>
      </motion.div>
      <nav className="profile-editor-nav" aria-label="Sections de ma fiche">
        <a href="#profile-identity"><span>01</span>Identité</a><a href="#profile-appearance"><span>02</span>Portrait</a><a href="#profile-accounts"><span>03</span>Comptes</a>
      </nav>
      <div className="registration-workspace profile-editor-workspace">
        {profile.status === "DRAFT" && <p className="registration-notice">Votre dossier est encore en brouillon. <Link to="/welcome">Terminer mon inscription</Link></p>}
        {profile.status === "PENDING" && <p className="registration-notice" role="status">Votre inscription attend la validation du staff. Vous pouvez encore compléter votre présentation.</p>}
        {profile.status === "ACTIVE" && !profile.minecraft.verified && <p className="registration-notice">Associez Minecraft ci-dessous pour activer votre personnage en jeu.</p>}
        {onboarding.missing_fields?.length > 0 && profile.status !== "DRAFT" && <p className="registration-notice">Certains champs demandés par le registre sont encore vides. Votre personnage et votre progression restent disponibles.</p>}
        {profile.pending_changes && <div className="registration-notice" role="status"><p>Changement de nom demandé : <strong>{profile.pending_changes.name || profile.name} {profile.pending_changes.surname || profile.surname}</strong>. Votre nom actuel reste affiché jusqu'à validation.</p><button className="registration-text-button" disabled={cancelling || editor.busy} onClick={() => cancelRequest("NAME")}>Annuler ma demande de nom</button></div>}
        {profile.pending_minecraft && <button className="registration-text-button" disabled={cancelling || editor.busy} onClick={() => cancelRequest("MINECRAFT")}>Annuler ma demande de remplacement Minecraft</button>}
        {onboarding.player_ready && !profile.legacy && !onboarding.bank_ready && <p className="registration-notice" role="status">La préparation de votre banque reste à terminer. <button className="registration-text-button" onClick={async () => { try { await reloadUser(); } catch (failure) { editor.report(failure); } }}>Réessayer la préparation</button></p>}
        <form onSubmit={async event => { event.preventDefault(); try { await editor.save(); } catch {} }} noValidate aria-label="Modifier mon personnage">
          {editor.error && <div className="registration-error" role="alert"><p>{editor.error}</p><button type="button" className="registration-text-button" disabled={editor.busy} onClick={editor.reload}>Recharger la version enregistrée</button></div>}
          <fieldset disabled={editor.busy} className="registration-form-body">
            <motion.section id="profile-identity" className="profile-editor-identity" aria-labelledby="profile-identity-title" {...reveal}>
              <div className="profile-editor-section-intro"><p className="profile-editor-kicker">01 / Identité</p><h2 id="profile-identity-title">Identité &<br/><em>présentation</em></h2><p>{settings.name_policy === "FREE" || profile.status !== "ACTIVE" ? "Modifiez vos informations et votre présentation." : "La présentation, l’origine et le portrait sont libres. Les changements de nom sont soumis au staff."}</p></div>
              <IdentityFields fields={editor.fields} setFields={editor.setFields} errors={editor.errors} settings={settings} showAvatar={false}/>
            </motion.section>
            <motion.div id="profile-appearance" {...reveal}>
              <AvatarCustomizer key={profile.revision} value={editor.fields.avatar} portrait={editor.fields.portrait} name={[editor.fields.name,editor.fields.surname].filter(Boolean).join(" ")} error={editor.errors.avatar} eyebrow="02 / Apparence" onChange={avatar => editor.setFields(old => ({...old,avatar}))}/>
            </motion.div>
          </fieldset>
          <div className="profile-editor-savebar">
            <p role="status" aria-live="polite">{editor.busy ? "Enregistrement en cours…" : dirty ? <><span className="profile-editor-dirty" aria-hidden="true"/>Modifications à enregistrer</> : <><FiCheck aria-hidden="true"/>{editor.message || "Fiche à jour"}</>}</p>
            <button type="submit" className="profile-editor-save" disabled={editor.busy || !dirty}><FiSave aria-hidden="true"/>{editor.busy ? "Enregistrement…" : "Enregistrer"}</button>
          </div>
        </form>
        <motion.section id="profile-accounts" className="profile-editor-accounts" aria-labelledby="profile-accounts-title" {...reveal}>
          <header><p className="profile-editor-kicker">03 / Connexions</p><h2 id="profile-accounts-title">Comptes associés</h2></header>
          {onboarding.rank === "Admin" && ["optional", "required"].includes(onboarding.admin_mfa) && (
            <Link to="/account/security" className="realm-action">Vérification en deux étapes</Link>
          )}
          <div className="profile-editor-account-grid"><MinecraftLink/>
            <section className="registration-account-section"><p className="realm-eyebrow">Votre communauté</p><h2>Discord & compte</h2><p>La connexion Google permet de retrouver votre dossier. Elle ne change pas votre identité RP.</p>
              {onboarding.player_ready ? <Link to="/character#discord" className="realm-action">Gérer mon association Discord<FiArrowUpRight aria-hidden="true"/></Link> : <p className="registration-muted">L’association Discord sera disponible après activation du personnage.</p>}
            </section>
          </div>
        </motion.section>
        <details className="registration-history"><summary>Historique de mon dossier <span>{profile.history.length} événement{profile.history.length > 1 ? "s" : ""}</span></summary>{profile.history.length ? <ul>{profile.history.slice(-8).reverse().map((item, index) => <li key={`${item.at}-${index}`}><time>{new Date(item.at).toLocaleString("fr-FR")}</time><div>{eventLabel(item.action)}{item.details?.reason && <p>{item.details.reason}</p>}</div></li>)}</ul> : <p>Aucun événement enregistré.</p>}</details>
      </div>
      <footer className="profile-editor-footer"><span>Renblood · Registre personnel</span>{onboarding.player_ready && <Link to="/character">Revenir à ma fiche<FiArrowUpRight aria-hidden="true"/></Link>}</footer>
    </div>
  </main>;
}
export function eventLabel(action) {
  return ({ PROFILE_EDITED: "Dossier modifié", REGISTRATION_SUBMITTED: "Inscription envoyée", MINECRAFT_VERIFIED: "Minecraft associé",
    MINECRAFT_CHANGE_REQUESTED: "Remplacement de compte demandé", APPROVE_REGISTRATION: "Inscription validée", REJECT_REGISTRATION: "Inscription à compléter",
    APPROVE_NAME: "Nouveau nom validé", REJECT_NAME: "Changement de nom refusé", APPROVE_MINECRAFT: "Compte Minecraft remplacé", REJECT_MINECRAFT: "Remplacement refusé",
    NAME_CHANGE_CANCELLED: "Demande de nom annulée", MINECRAFT_CHANGE_CANCELLED: "Remplacement Minecraft annulé" })[action] || "Dossier mis à jour";
}
export default function ProfileSettings() { return <ProfileGate><Settings /></ProfileGate>; }
