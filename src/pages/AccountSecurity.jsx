import { useState } from "react";
import { Link } from "react-router-dom";
import { multiFactor, reauthenticateWithPopup, signOut, TotpMultiFactorGenerator } from "firebase/auth";
import { auth, googleProvider } from "../data/firebaseConfig";
import { useUser } from "../context/UserContext";
import RealmHeader from "../components/RealmHeader";
import { ProfileGate } from "./Onboarding";
import "../components/character/onboarding.css";

function SecuritySettings() {
  const { firebaseUser, onboarding } = useUser();
  const [secret, setSecret] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [enrolled, setEnrolled] = useState(() => multiFactor(firebaseUser).enrolledFactors.some(
    factor => factor.factorId === TotpMultiFactorGenerator.FACTOR_ID,
  ));
  const available = onboarding.rank === "Admin" && ["optional", "required"].includes(onboarding.admin_mfa);

  async function begin() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await reauthenticateWithPopup(firebaseUser, googleProvider);
      const session = await multiFactor(firebaseUser).getSession();
      setSecret(await TotpMultiFactorGenerator.generateSecret(session));
    } catch (failure) {
      const messages = {
        "auth/popup-closed-by-user": "La confirmation Google a été fermée. Vous pouvez réessayer.",
        "auth/unverified-email": "Confirmez votre adresse Google avant d’ajouter une application.",
        "auth/operation-not-allowed": "La vérification par application doit d’abord être activée dans Firebase.",
        "auth/multi-factor-auth-required": "Reconnectez-vous en utilisant votre deuxième facteur actuel.",
      };
      setError(messages[failure.code] || "Impossible de préparer la vérification en deux étapes. Réessayez dans un instant.");
    } finally { setBusy(false); }
  }

  async function enroll(event) {
    event.preventDefault();
    if (busy || !secret || !/^\d{6}$/.test(code)) return;
    setBusy(true);
    setError("");
    try {
      const assertion = TotpMultiFactorGenerator.assertionForEnrollment(secret, code);
      await multiFactor(firebaseUser).enroll(assertion, "RENBLOOD");
      setSecret(null);
      setEnrolled(true);
    } catch (failure) {
      if (["auth/multi-factor-session-expired", "auth/invalid-multi-factor-session", "auth/session-expired", "auth/code-expired"].includes(failure.code)) {
        setSecret(null);
        setError("Cette configuration a expiré. Recommencez pour obtenir une nouvelle clé.");
      } else {
        setError(failure.code === "auth/invalid-verification-code" ? "Code invalide. Saisissez le nouveau code de votre application."
          : "Impossible d’ajouter l’application. Réessayez dans un instant.");
      }
    } finally { setBusy(false); setCode(""); }
  }

  return <main className="realm-page">
    <RealmHeader eyebrow="Compte / Sécurité" title="Sécurité du compte" />
    <section className="realm-content registration-mfa-panel" aria-labelledby="account-mfa-title">
      <h2 id="account-mfa-title">Vérification en deux étapes</h2>
      {error && <p className="registration-error" role="alert">{error}</p>}
      {!available ? <p>La configuration de la vérification en deux étapes n’est pas disponible pour ce compte.</p>
        : enrolled ? <>
          <p>Votre application est associée. Pour ouvrir les outils admin avec une session vérifiée, reconnectez-vous avec Google et saisissez le code de l’application.</p>
          <button type="button" className="realm-action" onClick={async () => {
            try { await signOut(auth); }
            catch { setError("Impossible de déconnecter ce navigateur. Réessayez dans un instant."); }
          }}>Se déconnecter pour vérifier la connexion</button>
        </> : secret ? <form className="registration-mfa" onSubmit={enroll}>
          <p>Ajoutez un compte dans Google Authenticator, Aegis ou une autre application compatible. Choisissez une clé basée sur le temps et nommez-la RENBLOOD.</p>
          <label>Clé de configuration<input readOnly value={secret.secretKey} autoComplete="off" spellCheck={false} /></label>
          <label>Premier code de l’application<input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} disabled={busy} /></label>
          <button type="submit" className="realm-action" disabled={busy || code.length !== 6}>Associer l’application</button>
          <button type="button" className="registration-text-button" disabled={busy}
            onClick={() => { setSecret(null); setCode(""); setError(""); }}>Annuler</button>
        </form> : <>
          <p>Ajoutez une application d’authentification à votre connexion Google.</p>
          <button type="button" className="realm-action" disabled={busy} onClick={begin}>Configurer mon application</button>
        </>}
      <Link to="/account/profile" className="registration-text-button">Retour au profil</Link>
    </section>
  </main>;
}

export default function AccountSecurity() {
  return <ProfileGate><SecuritySettings /></ProfileGate>;
}
