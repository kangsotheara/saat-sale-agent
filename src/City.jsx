// A shared riverside illustration. The silhouette and horizon change by market.
const range = n => Array.from({length:n},(_,i)=>i);

function Landmark({market}){
  if(market==="LA")return <g transform="translate(418 91)">
    <path d="M-67 106v-17h10V77h7l12-30 10 13L-12 35 0-52 12 35 28 60 38 47 50 77h7v12h10v17Z" fill="url(#tower)"/>
    <path d="m0-52 10 87 18 30L0 43Zm0 97 49 34H0Z" fill="#103b93"/>
    {range(9).map(i=><path key={i} d={`M${i*11-44} 80l4-16 4 16Z`} fill="#ffe292"/>)}
    <path stroke="#b7eaff" strokeWidth="2" d="M-54 83H54M-61 91H61M0-48v85"/>
  </g>
  if(market==="KH")return <g transform="translate(416 72)">
    <path d="M-65 118h130l-6-8H-59ZM-54 104H54l-7-8H-47ZM-38 89H38l-8-7H-30Z" fill="#1547ad"/>
    <path d="M-44 117V83H44v34M-33 89V72h66v17M-22 72V58h44v14" fill="url(#tower)"/>
    {[-31,-15,0,15,31].map((x,i)=><g key={i} transform={`translate(${x} ${Math.abs(x)*.8})`}>
      <path d="M-12 74v-9l6-9-3-5 6-11L0-35 4 40l6 11-4 5 6 9v9Z" fill={i===2?'#23489c':'#395494'}/>
      <path d="M0-35 2 43l6 8-6 5 8 12H0" fill="#ffcf76"/>
    </g>)}
    {range(9).map(i=><rect key={i} x={-42+i*10} y="102" width="4" height="14" fill="#0d2480"/>)}
  </g>
  return <>
    <g transform="translate(440 0)">
      <path d="M-24 195V96h5V72h7V50h6V28h7v27h7v21h8v29h6v90Z" fill="url(#tower)"/>
      <path d="M-2 193V28h4v28h6v20h8v29h6v88" fill="#103897"/>
      <path d="M-2 6v22h-5v22h-5v22h-7v24h-5v88M-3 28v143M-11 50v108M-18 74v90" stroke="#def8ff" fill="none" strokeWidth="1.4"/>
      <path d="M4 56v115M10 77v88M17 105v70" stroke="#55aaff" strokeWidth="1.5"/>
      {range(31).map(i=><path key={i} d={`M${i<6?-5:i<11?-10:i<17?-17:-22} ${32+4*i}H-3`} stroke="#d9f6ff" opacity={i%4===0?.95:.42}/>)}
      <circle cx="-2" cy="6" r="1.8" fill="#ffd3a2"/>
    </g>
    <g transform="translate(335 0)">
      <path d="M-13 190Q-19 150-6 80L6 73Q18 105 9 190Z" fill="url(#tower)"/>
      <path d="M6 73Q16 99 10 190H0V77Z" fill="#1046ba"/>
      {range(16).map(i=><path key={i} d={`M${-5-Math.min(i,7)} ${84+i*5}l18-3`} stroke="#7dccff"/>)}
      <path d="M-30 109q2-4 32-6l1 5-23 6Z" fill="#1640aa"/><path d="m-30 109 32-5" stroke="#fff6d9" strokeWidth="2"/>
    </g>
  </>
}
export function City({market}){
  return <svg className="city" viewBox="0 0 560 260" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
   <defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stopColor="#277dfd"/><stop offset=".33" stopColor="#67b8ff"/><stop offset=".69" stopColor="#ffcd99"/>
    </linearGradient>
    <radialGradient id="sun"><stop stopColor="#fffede"/><stop offset=".16" stopColor="#fff9ce"/><stop offset=".47" stopColor="#ffd5a6" stopOpacity=".75"/><stop offset="1" stopColor="#ffc198" stopOpacity="0"/></radialGradient>
    <linearGradient id="tower" x2=".32" y2="1"><stop stopColor="#a3edff"/><stop offset=".55" stopColor="#3484ec"/><stop offset="1" stopColor="#0a37a0"/></linearGradient>
    <linearGradient id="river" x2=".1" y2="1"><stop stopColor="#ffe1bf"/><stop offset=".22" stopColor="#64c7ff"/><stop offset=".75" stopColor="#2468e6"/><stop offset="1" stopColor="#123fcb"/></linearGradient>
    <linearGradient id="mist"><stop stopColor="#154de0"/><stop offset=".32" stopColor="#154de0" stopOpacity=".9"/><stop offset=".64" stopColor="#154de0" stopOpacity="0"/></linearGradient>
    <pattern id="windows" width="6" height="6" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="3" height="2" fill="#bee7ff" opacity=".5"/></pattern>
    <g id="cloud"><path d="M0 22Q10 18 29 20Q39 8 55 14Q73-10 94 11Q108 7 115 16Q141 14 150 23Z" fill="#eef8ff"/><path d="M11 28h70l-19 1H14Z" fill="#c2eaff"/></g>
   </defs>
   <rect width="560" height="260" fill="url(#sky)"/>
   <circle cx="386" cy="133" r="150" fill="url(#sun)"/><circle cx="386" cy="133" r="33" fill="#fffbe0"/>
   <use href="#cloud" transform="translate(236 46) scale(.82 .63)" opacity=".57"/>
   <use href="#cloud" transform="translate(469 29) scale(1 .9)" opacity=".61"/>
   <use href="#cloud" transform="translate(454 78) scale(.66 .48)" opacity=".68"/>
   <use href="#cloud" transform="translate(183 95)" opacity=".8"/>
   <path d="M45 185Q170 102 269 159Q369 143 426 170Q476 143 561 127V198H45" fill="#569aff" opacity=".45"/>
   {[0,1].map(layer=><g key={layer}>
    {range(32).map(i=>{
      const h=12+((i*31+layer*23)%41)+Math.cos(i*1.3)*12
      const x=135+i*14+layer*4
      const y=198-h-layer*8
      return <g key={i} opacity={layer?.9:.45}>
        <rect x={x} y={y} width={13+i%7} height={h+9} fill={layer ?['#2c72dc','#5695ee','#3467d6'][i%3]:'#2d74d8'}/>
        <rect x={x} y={y} width="5" height={h+9} fill="#bddfff" opacity=".5"/>
        <rect x={x+6} y={y+2} width={6+i%6} height={h} fill="url(#windows)"/>
      </g>
    })}
   </g>)}
   <Landmark market={market}/>
   {[[280,106,19],[300,136,22],[470,111,22],[490,75,25],[515,115,19],[538,96,27],[391,151,18],[369,142,14],[238,134,30]].map(([x,y,w])=><g key={x}>
     <rect x={x} y={y} width={w} height={196-y} fill="url(#tower)"/>
     <rect x={x} y={y} width={w*.6} height={196-y} fill="url(#windows)"/>
     <path d={`M${x} ${y}h${w}l-5-4h-4`} fill="#dbecff"/>
     <rect x={x+w*.64} y={y} width={w*.36} height={196-y} fill="#134ac0"/>
   </g>)}
   <rect y="199" width="560" height="61" fill="url(#river)"/>
   <path d="M0 197H560" stroke="#09298c" strokeWidth="8"/>
   {range(85).map(i=><rect key={i} x={210+(i*73)%350} y={203+(i*17)%58} width={4+(i*43)%37} height={i%3===0?1:2} opacity={i%4===1?.6:.3} fill={i%3===0?'#fffed7':'#1234a1'}/>)}
   {range(14).map(i=><path key={i} d={`M${352+(17*i)%42} ${203+i*4}h${21+i%7}`} stroke="#fff4c6" opacity={1-i*.065} strokeWidth="2"/>)}
   <g fill="none">
    {range(9).map(i=><path key={i} d={`M${295+i*10} 192 404 ${137+i*4} ${530-i*11} 184`} stroke="#bbe8ff" strokeWidth=".95"/>)}
    <path d="M392 202 404 133 414 203" stroke="#0639a4" strokeWidth="5"/>
    <path d="M393 194 404 132 415 201" stroke="#e0faff" strokeWidth="2"/>
    <path d="M235 179Q296 204 497 185L560 181" stroke="#112e8c" strokeWidth="5"/>
    <path d="M235 176Q296 201 497 182L560 178" stroke="#ffdc9e" strokeWidth="2.5"/>
    <path d="M364 202v-11M454 202v-14M518 202v-18" stroke="#102779" strokeWidth="5"/>
   </g>
   <path d="M407 260Q433 246 459 246Q462 236 474 241Q478 227 495 228Q502 224 508 225Q513 211 528 215Q538 202 560 202V260Z" fill="#144fc6"/>
   <path d="M443 260Q461 250 481 252Q486 241 500 242Q515 223 533 230Q550 212 560 220V260Z" fill="#102d8e"/>
   <path d="M231 260H0V200Q128 198 174 211Q251 215 279 230L327 245Z" fill="#1044b8"/>
   <g stroke="#153c95" strokeWidth="1.6" fill="none" strokeLinecap="round">
    <path d="M351 42q6-1 10 4 3-7 9-8M376 29q4 0 7 3 2-5 7-5M379 57q4-1 7 3 2-5 7-6"/>
   </g>
   <rect width="560" height="260" fill="url(#mist)"/>
  </svg>
}
