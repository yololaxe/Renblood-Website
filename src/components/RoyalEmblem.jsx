import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const vector = "/brand/renblood.svg";
const fallback = "/brand/renblood-2048.png";

export default function RoyalEmblem({ active = true }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 110, damping: 22 });
  const rotateY = useSpring(y, { stiffness: 110, damping: 22 });
  const reset = () => { x.set(0); y.set(0); };
  useEffect(() => { if (!active || reduced) { x.set(0); y.set(0); } }, [active, reduced, x, y]);
  function follow(event) {
    if (!active || reduced || event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    x.set(-(event.clientY - rect.top - rect.height / 2) / rect.height * 8);
    y.set((event.clientX - rect.left - rect.width / 2) / rect.width * 8);
  }
  return <div className="home-royal-seal mb-5 w-44 sm:mb-8 sm:w-56 md:w-72" data-active={active}
    onPointerMove={follow} onPointerLeave={reset} onPointerCancel={reset}>
    <span className="home-royal-orbit" aria-hidden="true" />
    <motion.div className="home-royal-face" style={reduced ? {} : { rotateX, rotateY }}
      initial={reduced ? false : { opacity: 0, scale: .88 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: .85, ease: [.22, 1, .36, 1] }}>
      <img src={vector} width="2048" height="2048" alt="Renblood Logo" decoding="async"
        className="relative z-10 w-full drop-shadow-[0_0_25px_rgba(234,179,8,0.3)]"
        onError={event => { if (event.currentTarget.getAttribute("src") !== fallback) event.currentTarget.src = fallback; }} />
      <span className="home-royal-gleam" aria-hidden="true" />
    </motion.div>
  </div>;
}
