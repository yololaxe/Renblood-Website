/** Existing characters open their game sheet; unfinished registrations keep a useful destination. */
export function profileEntry(onboarding) {
  if (onboarding?.player_ready) return { path: "/character", label: "Mon profil", description: "Ma fiche de jeu, mon personnage et ma progression" };
  if (onboarding?.needs_onboarding || onboarding?.profile?.status === "DRAFT") return { path: "/welcome", label: "Mon inscription", description: "Terminer la création de mon personnage" };
  return { path: "/account/profile", label: "Mon dossier", description: "Suivre mon inscription et mes comptes associés" };
}
export const PROFILE_SETTINGS_PATH = "/account/profile";
