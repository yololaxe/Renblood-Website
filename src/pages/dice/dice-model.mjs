export function rangeError(min, max) {
  if (!Number.isInteger(Number(min)) || !Number.isInteger(Number(max)) || min === "" || max === "") return "Saisissez deux nombres entiers.";
  if (Number(min) < 1 || Number(max) > 100 || Number(min) > 100 || Number(max) < 1) return "Les bornes doivent rester entre 1 et 100.";
  return Number(min) > Number(max) ? "Le minimum doit être inférieur ou égal au maximum." : "";
}

export function diceSocketUrl(apiBase, configuredBase, origin) {
  try {
    const api = new URL(apiBase || origin, origin);
    const configured = configuredBase ? new URL(configuredBase, origin) : null;
    const local = url => ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    // A local API must not broadcast test rolls to the production socket.
    if (!configured || (local(api) && !local(configured))) {
      if (!["http:", "https:"].includes(api.protocol)) return null;
      return `${api.protocol === "https:" ? "wss:" : "ws:"}//${api.host}/ws/dice/`;
    }
    if (!["ws:", "wss:", "http:", "https:"].includes(configured.protocol)) return null;
    configured.protocol = ["https:", "wss:"].includes(configured.protocol) ? "wss:" : "ws:";
    configured.pathname = configured.pathname.replace(/\/+$/, "");
    if (!configured.pathname.endsWith("/dice")) configured.pathname += "/dice";
    configured.pathname += "/";
    return configured.toString();
  } catch { return null; }
}

export function trustedDiceSocket(socket, apiBase, origin) {
  try {
    const target = new URL(socket);
    const api = new URL(apiBase || origin, origin);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(api.hostname);
    return target.host === api.host && !target.username && !target.password &&
      ((target.protocol === "wss:" && api.protocol === "https:") ||
       (local && target.protocol === "ws:" && api.protocol === "http:"));
  } catch { return false; }
}

export function dieLabel(min, max) {
  return Number(min) === 1 ? `D${max}` : `${min}–${max}`;
}

export function localRoll(min, max, mod, random = Math.random) {
  if (rangeError(min,max)) throw new RangeError("Invalid dice range");
  const modifier = Number(mod);
  if (!Number.isFinite(modifier)) throw new RangeError("Invalid modifier");
  const base = Math.floor(random() * (Number(max) - Number(min) + 1)) + Number(min);
  return {base, mod:modifier, value:base+modifier, min:Number(min), max:Number(max)};
}

export function sharedRoll(data) {
  if (!data || data.type!=="dice_result" || typeof data.id!=="string" || !/^[0-9a-f-]{36}$/i.test(data.id) ||
      !["ALL","PLAYER"].includes(data.scope) || !Number.isInteger(data.min) || !Number.isInteger(data.max) || rangeError(data.min,data.max) ||
      !Number.isInteger(data.base) || data.base<data.min || data.base>data.max || !Number.isFinite(data.mod) ||
      !Number.isFinite(data.value) || data.value!==data.base+data.mod || !Number.isFinite(data.created)) return null;
  return {...data,source:"shared"};
}
