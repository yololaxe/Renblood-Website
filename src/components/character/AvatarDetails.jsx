export function FaceDetails({ avatar:a, skin, hair, eye }) {
  const lids={almond:"M88 131Q97 125 107 132Q98 137 89 133Z",keen:"M88 131L107 130Q100 136 89 133Z",open:"M88 132Q97 120 107 132Q98 140 89 133Z"};
  const brow={natural:"M86 120Q97 114 108 121",straight:"M87 119L108 120",arched:"M86 121Q96 108 108 120",bold:"M85 119Q97 113 108 120"};
  const nose={straight:"M119 130L114 154Q119 161 127 156M112 158l-2 2M128 157l2 2",fine:"M120 133L117 153Q121 157 125 154M116 157h7",broad:"M117 131L111 151Q107 159 115 160L125 160Q134 158 130 153L125 131M112 156h3m12 0h3",aquiline:"M119 131Q127 141 121 150L115 156Q119 161 128 157M128 158l2 1"};
  const mouth={neutral:"M106 173Q114 168 120 171Q126 168 134 173Q120 184 106 173Z",smile:"M105 170Q120 177 135 170Q124 188 111 180Z",full:"M104 173Q113 165 120 170Q128 165 136 173Q121 188 104 173Z",stern:"M107 176Q120 167 133 176Q120 177 107 176Z"};
  return <>
    {[0,1].map(side=><g key={side} transform={side?"translate(240 0) scale(-1 1)":undefined}>
      <g className="avatar-eye-open">
      <path d={lids[a.gaze]||lids.almond} fill="#d8cdb5" />
      <ellipse cx="99" cy="131.5" rx="3.4" ry={a.gaze==="keen"?2.8:3.7} fill={eye}/><ellipse cx="99" cy="131.5" rx="1.5" ry="2.5" fill="#25302d"/><circle cx="98" cy="130.3" r=".8" fill="#fff0d6"/>
      <path d={a.gaze==="keen"?"M87 131L108 130M89 135Q98 138 106 133":"M87 131Q98 123 108 132M89 135Q98 139 106 134"} stroke={skin.shadow} strokeWidth="1.2" fill="none"/>
      </g>
      <path className="avatar-eye-closed" opacity="0" d="M88 132Q98 139 107 132" stroke={skin.shadow} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <path d={brow[a.brows]||brow.natural} stroke={hair.color} strokeWidth={a.brows==="bold"?4.7:a.brows==="natural"?3:2.5} fill="none" strokeLinecap="round"/>
    </g>)}
    <path d={nose[a.nose]||nose.straight} fill="none" stroke={skin.shadow} strokeWidth="1.2" strokeLinecap="round"/>
    <path d="M121 133L122 150" stroke={skin.light} strokeWidth="1.5" strokeLinecap="round"/>
    <path d={mouth[a.mouth]||mouth.neutral} fill="#995d53" opacity=".65"/>
    <path d={a.mouth==="smile"?"M107 172Q121 180 133 172":"M107 173Q120 175 133 173M115 179H125"} stroke={skin.shadow} strokeWidth=".9" fill="none"/>
    {a.age==="youth"&&<g fill="#d68573" opacity=".14"><ellipse cx="95" cy="148" rx="10" ry="5"/><ellipse cx="145" cy="148" rx="10" ry="5"/></g>}
    {(a.age==="mature"||a.age==="elder")&&<g fill="none" stroke={skin.shadow} strokeWidth=".85" opacity=".65"><path d="M83 133l-5-1m6 5-5 2m78-6 5-1m-6 5 5 2M109 157q-6 7-5 13m26-13q6 7 5 13M104 110q16-4 32 0"/>
      {a.age==="elder"&&<path d="M103 104q17-4 34 0M90 141q9 3 16-1M134 140q8 4 17 1M105 181l-3 7m34-7 3 7M111 194q9 3 18 0"/>}</g>}
  </>;
}

export function AvatarScene({ scene, color }) {
  return <g fill={color} opacity=".18" stroke={color} strokeWidth=".6">
    {scene==="forest"&&<>{[18,40,65,180,205,225].map((x,i)=><g key={x}><path d={`M${x} ${70+i%3*12}l-20 45h11l-20 32h17l-15 24h52l-15-24h17l-20-32h11Z`}/><path d={`M${x} 120v135`}/></g>)}</>}
    {scene==="mountains"&&<><path d="M0 209L47 100L83 164L134 83L194 178L220 124L240 197V280H0Z"/><path d="M34 132l13-32 14 26-11-6-4 12-6-9ZM116 113l18-30 20 32-19-9-5 10-6-7Z" fill="#d4dbc9"/></>}
    {scene==="citadel"&&<><path d="M13 242V142h15v-22h7v22h15v100h19v-64h9v-14h7v14h18v64h43v-86h15v-26h8v26h14v86h11V112h10V95h8v17h14v130Z"/><path d="M23 154h15m-15 11h15m160-36h13m-13 12h13M150 177h16" fill="none" stroke="#e1cb9b"/></>}
    {scene==="stars"&&<>{[[35,73],[184,69],[205,132],[28,173],[68,42],[165,38],[211,207]].map(([x,y])=><path key={x} d={`M${x} ${y-4}v8m-4-4h8`} fill="none" strokeWidth="1.4"/>)}<path d="M177 39a18 18 0 1 0 22 23a19 19 0 0 1-22-23Z" fill="#e2d3ab" stroke="none"/></>}
  </g>;
}

