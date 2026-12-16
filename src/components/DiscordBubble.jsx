import { useEffect, useRef, useState } from "react";
import { FaDiscord } from "react-icons/fa";
import { FiMove } from "react-icons/fi";
import { useUser } from "../context/UserContext";
import api from "../services/axiosInstance";
import "./DiscordBubble.css";

const corners = [
  ["bottom-right", "En bas à droite"], ["bottom-left", "En bas à gauche"],
  ["top-right", "En haut à droite"], ["top-left", "En haut à gauche"],
];
export default function DiscordBubble() {
  const { userId, userRank, authStatus } = useUser();
  const [corner, setCorner] = useState(() => {
    try { const saved = localStorage.getItem("renblood.discord.corner"); return corners.some(([key]) => key === saved) ? saved : "bottom-right"; }
    catch { return "bottom-right"; }
  });
  const [menu, setMenu] = useState(false);
  const [status, setStatus] = useState(null);
  const container = useRef(null);
  const drag = useRef(null);
  const admin = userRank === "Admin";
  useEffect(() => {
    if (!userId || admin || authStatus !== "ready") { setStatus(null); return; }
    let current = true;
    const controller = new AbortController();
    const update = () => api.get(`/players/discord/${userId}/me/`, { signal: controller.signal })
      .then(({ data }) => { if (current) setStatus({ uid: userId, linked: Boolean(data?.discord_id) }); })
      .catch(() => { if (current) setStatus({ uid: userId, linked: false }); });
    update();
    window.addEventListener("renblood:discord-changed", update);
    return () => { current = false; controller.abort(); window.removeEventListener("renblood:discord-changed", update); };
  }, [userId, admin, authStatus]);
  useEffect(() => {
    if (!menu) return;
    const close = event => {
      if (event.key === "Escape" || (event.type === "pointerdown" && !container.current?.contains(event.target))) setMenu(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", close); };
  }, [menu]);
  function move(value) {
    setCorner(value); setMenu(false);
    try { localStorage.setItem("renblood.discord.corner", value); } catch { /* Storage may be disabled. */ }
  }
  if (!admin && (authStatus === "loading" || (userId && (status?.uid !== userId || status.linked)))) return null;
  return <aside ref={container} className={`discord-bubble discord-bubble--${corner}`} aria-label="Communauté Discord">
    {menu && <div className="discord-bubble__positions" role="group" aria-label="Position de la bulle Discord">
      {corners.map(([value, label]) => <button key={value} type="button" aria-pressed={corner === value} onClick={() => move(value)}>{label}</button>)}
    </div>}
    <a className="discord-bubble__join" href="https://discord.gg/uwNy5tM8jU" target="_blank" rel="noopener noreferrer" aria-label="Rejoindre le Discord Renblood, nouvel onglet">
      <FaDiscord aria-hidden="true" /><span>Le royaume vous attend<small>Rejoindre Discord ↗</small></span>
    </a>
    <button className="discord-bubble__move" type="button" title="Déplacer la bulle" aria-label="Déplacer la bulle Discord" aria-expanded={menu}
      onClick={() => { if (!drag.current?.moved) setMenu(value => !value); drag.current = null; }}
      onPointerDown={event => {
        if (event.button !== 0) return;
        drag.current = { x: event.clientX, y: event.clientY, moved: false };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        if (drag.current && Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y) > 10) drag.current.moved = true;
      }}
      onPointerUp={event => {
        if (drag.current?.moved) move(`${event.clientY < window.innerHeight / 2 ? "top" : "bottom"}-${event.clientX < window.innerWidth / 2 ? "left" : "right"}`);
      }}
      onPointerCancel={() => { drag.current = null; }}>
      <FiMove aria-hidden="true" />
    </button>
  </aside>;
}
