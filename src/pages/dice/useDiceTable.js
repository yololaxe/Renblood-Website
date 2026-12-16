import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { auth } from "../../data/firebaseConfig";
import { diceSocketUrl, localRoll, trustedDiceSocket } from "./dice-model.mjs";

const readMute = () => { try { return localStorage.getItem("renblood:dice-muted:v1") !== "false"; } catch { return true; } };

export default function useDiceTable() {
  const reduced = useReducedMotion();
  const [connection, setConnection] = useState("connecting"), [retry, setRetry] = useState(0);
  const [rolling, setRolling] = useState(false), [waiting, setWaiting] = useState(false);
  const [result, setResult] = useState(null), [history, setHistory] = useState([]);
  const [muted, setMuted] = useState(readMute), [error, setError] = useState("");
  const [rollKey, setRollKey] = useState(0), [queued, setQueued] = useState(0);
  const socket = useRef(null), animation = useRef(null), confirmation = useRef(null), queue = useRef([]);
  const busy = useRef(false), active = useRef(true), reducedRef = useRef(reduced), mutedRef = useRef(muted), audio = useRef(null);
  const receiver = useRef(null);
  reducedRef.current = reduced; mutedRef.current = muted;
  const url = diceSocketUrl(import.meta.env.VITE_API_URL, import.meta.env.VITE_WS_URL, window.location.origin);

  const clearConfirmation = () => { clearTimeout(confirmation.current); confirmation.current = null; setWaiting(false); };
  const sound = () => {
    if (mutedRef.current || !audio.current || audio.current.state !== "running") return;
    try {
      const context = audio.current, buffer = context.createBuffer(1, context.sampleRate * .055, context.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i=0;i<channel.length;i++) channel[i] = Math.random()*2-1;
      [0,.11,.21].forEach((offset,index) => {
        const source = context.createBufferSource(), gain = context.createGain(), filter = context.createBiquadFilter();
        source.buffer=buffer; filter.type="lowpass"; filter.frequency.value=1500-index*250;
        gain.gain.setValueAtTime(.07,context.currentTime+offset);gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+offset+.055);
        source.connect(filter);filter.connect(gain);gain.connect(context.destination);
        source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
        source.start(context.currentTime+offset);source.stop(context.currentTime+offset+.06);
      });
    } catch { /* Optional sound must not affect a roll. */ }
  };
  const process = () => {
    if (!active.current || busy.current || !queue.current.length) return;
    const roll = queue.current.shift();busy.current=true;
    setQueued(queue.current.length);setRolling(true);setRollKey(key=>key+1);sound();
    const finish = () => {
      if (!active.current) return;
      setResult(roll);setHistory(items=>[roll,...items].slice(0,10));setRolling(false);busy.current=false;
      animation.current=null;
      if (queue.current.length) process();
    };
    if (reducedRef.current) finish(); else animation.current=setTimeout(finish,1000);
  };
  receiver.current = roll => {
    if (!active.current || typeof roll.value !== "number" || !Number.isFinite(roll.value)) return;
    clearConfirmation();setError("");
    // The existing server sends only a total, with no player or roll identifier.
    // Do not attribute a shared result to the admin's current selection.
    queue.current=[...queue.current, {...roll, id:crypto.randomUUID(), time:new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}].slice(-10);
    setQueued(queue.current.length);process();
  };

  useEffect(() => {
    active.current=true;
    return () => {
      active.current=false;clearTimeout(animation.current);clearTimeout(confirmation.current);queue.current=[];
      audio.current?.close().catch(()=>{});
    };
  }, []);

  useEffect(() => {
    if (!url) { setConnection("local"); return; }
    let disposed=false, ws, opening;
    setConnection("connecting");
    try { ws=new WebSocket(url);socket.current=ws; } catch { setConnection("local");return; }
    ws.onopen=()=>{clearTimeout(opening);if(!disposed)setConnection("shared");};
    const disconnected=()=>{
      clearTimeout(opening);
      if (disposed) return;
      setConnection("local");
      if (confirmation.current) { clearConfirmation();setError("La connexion a été interrompue. Le lancer envoyé n’a pas été confirmé."); }
    };
    opening=setTimeout(()=>{if(!disposed&&ws.readyState!==WebSocket.OPEN){disconnected();ws.close();}},5000);
    ws.onclose=disconnected;ws.onerror=disconnected;
    ws.onmessage=event=>{
      if (disposed) return;
      try { const data=JSON.parse(event.data);if(data.type==="dice_error"){
        clearConfirmation();
        setError(data.code==="MFA_REQUIRED" ? "Vérifiez votre connexion dans la sécurité du compte." : "Lancer refusé. Vérifiez votre connexion et les paramètres du dé.");
      } else if(data.type==="dice_result")receiver.current({value:data.value,source:"shared"}); } catch { /* Ignore unrelated or malformed messages. */ }
    };
    return ()=>{disposed=true;clearTimeout(opening);ws.onopen=ws.onclose=ws.onerror=ws.onmessage=null;ws.close();if(socket.current===ws)socket.current=null;};
  }, [url,retry]);

  const roll = async settings => {
    if (busy.current || confirmation.current) return;
    setError("");
    if (socket.current?.readyState === WebSocket.OPEN) {
      setWaiting(true);
      confirmation.current=setTimeout(()=>{confirmation.current=null;if(active.current){setWaiting(false);setError("Le serveur n’a pas confirmé le lancer. Vérifiez la connexion avant de réessayer.");}},7000);
      const ws = socket.current, attempt = confirmation.current, user = auth.currentUser;
      try {
        if (!user || !trustedDiceSocket(ws.url, import.meta.env.VITE_API_URL, window.location.origin)) throw new Error();
        const token = await user.getIdToken();
        if (!active.current || confirmation.current !== attempt || ws !== socket.current) return;
        if (auth.currentUser !== user) throw new Error();
        ws.send(JSON.stringify({type:"roll",min:settings.min,max:settings.max,mod:settings.mod,token}));
      } catch {
        if (active.current && confirmation.current === attempt) {
          clearConfirmation();
          setError("Le lancer n’a pas pu être envoyé. Vérifiez le serveur et votre connexion.");
        }
      }
    } else receiver.current({...localRoll(settings.min,settings.max,settings.mod),source:"local",player:settings.player,attribute:settings.attribute});
  };
  const toggleMute = async () => {
    const next=!mutedRef.current;mutedRef.current=next;setMuted(next);
    try {localStorage.setItem("renblood:dice-muted:v1",String(next));} catch {}
    if (next) {audio.current?.suspend().catch(()=>{});return;}
    try { const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audio.current ||= new Audio();await audio.current.resume();} } catch {}
  };
  return {connection,rolling,waiting,result,history,muted,error,rollKey,queued,reduced,roll,toggleMute,reconnect:()=>{setError("");setRetry(n=>n+1);}};
}