export function GarmentDetails({ a, cloth, paint }) {
  return <>
    {a.outfit==="mage"&&<g stroke="#bea574" strokeWidth="1"><path d="M31 320L52 239L86 211L96 202L120 232L144 202L155 212L190 239L215 320Z" fill={paint("cloth")}/><path d="M96 202L105 239L120 251L135 239L144 202L133 209L120 233L108 209Z" fill="#252f39"/><path d="M108 248L101 320H139L132 248" fill="none"/><path d="M70 250l-16 60m116-60 16 60M114 263l6-9 6 9-6 11Z" fill="none"/><circle cx="120" cy="287" r="9" fill="none"/><path d="M120 275v24m-12-12h24"/></g>}
    {a.outfit==="rogue"&&<g stroke="#aa8c5c" strokeWidth="1"><path d="M62 237L95 213L120 231L145 213L179 237L190 320H51Z" fill="#3b3730"/><path d="M91 214L103 237L93 320H75L78 240ZM149 214L136 237L148 320H165L162 240Z" fill="#67513a"/><path d="M108 240h24m-25 10h26m-27 10h28m-29 10h30m-30 10h30"/><path d="M120 237v83" stroke="#1c2523" strokeWidth="2"/><circle cx="85" cy="251" r="2" fill={paint("gold")}/><circle cx="155" cy="251" r="2" fill={paint("gold")}/></g>}
    {a.outfit==="fur"&&<g><path d="M17 320L29 254L83 215L99 211L119 244L142 211L159 215L212 254L227 320Z" fill={paint("cloth")} stroke="#34423a"/><path d="M51 237L58 220L67 223L77 208L86 212L98 199L110 214L120 227L130 214L142 199L154 211L165 208L174 223L185 221L190 238L176 244L170 258L153 251L146 264L130 254L120 269L108 254L93 264L85 251L69 258L63 244Z" fill="#b6ab8e" stroke="#6e6857"/><path d="M63 226l10 14m11-25 9 23m12-25 7 30m16-2 7-28m13 4-5 23m14-25-3 22m19-12-9 16" stroke="#ddd0ad" fill="none"/><path d="M119 265v55" stroke="#b69b6b"/><circle cx="120" cy="269" r="5" fill={paint("gold")}/></g>}
    {a.outfit==="pilgrim"&&<g><path d="M29 320L38 244L87 215L99 209L120 233L142 209L154 215L202 244L215 320Z" fill={paint("cloth")} stroke="#b4a47b"/><path d="M87 214L100 210L120 239L140 210L154 216L167 254L142 263L120 247L98 263L73 254Z" fill={cloth.light} stroke="#b7ac8e"/><path d="M97 254L121 320h22L112 250Z" fill="#715b3d" stroke="#c2aa7a"/><path d="M106 259l8 13-9 6-7-13Z" fill="none" stroke="#c9ad6d" strokeWidth="2"/></g>}
    {a.emblem!=="none"&&<g transform="translate(120 288)" stroke={paint("gold")} fill="none" strokeWidth="1.5">
      {a.emblem==="sun"&&<><circle r="6"/>{[0,45,90,135].map(n=><path key={n} transform={`rotate(${n})`} d="M0-12v4M0 8v4"/>)}</>}
      {a.emblem==="moon"&&<path d="M3-10a11 11 0 1 0 6 17A12 12 0 0 1 3-10Z"/>}
      {a.emblem==="leaf"&&<><path d="M-7 9Q-14-6 9-12Q15 6-7 9ZM-8 12L5-6"/><path d="M-5 5l-1-7m5 1 7 1"/></>}
      {a.emblem==="dragon"&&<><path d="M5-11L-3-7L-6 0L-1 5L6 2L8 7L4 12L-7 10L-12 4M-5-3L-14-9L-10 2M1-7L14-12L10 0L3 1"/><path d="M3-9l7 3-6 2m4-8-1-4"/></>}
    </g>}
  </>;
}

