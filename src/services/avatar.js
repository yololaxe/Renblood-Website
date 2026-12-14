import catalog from "../data/avatar-options.js";

export const AVATAR_OPTIONS = catalog.options;
export const DEFAULT_AVATAR = Object.freeze(catalog.defaults);
export const AVATAR_KEYS = Object.keys(DEFAULT_AVATAR).filter(key => key !== "version");
export function resolveAvatar(value, portrait = "wanderer") {
  const fallback = { ...DEFAULT_AVATAR, ...catalog.legacy[portrait] };
  const source = value && typeof value === "object" && !Array.isArray(value) && value.version === 1 ? value : {};
  return Object.fromEntries(Object.keys(DEFAULT_AVATAR).map(key => [key, key === "version" ? 1 :
    AVATAR_OPTIONS[key].some(option => option.id === source[key]) ? source[key] : fallback[key]]));
}
export function validAvatar(value) {
  if (!value || typeof value !== "object" || Array.isArray(value) || value.version !== 1) return false;
  const required = catalog.required || Object.keys(DEFAULT_AVATAR);
  return required.every(key => Object.hasOwn(value, key)) && Object.keys(value).every(key =>
    key === "version" || (AVATAR_KEYS.includes(key) && typeof value[key] === "string" && AVATAR_OPTIONS[key].some(option => option.id === value[key])));
}
export function randomAvatar(random = Math.random) {
  return Object.fromEntries(Object.keys(DEFAULT_AVATAR).map(key => [key, key === "version" ? 1 :
    AVATAR_OPTIONS[key][Math.min(AVATAR_OPTIONS[key].length - 1, Math.max(0, Math.floor(random() * AVATAR_OPTIONS[key].length)))].id]));
}
export const sameAvatar = (a, b) => JSON.stringify(resolveAvatar(a)) === JSON.stringify(resolveAvatar(b));
export const avatarOption = (key, id) => AVATAR_OPTIONS[key].find(option => option.id === id) || AVATAR_OPTIONS[key][0];
