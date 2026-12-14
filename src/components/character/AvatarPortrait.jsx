import { memo, useId } from "react";
import { FaceDetails, AvatarScene, GarmentDetails, Headwear, ExtraDetails } from "./AvatarDetails";
import { resolveAvatar, avatarOption } from "../../services/avatar";

const FACES = {
  oval: "M80 114C78 89 94 76 120 76S162 89 160 114L156 158Q152 188 120 202Q88 188 84 158Z",
  angular: "M78 115Q78 77 120 76Q162 77 162 115L156 163L142 188L120 202L98 188L84 163Z",
  round: "M77 113Q76 77 120 77Q164 77 163 113L163 151Q161 190 120 198Q79 190 77 151Z",
  strong: "M75 115Q75 77 120 77Q165 77 165 115L160 166L146 190Q120 205 94 190L80 166Z",
};
const BACK_HAIR = {
  ponytail: "M147 83Q176 66 181 94L175 124Q190 170 165 231L151 214Q168 163 156 125Z",
  bob: "M77 99Q62 135 72 186L95 191L147 191L170 185Q178 136 164 99Z",
  curls: "M77 99Q57 114 66 137Q51 158 66 174Q55 196 78 205L99 182L148 193L174 176Q186 159 174 145Q185 119 165 98Z",
  long: "M74 107Q59 127 62 211L78 240L104 222L145 235L177 213Q175 151 166 106Z",
  waves: "M77 99Q57 114 66 137Q51 158 66 174Q55 196 78 205L99 182L148 193L174 176Q186 159 174 145Q185 119 165 98Z",
  braid: "M76 104Q65 144 77 197L97 210L159 202Q174 154 164 103Z",
  bun: "M103 80C77 67 83 45 103 43C126 28 149 42 150 62Q148 78 136 84Z",
};
const FRONT_HAIR = {
  ponytail: "M78 140Q66 97 82 79Q98 62 123 67Q163 60 167 105L159 140L151 110L152 92Q123 112 87 105Z",
  bob: "M75 143Q67 96 81 80Q121 60 159 82Q176 110 164 150L152 121L153 103L87 103L87 146Z",
  curls: "M77 133Q62 122 67 106Q59 88 77 80Q84 61 104 67Q119 53 135 66Q157 62 165 81Q180 91 169 111L161 135L151 108Q131 111 120 96Q106 113 86 110Z",
  mohawk: "M108 101L103 79L110 70L107 59L119 48L125 58L136 56L135 75L140 85L132 102Z",
  crop: "M78 133L74 109Q68 70 111 64Q157 59 168 96L162 135L153 110L148 95Q117 107 88 100Z",
  swept: "M76 142L69 108Q66 76 103 67Q148 54 164 81Q176 93 161 137L151 111L154 90Q134 111 87 119L83 140Z",
  waves: "M78 132Q54 114 69 96Q63 76 90 72Q103 51 129 65Q161 54 170 82Q186 103 161 135L151 108Q130 119 115 94Q104 112 86 110Z",
  long: "M76 151Q65 104 76 84Q90 62 120 66Q160 62 169 99L163 157L153 127L151 90Q132 94 120 78Q110 103 86 115L86 146Z",
  braid: "M78 140Q66 97 82 79Q98 62 123 67Q163 60 167 105L159 140L151 110L152 92Q123 112 87 105Z",
  bun: "M78 139Q68 94 83 81Q119 58 154 81Q173 96 161 140L153 113L150 94Q123 115 86 105Z",
};

