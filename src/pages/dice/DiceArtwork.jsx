export default function DiceArtwork({ min, max, value, caption, rolling }) {
  const face=rolling?"✦":value??caption;
  const d6=Number(min)===1&&Number(max)===6;
  return <svg viewBox="0 0 300 320" className={`dice-artwork${d6?" dice-artwork--six":""}`} aria-hidden="true">
    {d6 ? <>
      <rect x="55" y="60" width="190" height="200" rx="42" fill="#263822" stroke="#b3a574" strokeWidth="1.5"/>
      <rect x="64" y="69" width="172" height="182" rx="34" fill="none" stroke="#c7b77d" strokeOpacity=".23"/>
      <path d="M77 81Q144 52 224 87M71 105V217" stroke="#c8d2a2" strokeOpacity=".12" fill="none" strokeWidth="2"/>
    </> : <>
      <path d="M150 24 263 89V222L150 288 37 222V89Z" fill="#1f3020" stroke="#b3a574" strokeWidth="1.2"/>
      <path d="m150 24 0 60 113 5ZM37 89l45 132 68-137ZM263 89l-45 132-68-137Z" fill="#50613b" fillOpacity=".24"/>
      <path d="m37 222 45-1 68 67 68-67 45 1M150 24v60M37 89l113-5 113 5M37 89l45 132H218L263 89M82 221 150 84l68 137M82 221l68 67 68-67" fill="none" stroke="#b3a574" strokeOpacity=".55" strokeWidth="1"/>
      <path d="m150 84 68 137H82Z" fill="#a1b276" fillOpacity=".04" stroke="#c5b07a" strokeWidth="1.2"/>
    </>}
    <text x="150" y={d6?176:179} textAnchor="middle" fill="#eee2bd" fontFamily="Georgia,serif" fontSize={rolling?38:String(face).length>3?36:55}>{face}</text>
  </svg>;
}
