import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { getMultiFactorResolver, multiFactor, reauthenticateWithPopup, signOut, TotpMultiFactorGenerator } from "firebase/auth";
import { QRCodeSVG } from "qrcode.react";
import { FiCheckCircle, FiShield } from "react-icons/fi";
import { auth, googleProvider } from "../data/firebaseConfig";
import { useUser } from "../context/UserContext";
import { codeDigits, codeFailure, expiredChallenge, staffDestination } from "../services/adminMfa";
import RealmHeader from "../components/RealmHeader";
import "../components/character/onboarding.css";

const expired = "Cette configuration a expiré. Recommencez pour obtenir une nouvelle clé.";

function SecuritySettings({ destination }) {
  const { firebaseUser, onboarding, mfa } = useUser();
  const [secret, setSecret] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const [enrolled, setEnrolled] = useState(() => multiFactor(firebaseUser).enrolledFactors.some(
    factor => factor.factorId === TotpMultiFactorGenerator.FACTOR_ID,
  ));
  const available = onboarding.account_mfa === "required" || (onboarding.rank === "Admin" && ["optional", "required"].includes(onboarding.admin_mfa));
  const linked = enrolled || mfa.verified;

  useEffect(() => {
    if (!secret) return;
    const remaining = Date.parse(secret.enrollmentCompletionDeadline) - Date.now();
    const timer = setTimeout(() => {
      setSecret(null);
      setCode("");
      setError(expired);
    }, Number.isFinite(remaining) ? Math.max(0, remaining) : 300000);
    return () => clearTimeout(timer);
  }, [secret]);

  async function run(action) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try { await action(); }
    finally { lock.current = false; setBusy(false); }
  }

  async function begin() {
    try {
      await reauthenticateWithPopup(firebaseUser, googleProvider);
      if (auth.currentUser?.uid !== firebaseUser.uid) return;
      const session = await multiFactor(firebaseUser).getSession();
      setSecret(await TotpMultiFactorGenerator.generateSecret(session));
    } catch (failure) {
      if (failure.code === "auth/multi-factor-auth-required" &&
          getMultiFactorResolver(auth, failure).hints.some(info => info.factorId === TotpMultiFactorGenerator.FACTOR_ID)) {
        setEnrolled(true);
        return;
      }
      const messages = {
        "auth/popup-closed-by-user": "La confirmation Google a été fermée. Vous pouvez réessayer.",
        "auth/popup-blocked": "Autorisez la fenêtre Google dans votre navigateur, puis réessayez.",
        "auth/user-mismatch": "Sélectionnez le même compte Google que pour votre connexion.",
        "auth/unverified-email": "Confirmez votre adresse Google avant d’ajouter une application.",
        "auth/operation-not-allowed": "La vérification par application doit d’abord être activée dans Firebase.",
        "auth/multi-factor-auth-required": "Ce compte utilise déjà un second facteur. Contactez l’équipe si vous ne pouvez plus vous connecter.",
      };
      setError(messages[failure.code] || "Impossible de préparer la vérification en deux étapes. Réessayez dans un instant.");
    }
  }

  async function enroll() {
    if (!secret || code.length !== 6) return;
    try {
      const assertion = TotpMultiFactorGenerator.assertionForEnrollment(secret, code);
      await multiFactor(firebaseUser).enroll(assertion, "Renblood");
      setSecret(null);
      setError("");
      setEnrolled(true);
      if (mfa.locked) await signOut(auth);
    } catch (failure) {
      if (expiredChallenge(failure.code) || failure.code === "auth/requires-recent-login") {
        setSecret(null);
        setError(expired);
      } else if (failure.code === "auth/second-factor-already-in-use") {
        setSecret(null);
        setEnrolled(true);
      } else setError(codeFailure(failure.code));
    } finally { setCode(""); }
  }

  async function reconnect() {
    try { await signOut(auth); }
    catch { setError("Impossible de déconnecter ce navigateur. Réessayez dans un instant."); }
  }

  return <main className="realm-page">
    <RealmHeader eyebrow="Compte / Sécurité" title="Sécurité du compte" />
    <section className="realm-content registration-mfa-panel" aria-labelledby="account-mfa-title">
      <p className="mfa-caption">{linked ? <FiCheckCircle/> : <FiShield/>}
        {!available ? "Mon compte" : mfa.verified ? "Session vérifiée" : linked ? "Application associée" : mfa.locked ? "Vérification obligatoire" : "Protection facultative"}</p>
      <h2 id="account-mfa-title">Vérification en deux étapes</h2>
      {error && <p className="registration-error" role="alert">{error}</p>}
      {!available ? <p>La configuration de la vérification en deux étapes est indisponible pour ce compte.</p>
        : mfa.verified ? <>
          <p>Le code de votre application a été vérifié pour cette session.</p>
          <Link className="realm-action" to={destination}>Continuer vers mon espace</Link>
        </> : enrolled ? <>
          <p role="status">Votre application est associée. Reconnectez-vous avec Google puis saisissez le code à six chiffres pour vérifier cette session.</p>
          <button type="button" className="realm-action" disabled={busy} onClick={() => run(reconnect)}>Se reconnecter avec Google</button>
        </> : secret ? <form className="registration-mfa" onSubmit={event => { event.preventDefault(); run(enroll); }}>
          <p><strong>1.</strong> Scannez ce QR code dans Google Authenticator, Aegis ou une application compatible.</p>
          <QRCodeSVG value={secret.generateQrCodeUrl(firebaseUser.email, "Renblood")} size={196} marginSize={4}
            title="QR code privé à scanner avec votre application" />
          <details>
            <summary>Saisir la clé manuellement</summary>
            <p>Ajoutez un compte Renblood avec une clé basée sur le temps.</p>
            <label>Clé de configuration<input readOnly value={secret.secretKey} onFocus={event => event.target.select()} autoComplete="off" spellCheck={false} /></label>
          </details>
          <p className="registration-muted">Gardez la clé et le QR code privés, y compris vis-à-vis du staff.</p>
          <label><span><strong>2.</strong> Code à six chiffres de l’application</span>
            <input className="mfa-code" inputMode="numeric" autoComplete="one-time-code" value={code}
              onChange={event => setCode(codeDigits(event.target.value))} disabled={busy} /></label>
          <button type="submit" className="realm-action" disabled={busy || code.length !== 6}>Associer l’application</button>
          <button type="button" className="registration-text-button" disabled={busy}
            onClick={() => { setSecret(null); setCode(""); setError(""); }}>Annuler</button>
        </form> : <>
          <p>{mfa.locked ? "Avant de continuer, associez une application d’authentification à votre compte Renblood. Cette étape est obligatoire pour les comptes existants et les nouveaux comptes." : "Protégez votre compte Renblood avec une application d’authentification."}</p>
          <p className="registration-muted">Confirmez votre compte Google, puis scannez le QR code. Une fois l’application associée, son code sera demandé à chaque nouvelle connexion à Renblood.</p>
          <button type="button" className="realm-action" disabled={busy} onClick={() => run(begin)}>{busy ? "Confirmation Google…" : "Configurer mon application"}</button>
        </>}
      <Link to="/account/profile" className="registration-text-button">Retour au profil</Link>
    </section>
  </main>;
}

export default function AccountSecurity() {
  const { firebaseUser, onboarding, authStatus, mfa } = useUser();
  const location = useLocation();
  const destination = staffDestination(location.state?.returnTo) || (onboarding?.rank === "Admin" ? "/admin-dashboard" : onboarding?.needs_onboarding ? "/welcome" : "/character");
  if (authStatus === "loading" || mfa.pending) return <p className="realm-content registration-loading" role="status">Vérification de la session…</p>;
  if (!firebaseUser || !onboarding || authStatus === "error") return <Navigate to="/auth" replace state={{returnTo: destination}} />;
  return <SecuritySettings key={firebaseUser.uid} destination={destination} />;
}
