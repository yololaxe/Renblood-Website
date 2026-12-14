import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { FiPause, FiPlay } from "react-icons/fi";
import CharacterPortrait from "./CharacterPortrait";
import "./living-portrait.css";

const PREFERENCE = "renblood:portrait-motion:v1";

export default function LivingPortrait(props) {
  const stage = useRef(null), rig = useRef(null);
  const pointer = useRef({frame:0,rect:null,x:0,y:0});
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(() => {
    try { return localStorage.getItem(PREFERENCE) === "paused"; } catch { return false; }
  });
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const playing = !reduced && !paused && inView && pageVisible;

  useEffect(() => {
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    if (!window.IntersectionObserver) {
      setInView(true);
      return () => document.removeEventListener("visibilitychange", visibility);
    }
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting && entry.intersectionRatio >= .15), {threshold:[0,.15]});
    if (stage.current) observer.observe(stage.current);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", visibility); };
  }, []);

  const resetPointer = () => {
    cancelAnimationFrame(pointer.current.frame);
    pointer.current.frame = 0;
    pointer.current.rect = null;
    rig.current?.style.removeProperty("--portrait-pitch");
    rig.current?.style.removeProperty("--portrait-yaw");
  };
  useEffect(() => {
    if (!playing) resetPointer();
    return () => cancelAnimationFrame(pointer.current.frame);
  }, [playing]);

  const move = event => {
    if (event.pointerType === "touch" || !pointer.current.rect) return;
    const p = pointer.current, rect = p.rect;
    p.x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
    p.y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    if (!p.frame) p.frame = requestAnimationFrame(() => {
      p.frame = 0;
      rig.current?.style.setProperty("--portrait-pitch", `${-p.y * 2.5}deg`);
      rig.current?.style.setProperty("--portrait-yaw", `${p.x * 4}deg`);
    });
  };
  const toggle = () => {
    const next = !paused;
    setPaused(next);
    try { localStorage.setItem(PREFERENCE, next ? "paused" : "playing"); } catch {}
  };

  return <div ref={stage} className="character-living-portrait" data-playing={playing}>
    <div ref={rig} className="character-portrait-tilt" onPointerEnter={playing ? event => { if (event.pointerType !== "touch") pointer.current.rect = event.currentTarget.getBoundingClientRect(); } : undefined} onPointerMove={playing ? move : undefined} onPointerLeave={resetPointer} onPointerCancel={resetPointer}>
      <CharacterPortrait {...props} animated={playing}/>
    </div>
    {!reduced && <button type="button" className="character-portrait-motion-toggle" onClick={toggle} aria-pressed={paused} aria-label={paused ? "Animer le portrait" : "Mettre le portrait en pause"}>
      {paused ? <FiPlay aria-hidden="true"/> : <FiPause aria-hidden="true"/>}{paused ? "Animer" : "Pause"}
    </button>}
  </div>;
}
