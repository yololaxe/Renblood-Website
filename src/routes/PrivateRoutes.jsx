import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useUser } from "../context/UserContext";

const roleHierarchy = {
  "Esclave": 0,
  "Etranger": 1,
  "Villageois": 2,
  "Citoyen": 3,
  "Citoyen Libre": 4,
  "Patricien": 5,
  "Noble": 6,
  "Seigneur": 7,
  "Vicompte": 8,
  "Compte": 9,
  "Marquis": 10,
  "Moderateur": 11,
  "Admin": 12,
};

const PrivateRoutes = ({ children, requiredRole = "Utilisateur" }) => {
  const { userId, userRank, firebaseUser, onboarding, authStatus, mfa } = useUser();
  const location = useLocation();
  const staffPage = ["Admin", "Moderateur"].includes(requiredRole);
  const destination = staffPage ? { returnTo: location.pathname + location.search + location.hash } : null;
  if (authStatus === "loading") return <p role="status" className="realm-content registration-loading">Ouverture de votre dossier…</p>;
  if (!firebaseUser || authStatus === "error" || !userId) return <Navigate to="/auth" state={destination} replace />;
  if (!onboarding?.player_ready || !userRank) return <Navigate to={onboarding?.needs_onboarding ? "/welcome" : "/account/profile"} replace />;

  const minimum = requiredRole === "Utilisateur" ? roleHierarchy.Esclave : roleHierarchy[requiredRole];
  const rank = roleHierarchy[userRank];
  if (rank === undefined || minimum === undefined || rank < minimum) {
    return <Navigate to="/unauthorized" />;
  }

  if (staffPage && mfa.pending) return <p role="status" className="realm-content registration-loading">Vérification de la session administrateur…</p>;
  if (staffPage && mfa.locked) return <Navigate to="/account/security" state={destination} replace />;
  return children ?? <Outlet />;
};

export default PrivateRoutes;
