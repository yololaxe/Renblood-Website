import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import "./editorial.css";

const revealSelector = "section > h2, section > div > h2, .reveal-block";

export default function PageTransition({ children }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const location = useLocation();
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType !== "POP" && !location.hash) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname, location.hash, navigationType]);
  useEffect(() => {
    const root = ref.current;
    if (reduced || !root || !window.IntersectionObserver) return;
    const seen = new WeakSet();
    let frame = null;
    const pending = new Set();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("editorial-entered");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .08 });
    const observe = element => {
      if (seen.has(element) || element.style.transform || element.style.opacity) return;
      seen.add(element);
      observer.observe(element);
    };
    const scan = node => {
      if (!node.isConnected) return;
      if (node.matches(revealSelector)) observe(node);
      node.querySelectorAll(revealSelector).forEach(observe);
    };
    scan(root);
    const mutation = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType === 1) pending.add(node);
      }
      if (!pending.size || frame !== null) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        pending.forEach(scan);
        pending.clear();
      });
    });
    mutation.observe(root, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutation.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      pending.clear();
    };
  }, [reduced]);
  return <motion.div ref={ref} className="site-page" initial={reduced ? false : { opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }} transition={{ duration: .4, ease: [.22, 1, .36, 1] }}>{children}</motion.div>;
}
