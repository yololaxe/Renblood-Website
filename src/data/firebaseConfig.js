import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBdO5-ycFDAFbH_6s14FSMo-LpRORusXUM",
  authDomain: "renblood-website.firebaseapp.com",
  projectId: "renblood-website",
  storageBucket: "renblood-website.firebasestorage.app",
  messagingSenderId: "684430362417",
  appId: "1:684430362417:web:eb6c348707c9d03a9c9210",
  measurementId: "G-54E840VXFN"
};

// Production builds always use the existing authentication project.
const isolated = import.meta.env.MODE === "staging" && import.meta.env.VITE_FIREBASE_TEST_CONFIG;
const app = initializeApp(import.meta.env.MODE === "staging" && import.meta.env.VITE_FIREBASE_TEST_CONFIG
  ? JSON.parse(import.meta.env.VITE_FIREBASE_TEST_CONFIG) : firebaseConfig);
if (isolated && app.options.projectId !== "renblood-mfa-preprod-261215") {
  throw new Error("Projet Firebase de test invalide.");
}
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Fonction pour écouter les changements de connexion
export const listenToAuthChanges = (setUser) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    setUser(user);
  });
  return unsubscribe; // ✅ Retourne la fonction pour pouvoir l'utiliser dans le cleanup
};


// ✅ Correction : Exportation de signOut
export { signOut };