import { resolveAvatar, validAvatar, sameAvatar } from "./avatar.js";

const TEXT_FIELDS = ["name", "surname", "description", "origin", "portrait"];
export const PROFILE_FIELDS = [...TEXT_FIELDS, "avatar"];
export const profileFields = profile => ({ ...Object.fromEntries(TEXT_FIELDS.map(key => [key, profile[key] || ""])),
  avatar: resolveAvatar(profile.avatar, profile.portrait) });
export const draftKey = uid => `renblood:character-draft:v1:${uid}`;
export function readDraft(storage, uid, profile) {
  const baseline = profileFields(profile);
  try {
    const saved = JSON.parse(storage.getItem(draftKey(uid)) || "null");
    if (saved?.revision !== profile.revision || !saved.fields) return baseline;
    const fields = Object.fromEntries(TEXT_FIELDS.map(key => [key, typeof saved.fields[key] === "string" ? saved.fields[key] : baseline[key]]));
    return { ...fields, avatar: validAvatar(saved.fields.avatar) ? resolveAvatar(saved.fields.avatar) : resolveAvatar(profile.avatar, fields.portrait) };
  } catch { return baseline; }
}
export function changedFields(profile, fields) {
  const changes = Object.fromEntries(TEXT_FIELDS.filter(key => (profile[key] || "") !== (fields[key] || "").trim()).map(key => [key, (fields[key] || "").trim()]));
  if (!sameAvatar(resolveAvatar(profile.avatar, profile.portrait), resolveAvatar(fields.avatar, fields.portrait))) changes.avatar = resolveAvatar(fields.avatar, fields.portrait);
  return changes;
}
export function validateIdentity(fields, settings) {
  const errors = {};
  for (const key of settings.required_fields) if (!fields[key]?.trim()) errors[key] = "Ce champ est obligatoire.";
  for (const [key, max] of Object.entries({ name: 60, surname: 60, description: 2000, origin: 120 })) {
    if (fields[key]?.trim().length > max) errors[key] = `Maximum ${max} caractères.`;
  }
  if (fields.avatar !== undefined) {
    if (!validAvatar(fields.avatar)) errors.avatar = "Choisissez une apparence complète dans l’atelier.";
  } else if (!settings.portraits.includes(fields.portrait)) errors.portrait = "Choisissez un portrait disponible.";
  return errors;
}
