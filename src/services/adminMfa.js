export function sessionAccess(profile, factor) {
  const admin = profile?.rank === "Admin";
  const required = profile?.account_mfa === "required" || (admin && profile.admin_mfa === "required");
  const verified = factor === "totp";
  return {
    verified,
    pending: required && factor === undefined,
    locked: required && !verified,
    canAdmin: admin && (!required || verified),
  };
}

// Only restore in-app staff pages after signing out or changing Google account.
export function staffDestination(value) {
  if (typeof value !== "string" || !/^\/(?:admin(?:-dashboard)?|players-admin|create-player|player-jobs|support\/economie|reporting\/money)(?:[/?#]|$)/.test(value)) return null;
  if (/[\\\u0000-\u001f]/.test(value)) return null;
  const parsed = new URL(value, "https://renblood.invalid");
  return parsed.pathname === value.split(/[?#]/)[0] ? value : null;
}

export function codeDigits(input) {
  return input.replace(/[\s-]/g, "").replace(/[^0-9]/g, "").slice(0, 6);
}

export function expiredChallenge(code) {
  return ["auth/multi-factor-session-expired", "auth/invalid-multi-factor-session",
    "auth/missing-multi-factor-session", "auth/session-expired", "auth/code-expired",
    "auth/multi-factor-info-not-found"].includes(code);
}

export function codeFailure(code) {
  if (code === "auth/invalid-verification-code") return "Code invalide. Saisissez le nouveau code de votre application.";
  if (code === "auth/too-many-requests") return "Trop de tentatives. Attendez quelques minutes avant de réessayer.";
  if (code === "auth/network-request-failed") return "Connexion interrompue. Vérifiez votre réseau avant de réessayer.";
  return "Vérification impossible. Réessayez ou reprenez la connexion avec Google.";
}
