import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { auth } from "../../data/firebaseConfig";
import { diceSocketUrl, trustedDiceSocket, sharedRoll } from "./dice-model.mjs";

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
  const receiver = useRef(null), pendingId = useRef(null), seen = useRef(new Set()), reconnectDelay = useRef(0);
  reducedRef.current = reduced; mutedRef.current = muted;
  const url = diceSocketUrl(import.meta.env.VITE_API_URL, import.meta.env.VITE_WS_URL, window.location.origin);

  const clearConfirmation = () => { clearTimeout(confirmation.current); confirmation.current = null; pendingId.current = null; setWaiting(false); };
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
    if (!roll.id || seen.current.has(roll.id)) return;
    seen.current.add(roll.id);if(seen.current.size>128)seen.current.delete(seen.current.values().next().value);
    if(pendingId.current===roll.id){clearConfirmation();setError("");}
    const received = Number.isFinite(roll.created) ? new Date(roll.created*1000) : new Date();
    queue.current=[...queue.current, {...roll, time:received.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:"2-digit"})}].slice(-10);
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
    let disposed=false, ws, opening, retryTimer, ready=false, authSequence=0, privateReady=false, currentUid=auth.currentUser?.uid||null;
    setConnection("connecting");
    try { ws=new WebSocket(url);socket.current=ws; } catch { setConnection("local");return; }
    const subscribe=async user=>{
      const current=++authSequence;
      if(!ready||!trustedDiceSocket(ws.url,import.meta.env.VITE_API_URL,window.location.origin))return;
      try{
        const token=user?await user.getIdToken():null;
        if(!disposed&&current===authSequence&&auth.currentUser===user&&ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify({type:"subscribe",token,subscription:current}));
      }catch{if(!disposed&&current===authSequence)setError("Reconnectez-vous pour recevoir les jets personnels.");}
    };
    const unsubscribe=auth.onIdTokenChanged(user=>{
      const uid=user?.uid||null;
      if(uid!==currentUid){
        currentUid=uid;privateReady=false;clearConfirmation();clearTimeout(animation.current);queue.current=[];busy.current=false;
        setResult(null);setHistory([]);setRolling(false);setQueued(0);seen.current.clear();
      }
      subscribe(user);
    });
    const disconnected=()=>{
      clearTimeout(opening);ready=false;
      if(disposed)return;
      setConnection("local");
      if(confirmation.current){clearConfirmation();setError("La connexion a ÃƒÂ©tÃƒÂ© interrompue. Le lancer envoyÃƒÂ© nÃ¢â‚¬â„¢a pas ÃƒÂ©tÃƒÂ© confirmÃƒÂ©.");}
      if(!retryTimer){const delay=Math.min(30000,2000*2**Math.min(reconnectDelay.current++,4));retryTimer=setTimeout(()=>{if(!disposed)setRetry(n=>n+1);},delay);}
    };
    opening=setTimeout(()=>{if(!disposed&&!ready){disconnected();ws.close();}},8000);
    ws.onclose=disconnected;ws.onerror=disconnected;
    ws.onmessage=event=>{
      if(disposed)return;
      try{
        const data=JSON.parse(event.data);
        if(data.type==="dice_ready"){clearTimeout(opening);ready=true;reconnectDelay.current=0;setConnection("shared");subscribe(auth.currentUser);}
        else if(data.type==="dice_subscribed"&&data.subscription===authSequence)privateReady=Boolean(data.private)&&Boolean(auth.currentUser);
        else if(data.type==="dice_error"){
          clearConfirmation();
          const messages={MFA_REQUIRED:"VÃƒÂ©rifiez votre connexion dans la sÃƒÂ©curitÃƒÂ© du compte.",TARGET_UNLINKED:"Ce joueur doit lier son compte Minecraft.",TARGET_NOT_FOUND:"Ce personnage nÃ¢â‚¬â„¢est plus disponible.",TABLE_UNAVAILABLE:"La table commune est momentanÃƒÂ©ment indisponible."};
          setError(messages[data.code]||"Lancer refusÃƒÂ©. VÃƒÂ©rifiez votre connexion et les paramÃƒÂ¨tres du dÃƒÂ©.");
        }else if(data.type==="dice_result"){const roll=sharedRoll(data);if(roll&&(roll.scope==="ALL"||privateReady||roll.id===pendingId.current))receiver.current(roll);}
      }catch{/* Ignore unrelated or malformed messages. */}
    };
    return ()=>{disposed=true;clearTimeout(opening);clearTimeout(retryTimer);unsubscribe();ws.onopen=ws.onclose=ws.onerror=ws.onmessage=null;ws.close();if(socket.current===ws)socket.current=null;};
  }, [url,retry]);

  const roll = async settings => {
    if (busy.current || confirmation.current) return;
    setError("");
    if (connection === "shared" && socket.current?.readyState === WebSocket.OPEN) {
      setWaiting(true);pendingId.current=crypto.randomUUID();
      confirmation.current=setTimeout(()=>{confirmation.current=null;pendingId.current=null;if(active.current){setWaiting(false);setError("Le serveur nÃ¢â‚¬â„¢a pas confirmÃƒÂ© le lancer. VÃƒÂ©rifiez la connexion avant de rÃƒÂ©essayer.");}},7000);
      const ws = socket.current, attempt = confirmation.current, user = auth.currentUser;
      try {
        if (!user || !trustedDiceSocket(ws.url, import.meta.env.VITE_API_URL, window.location.origin)) throw new Error();
        const token = await user.getIdToken();
        if (!active.current || confirmation.current !== attempt || ws !== socket.current) return;
        if (auth.currentUser !== user) throw new Error();
        ws.send(JSON.stringify({type:"roll",min:settings.min,max:settings.max,mod:settings.mod,scope:settings.scope,player_id:settings.playerId,attribute:settings.attribute,request_id:pendingId.current,token}));
      } catch {
        if (active.current && confirmation.current === attempt) {
          clearConfirmation();
          setError("Le lancer nÃ¢â‚¬â„¢a pas pu ÃƒÂªtre envoyÃƒÂ©. VÃƒÂ©rifiez le serveur et votre connexion.");
        }
      }
    } else setError("La table commune est indisponible. Reconnectez-vous pour lancer le dÃƒÂ©.");
  };
  const toggleMute = async () => {
    const next=!mutedRef.current;mutedRef.current=next;setMuted(next);
    try {localStorage.setItem("renblood:dice-muted:v1",String(next));} catch {}
    if (next) {audio.current?.suspend().catch(()=>{});return;}
    try { const Audio=window.AudioContext||window.webkitAudioContext;if(Audio){audio.current ||= new Audio();await audio.current.resume();} } catch {}
  };
  return {connection,rolling,waiting,result,history,muted,error,rollKey,queued,reduced,roll,toggleMute,reconnect:()=>{setError("");setRetry(n=>n+1);}};
}
