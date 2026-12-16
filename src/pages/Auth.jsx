import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getMultiFactorResolver, signInWithPopup, signOut, TotpMultiFactorGenerator } from "firebase/auth";
import { FaGoogle, FaArrowRight } from "react-icons/fa";
import { auth, googleProvider } from "../data/firebaseConfig";
import { useUser } from "../context/UserContext";
import { codeDigits, codeFailure, expiredChallenge, staffDestination } from "../services/adminMfa";
import RealmHeader from "../components/RealmHeader";
import "../components/character/onboarding.css";

export default function Auth() {
  const { firebaseUser, onboarding, authStatus, authError, reloadUser, mfa } = useUser();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [resolver, setResolver] = useState(null);
  const [factorId, setFactorId] = useState("");
  const [code, setCode] = useState("");
  const factors = resolver?.hints.filter(hint => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID) || [];
  const lock = useRef(false);
  const navigate = useNavigate();
  const returnTo = staffDestination(useLocation().state?.returnTo);
  useEffect(() => {
    if (authStatus === "ready" && onboarding && !mfa.pending) {
      if (mfa.locked) { navigate("/account/security", {replace: true, state: {returnTo}}); return; }
      const staff = onboarding.rank === "Admin" || (onboarding.rank === "Moderateur" && returnTo?.split(/[?#]/)[0] === "/support/economie");
      const next = (staff && returnTo) || "/character";
      navigate(onboarding.needs_onboarding ? "/welcome" : onboarding.player_ready ? next : "/account/profile", { replace: true });
    }
  }, [authStatus, onboarding, navigate, returnTo, mfa.pending, mfa.locked]);
  const connect = async () => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try { await signInWithPopup(auth, googleProvider); }
    catch (failure) {
      if (failure.code === "auth/multi-factor-auth-required") {
        const challenge = getMultiFactorResolver(auth, failure);
        const first = challenge.hints.find(hint => hint.factorId === TotpMultiFactorGenerator.FACTOR_ID);
        if (first) {
          setResolver(challenge);
          setFactorId(first.uid);
        } else {
          setError("Aucune application d’authentification n’est disponible pour ce compte. Contactez l’équipe RENBLOOD.");
        }
        return;
      }
      const messages = {
        "auth/popup-closed-by-user": "La fenêtre a été fermée. Vous pouvez réessayer.",
        "auth/cancelled-popup-request": "Une connexion est déjà en cours.",
        "auth/popup-blocked": "Autorisez la fenêtre Google dans votre navigateur, puis réessayez.",
        "auth/network-request-failed": "La connexion a été interrompue. Vérifiez votre réseau.",
        "auth/operation-not-allowed": "La connexion Google n’est pas encore activée sur cet environnement. Contactez le staff.",
        "auth/admin-restricted-operation": "Cet environnement de test est réservé au compte Google préautorisé.",
        "auth/user-disabled": "Ce compte est désactivé sur cet environnement. Contactez le staff.",
        "auth/unauthorized-domain": "La connexion Google n'est pas disponible sur cette adresse. Contactez le staff.",
      };
      setError(messages[failure.code] || "Impossible de se connecter avec Google. Réessayez dans un instant.");
    } finally { setBusy(false); lock.current = false; }
  };

  async function verifyCode(event) {
    event.preventDefault();
    if (!resolver || !factorId || !/^\d{6}$/.test(code) || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await resolver.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(factorId, code));
      setResolver(null);
      setCode("");
    }
    catch (failure) {
      if (expiredChallenge(failure.code)) {
        setResolver(null);
        setError("Cette vérification a expiré. Reprenez la connexion avec Google.");
      } else {
        setError(codeFailure(failure.code));
      }
      setCode("");
    } finally { setBusy(false); lock.current = false; }
  }
  return <main className="realm-page"><RealmHeader eyebrow="Le registre / Connexion" title="Votre histoire commence ici"
    description="Connectez-vous pour retrouver votre personnage ou préparer votre arrivée dans le royaume." />
    <div className="realm-content registration-entry"><div><p className="realm-eyebrow">01 / Votre compte</p><h2>Un compte Google.<br />Une identité dans le royaume.</h2>
      <p>Votre nom de personnage est votre choix. Votre nom et votre photo Google ne sont pas publiés automatiquement.</p>
      <Link to="/histoire" className="realm-action">Découvrir le royaume <FaArrowRight /></Link></div>
      <section className="registration-signin" aria-label="Connexion à Renblood">
        {(error || authError) && <p className="registration-error" role="alert">{error || authError}</p>}
        {resolver ? <form className="registration-mfa" onSubmit={verifyCode}>
          <h2>Vérification en deux étapes</h2>
          {factors.length > 1 && <label>Application
            <select value={factorId} onChange={(event) => { setFactorId(event.target.value); setCode(""); }} disabled={busy}>
              {factors.map((factor, index) => <option key={factor.uid} value={factor.uid}>{factor.displayName || `Application ${index + 1}`}</option>)}
            </select>
          </label>}
          <label>Code à six chiffres de votre application
            <input className="mfa-code" autoFocus autoComplete="one-time-code" inputMode="numeric" value={code}
              onChange={(event) => setCode(codeDigits(event.target.value))} disabled={busy} />
          </label>
          <p className="registration-muted">Téléphone perdu ? Contactez le staff pour récupérer votre accès. Ne communiquez jamais un code.</p>
          <button type="submit" className="realm-action" disabled={busy || code.length !== 6}>Vérifier le code</button>
          <button type="button" className="registration-text-button" disabled={busy}
            onClick={() => { setResolver(null); setCode(""); setError(""); }}>Recommencer</button>
        </form> : authStatus === "loading" ? <p role="status">Ouverture de votre dossier…</p> : firebaseUser ? <>
          <p>Votre compte Google est connecté. Nous n'avons pas encore pu ouvrir votre dossier Renblood.</p>
          <button className="realm-action" disabled={busy} onClick={async () => { setBusy(true); try { await reloadUser(); } catch {} finally { setBusy(false); } }}>Réessayer</button>
          <button className="registration-text-button" onClick={() => signOut(auth)}>Utiliser un autre compte</button>
        </> : <><button className="realm-action registration-google" disabled={busy} onClick={connect}><FaGoogle /> {busy ? "Connexion en cours…" : "Continuer avec Google"}</button>
          <p className="registration-muted">Un personnage existant sera retrouvé automatiquement. Sinon, vous pourrez créer votre fiche en trois étapes.</p></>}
        <p className="registration-muted"><Link to="/tos">Conditions d'utilisation</Link> · <Link to="/legal">Mentions légales</Link></p>
      </section></div></main>;
}