export function Headwear({ a, cloth, paint }) {
  if(a.headwear==="hood")return <g><path d="M57 218Q45 173 52 112Q58 54 120 51Q182 54 188 112Q195 173 183 218L155 203Q174 157 154 106Q140 78 120 78Q100 78 86 106Q66 157 85 203Z" fill={paint("cloth")} fillRule="evenodd" stroke="#a99c73" strokeWidth="1.3"/><path d="M66 209Q52 146 67 101Q84 65 120 63Q156 65 173 101Q188 146 174 209" fill="none" stroke={cloth.light} opacity=".6"/></g>;
  if(a.headwear==="cap")return <g><path d="M73 105Q67 65 98 57L142 58Q173 74 164 105L149 112L88 112Z" fill={paint("cloth")} stroke="#b39d6f"/><path d="M75 101Q120 112 164 101L161 112Q120 121 78 111Z" fill={cloth.light} stroke="#b5a27c"/><path d="M94 61L101 102M142 62L138 102" stroke="#132322" opacity=".4"/></g>;
  if(a.headwear==="crown")return <g stroke="#9f8149" strokeWidth="1.3" fill={paint("gold")}><path d="M77 101L71 73L89 88L102 61L120 87L139 61L151 88L169 73L163 101Z"/><path d="M78 99Q120 111 162 99L160 111Q120 121 80 111Z"/><path d="M114 104l6-7 6 7-6 9Z" fill="#567d75"/>{[85,155].map(x=><circle key={x} cx={x} cy="103" r="2.3" fill="#865049"/>)}</g>;
  if(a.headwear==="headband")return <g><path d="M77 104Q120 115 163 104L162 115Q119 126 78 115Z" fill={cloth.color} stroke={cloth.light}/><path d="M160 112l17 30-10-3-7 11-2-36Z" fill={cloth.color}/><path d="M83 109Q121 120 157 109" stroke="#cfba86" strokeDasharray="2 4" fill="none"/></g>;
  if(a.headwear==="wreath")return <g stroke="#8d9f6b" fill="#637c55"><path d="M77 107Q120 116 163 107" stroke="#c0af76" fill="none"/>{[82,95,108,132,145,158].map((x,i)=><path key={x} d={`M${x} ${108+(i%3)*1.5}q-11-5-7-13q12 1 7 13q13-9 12-16q-14 3-12 16Z`}/>)}</g>;
  return null;
}

export function ExtraDetails({a,skin,hair,paint}) {
  return <>
    {a.hair==="curls"&&<g stroke={hair.light} fill="none" strokeWidth="1" opacity=".6">{[79,91,103,115,127,139,151,162].map((x,i)=><path key={x} d={`M${x} ${91-i%3*5}q-7-13 3-14q10 3 0 11q-5 0-3-5`}/>)}</g>}
    {a.hair==="ponytail"&&<path d="M157 92l17 3" stroke={paint("gold")} strokeWidth="4"/>}
    {a.beard==="goatee"&&<g fill={paint("hair")}><path d="M110 183Q120 188 130 183L130 202L120 218L110 202Z"/><path d="M108 165Q120 159 132 165L129 172L120 168L111 172Z"/></g>}
    {a.beard==="short"&&<g><path d="M85 158L96 174L104 183L120 188L136 183L144 174L155 158L151 182L139 199L120 206L101 199L89 182Z" fill={paint("hair")}/><path d="M108 188l3 9m9-7v10m9-12-3 9" stroke={hair.light} opacity=".6"/></g>}
    {a.mark==="warpaint"&&<g stroke="#46696b" strokeWidth="4" opacity=".8"><path d="M85 145l18 3m-17 3 16 3m34-6 18-3m-17 9 16-3"/></g>}
    {a.mark==="constellation"&&<g stroke="#c6b483" fill="#e3d3b2" strokeWidth=".7"><path d="M140 145l7 7-4 11m4-11 7-3" fill="none"/>{[[140,145],[147,152],[143,163],[154,149]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.2"/>)}</g>}
    {a.mark==="tattoo"&&<path d="M91 143v18m-5-13 10 5-10 5m5 5v8" stroke="#546b60" strokeWidth="1.8" fill="none"/>}
    {a.accessory==="eyepatch"&&<g><path d="M79 119L161 137" stroke="#302c28" strokeWidth="3"/><path d="M129 127Q144 123 155 132L151 143Q137 150 130 139Z" fill="#292d2b" stroke="#807159"/><path d="M133 130l16 5" stroke="#56574b"/></g>}
    {a.accessory==="nose-ring"&&<ellipse cx="122" cy="160" rx="3" ry="4" fill="none" stroke={paint("gold")} strokeWidth="1.3"/>}
    {a.accessory==="monocle"&&<g fill="none" stroke={paint("gold")} strokeWidth="1.3"><circle cx="142" cy="133" r="13"/><path d="M152 143q14 15 11 44q0 12-8 14"/><path d="M147 124l3 3" stroke="#f4e3ba"/></g>}
  </>;
}