function AvatarPortrait({ avatar, portrait, className = "", label = "Portrait du personnage", animated = false }) {
  const a = resolveAvatar(avatar, portrait);
  const uid = `av${useId().replace(/:/g, "")}`;
  const skin = avatarOption("skin", a.skin), hair = avatarOption("hairColor", a.hairColor);
  const cloth = avatarOption("cloth", a.cloth), bg = avatarOption("background", a.background);
  const eye = avatarOption("eyes", a.eyes).color;
  const paint = name => `url(#${uid}-${name})`;
  return <svg viewBox="0 0 240 320" width="240" height="320" className={`character-portrait avatar-portrait${animated ? " avatar-portrait--alive" : ""} ${className}`} role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id={`${uid}-ground`} x2="1" y2="1"><stop stopColor={bg.light} /><stop offset=".8" stopColor={bg.color} /></linearGradient>
      <linearGradient id={`${uid}-skin`} x2=".95" y2=".3"><stop stopColor={skin.light} /><stop offset=".45" stopColor={skin.color} /><stop offset="1" stopColor={skin.shadow} /></linearGradient>
      <linearGradient id={`${uid}-cloth`} x2="1" y2=".8"><stop stopColor={cloth.light} /><stop offset=".5" stopColor={cloth.color} /><stop offset="1" stopColor="#17221f" /></linearGradient>
      <linearGradient id={`${uid}-hair`} x2=".9" y2="1"><stop stopColor={hair.light} /><stop offset=".32" stopColor={hair.color} /><stop offset="1" stopColor="#1c2021" /></linearGradient>
      <linearGradient id={`${uid}-steel`} x2="1" y2=".3"><stop stopColor="#a8b8b2" /><stop offset=".36" stopColor="#657979" /><stop offset=".55" stopColor="#bdc6b6" /><stop offset="1" stopColor="#354e55" /></linearGradient>
      <linearGradient id={`${uid}-gold`} x2="1" y2="1"><stop stopColor="#f2d394" /><stop offset=".45" stopColor="#b99758" /><stop offset="1" stopColor="#77613e" /></linearGradient>
      <pattern id={`${uid}-mail`} width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 1q3.5 7 7 0M-3.5 4q3.5 7 7 0M3.5 4q3.5 7 7 0" fill="none" stroke="#b9c3b4" strokeOpacity=".38" strokeWidth=".8" /></pattern>
      <clipPath id={`${uid}-frame`}><rect x="1" y="1" width="238" height="318" rx="115" /></clipPath>
    </defs>
    <g clipPath={paint("frame")}>
      <path fill={paint("ground")} d="M0 0H240V320H0Z" />
      <AvatarScene scene={a.scene} color={bg.light} />
      <g fill="none" stroke="#e1cba1" opacity=".14" strokeWidth=".65">
        <circle cx="120" cy="125" r="91" /><circle cx="120" cy="125" r="96" /><path d="M120 16V52M120 199V260M14 125H52M188 125H225M45 50L69 75M172 178L200 207M45 199L69 176M173 73L200 48" />
        <path d="M29 260V126a91 91 0 0 1 182 0v134M23 265V126a97 97 0 0 1 194 0v139" />
      </g>
      <path d="M116 29l4-7 4 7-4 7Z" fill="#d5b97f" opacity=".65" />
      <g className="avatar-figure">
      {BACK_HAIR[a.hair] && <path d={BACK_HAIR[a.hair]} fill={paint("hair")} stroke={hair.color} strokeWidth="2" />}
      {/* Cloth silhouettes are drawn behind the neck, with separate construction for each garment. */}
      <path d="M9 323L18 257Q25 233 83 216L97 207H143L158 216Q216 230 223 257L236 323Z" fill={paint("cloth")} stroke="#202827" strokeWidth="2" />
      <path d="M101 181L99 215Q119 238 141 215L139 180" fill={paint("skin")} stroke={skin.shadow} strokeWidth="1.2" />
      <path d="M102 191Q120 211 139 190L140 201Q119 216 101 201Z" fill={skin.shadow} opacity=".42" />
      {a.outfit === "knight" ? <g stroke="#344b50" strokeWidth="1.2">
        <path d="M78 218L101 218L120 242L141 218L162 218L172 275L156 320H83L67 275Z" fill={paint("steel")} />
        <path d="M81 221L71 256L40 265L28 247Q41 226 81 221ZM159 221L169 256L201 265L212 247Q196 227 159 221Z" fill={paint("steel")} />
        <path d="M88 211L101 208Q120 228 139 208L152 211L145 235L120 247L95 235Z" fill="#334a4c" />
        <path d="M92 218L120 237L148 218M120 247V314M75 270Q120 288 165 270" fill="none" stroke="#d5c795" />
        <path d="M35 258L66 268L64 315H20ZM175 268L205 258L222 315H177Z" fill={paint("mail")} />
        {a.emblem === "none" && <path d="M107 265l13-10 13 10-13 22Z" fill="none" stroke="#c6b273" />}
        {[44,55,184,195].map(x => <circle key={x} cx={x} cy="249" r="1.8" fill="#d0bd87" />)}
      </g> : a.outfit === "noble" ? <g>
        <path d="M81 214L99 210L120 233L141 210L159 214L165 320H75Z" fill={cloth.color} stroke="#c1a477" strokeWidth="1.2" />
        <path d="M85 214L101 218L120 244L139 218L155 214L147 239L120 255L93 239Z" fill="#d4c6a9" stroke="#8a7b61" />
        <path d="M120 256V320M82 252V310M158 252V310" stroke="#b9a170" strokeWidth="2" />
        {[264,277,290,303].map(y => <g key={y}><circle cx="120" cy={y} r="2.3" fill={paint("gold")} /><path d={`M88 ${y}q7-7 13 0q-7 8-13 0M139 ${y}q7-7 13 0q-7 8-13 0`} fill="none" stroke="#c4ab70" strokeOpacity=".5" /></g>)}
      </g> : a.outfit === "scholar" ? <g>
        <path d="M86 210L102 208L120 224L138 208L153 210L146 320H94Z" fill="#cfc3a2" />
        <path d="M79 215L96 208L108 241L98 320H74ZM161 215L144 208L132 241L143 320H166Z" fill={cloth.color} stroke="#c2a673" strokeWidth="1.5" />
        <path d="M88 227L100 248L92 309M152 227L140 248L148 309" fill="none" stroke="#b99a61" strokeWidth="2" />
        <path d="M113 235L120 247L127 235M116 254H124M116 262H124" fill="none" stroke="#857456" />
      </g> : a.outfit === "ranger" ? <g>
        <path d="M82 211Q52 202 48 247L78 276L99 242L120 229L144 244L164 274L194 246Q186 204 155 211L143 218L120 231L98 218Z" fill={paint("cloth")} stroke="#8c976d" strokeWidth="1.1" />
        <path d="M91 245L139 320H163L106 242Z" fill="#66523a" stroke="#a58b5d" />
        <path d="M114 251l11 15-11 7-10-15Z" fill="none" stroke="#c5ac75" strokeWidth="2" />
        <path d="M101 230q15 18 29 1q-9-13-29-1Z" fill="#c4af75" stroke="#685d42" /><path d="M107 234l15-3" stroke="#554c36" />
      </g> : <g>
        <path d="M81 215L101 215L120 234L141 215L160 216L147 320H90Z" fill="#99876b" stroke="#514c3c" />
        <path d="M79 213L96 211L114 243L82 320H32L28 253ZM161 213L144 211L128 242L153 320H211L210 253Z" fill={paint("cloth")} stroke="#b3aa7b" strokeOpacity=".6" />
        <path d="M65 241L45 291M175 240L195 291M102 245L96 274M138 245L145 274" fill="none" stroke="#172b29" strokeOpacity=".6" strokeWidth="2" />
        <path d="M113 245l14 7m-14 3 14 7m-14 3 14 7" stroke="#473d31" strokeWidth="1.5" /><circle cx="83" cy="239" r="6" fill={paint("gold")} /><circle cx="83" cy="239" r="3" fill="none" stroke="#66583b" />
      </g>}
      <GarmentDetails a={a} cloth={cloth} paint={paint} />
      {/* Ears, face planes and fine engraved features. */}
      <path d={a.ears === "long" ? "M83 125L49 91Q57 152 85 155ZM157 125L191 91Q183 152 155 155Z" : a.ears === "pointed" ? "M83 125L61 108Q65 153 85 155ZM157 125L179 108Q175 153 155 155Z" : "M83 126Q67 116 72 140Q74 156 85 153ZM157 126Q173 116 168 140Q166 156 155 153Z"} fill={paint("skin")} stroke={skin.shadow} strokeWidth="1.2" />
      <path d="M76 132l7 12M164 132l-7 12" stroke={skin.shadow} fill="none" strokeWidth="1.4" />
      <path d={FACES[a.face]} fill={paint("skin")} stroke={skin.shadow} strokeWidth="1" />
      <path d="M144 102Q164 133 151 166L134 190L120 201L143 193L158 166L161 117Z" fill={skin.shadow} opacity=".25" />
      <path d="M87 140Q96 143 105 145L94 156L84 149M153 140Q144 143 135 145L146 157L156 149" fill={skin.shadow} opacity=".21" />
      <path d="M92 157Q100 154 106 156M133 156Q141 154 150 157M109 187Q120 191 131 186" fill="none" stroke={skin.light} strokeWidth="1.3" opacity=".7" />
      <FaceDetails avatar={a} skin={skin} hair={hair} eye={eye} />
      {a.mark === "freckles" && [91,96,102,138,144,149].map((x,i) => <g key={x} fill={skin.shadow} opacity=".6"><circle cx={x} cy={145+i%3*2} r=".8" /><circle cx={x+2} cy={150+i%2} r=".6" /></g>)}
      {a.mark === "scar" && <g fill="none"><path d="M145 113L140 127L146 149" stroke={skin.light} strokeWidth="2.7" /><path d="M145 113L140 127L146 149" stroke="#8f5d53" strokeWidth=".9" /></g>}
      {a.mark === "runes" && <path d="M148 145v16m-4-13 4-4 5 5m-8 9 7-6" stroke="#58756c" strokeWidth="1.5" fill="none" />}
      {a.beard === "stubble" && <g stroke={hair.color} opacity=".48" strokeWidth=".75">{Array.from({length:24},(_,i) => {const x=90+(i%12)*5.3,y=174+Math.floor(i/12)*9+Math.abs(5.5-i%12)*.7;return <path key={i} d={`M${x} ${y}l1.5 3`} />;})}</g>}
      {(a.beard === "full" || a.beard === "braided") && <g><path d="M85 154L98 170Q103 166 111 168L120 172L130 168Q139 167 143 171L155 154L152 181Q146 205 120 217Q94 204 88 182Z" fill={paint("hair")} stroke={hair.color} />
        <path d="M108 173Q120 179 133 173L129 183H112Z" fill={skin.shadow} />
        {[94,102,110,120,130,138,146].map(x => <path key={x} d={`M${x} 182q${(120-x)/3} 12 ${(120-x)/2} 21`} fill="none" stroke={hair.light} strokeOpacity=".48" strokeWidth=".8" />)}
        {a.beard === "braided" && <g><path d="M114 204q18 5 0 12q18 5 1 12l5 8 6-9q-17-7 0-12q-18-5-1-11" fill={hair.color} stroke={hair.light} strokeWidth="1" /><path d="M115 229h10" stroke="#c1a46b" strokeWidth="3" /></g>}
      </g>}
      {a.beard === "moustache" && <path d="M119 164Q108 156 99 172Q110 178 120 169Q130 179 143 171Q131 156 121 164Z" fill={paint("hair")} />}
      {FRONT_HAIR[a.hair] && <g><path d={FRONT_HAIR[a.hair]} fill={paint("hair")} stroke={hair.color} strokeWidth="1.2" />
        {[0,1,2,3,4].map(i => <path key={i} d={`M${84+i*14} ${84-i%2*4}Q${101+i*11} ${65+i*3} ${153-i*3} ${84+i*5}`} stroke={hair.light} strokeOpacity=".4" strokeWidth=".85" fill="none" />)}
        {a.hair === "braid" && <g transform="translate(12 0)"><path d="M159 145q15 9 0 16q17 8-1 16q16 8-1 16q15 8-2 17l-3 15-7-13q-13-9 0-18q-12-9 2-17q-13-8 2-16Z" fill={paint("hair")} stroke={hair.light} strokeWidth=".9" /><path d="M148 213l9 1" stroke="#ceb37b" strokeWidth="3" /></g>}
      </g>}
      {a.hair === "shaved" && <path d="M80 111Q79 78 120 77Q162 78 160 111" fill="none" stroke={hair.color} strokeWidth="2" opacity=".5" />}
      {a.accessory === "earring" && <ellipse cx="166" cy="151" rx="5" ry="7" stroke={paint("gold")} strokeWidth="2" fill="none" />}
      {a.accessory === "circlet" && !["crown", "wreath"].includes(a.headwear) && <g fill="none" stroke={paint("gold")} strokeWidth="2"><path d="M78 103Q120 119 162 103M82 99Q120 112 158 99" /><path d="M114 106l6-6 6 6-6 9Z" fill="#637f7b" /></g>}
      {a.accessory === "glasses" && <g fill="#d7dbbb" fillOpacity=".12" stroke="#ac986f" strokeWidth="1.5"><circle cx="98" cy="133" r="13" /><circle cx="142" cy="133" r="13" /><path d="M111 132q9-7 18 0M85 130l-7-4M155 130l7-4" fill="none" /></g>}
      {a.accessory === "pendant" && <g stroke={paint("gold")} strokeWidth="1.3"><path d="M99 214L120 258L141 214" fill="none" /><path d="M120 254l7 10-7 11-7-11Z" fill="#668e85" /></g>}
      <ExtraDetails a={a} skin={skin} hair={hair} paint={paint} />
      <Headwear a={a} cloth={cloth} paint={paint} />
      </g>
      <path d="M0 300Q120 323 240 300V321H0Z" fill="#131d20" opacity=".22" />
    </g>
    <rect x="3" y="3" width="234" height="314" rx="113" fill="none" stroke="#cfb582" strokeWidth=".8" opacity=".75" />
    <rect x="7" y="7" width="226" height="306" rx="109" fill="none" stroke="#cfb582" strokeWidth=".5" opacity=".32" />
  </svg>;
}
export default memo(AvatarPortrait);
