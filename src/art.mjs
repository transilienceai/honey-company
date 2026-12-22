// Original vector landscapes. All coordinates are fixed or generated from a stable seed.
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function mark(fin) {
  const icon = fin ? `<path fill="#fa572d" d="M2 5h16L7 17H2zm0 16h6L22 5h12L9 33H2zm15 5 8-9 10 16H22z"/>` :
    `<g fill="#1e6850"><path d="M16 33C3 32 0 23 1 16c11 0 15 6 15 17M19 34c0-14 6-22 17-22-1 12-6 19-17 22"/><path fill="#78a74e" d="M17 21Q6 10 17 0q11 11 0 21"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 38 38" width="36" height="36" aria-hidden="true">${icon}</svg>`;
}
function coast(rand) {
  const boat = (x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="#fff8d9" d="M0-116V-14L-58-11Q-22-55 0-116M6-98L46-15 6-14Z"/><path fill="#163146" d="M2-119h2V0H2ZM-65-8H53L44 2H-52Z"/><path d="M-45 9h75m-46 6h35" stroke="#fff0cf" stroke-width="3"/></g>`;
  return `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#fe592d"/><stop offset="1" stop-color="#ffca80"/></linearGradient>
    <linearGradient id="sea" x2="0" y2="1"><stop stop-color="#fb6634"/><stop offset="1" stop-color="#ffab6b"/></linearGradient>
    <rect width="660" height="300" fill="url(#sky)"/>
    <circle cx="262" cy="192" r="109" fill="#ffedba"/>
    <path fill="#fff0c4" opacity=".64" d="M-50 128H192L30 133Z M420 91H594L395 97Z M6 83H93L-12 86Z M254 221H512L290 225Z"/>
    <path fill="#e36138" d="M0 257l95-26 28 7 48-5 48 15 58 5 52 11 99-36 120 6 112-54V300H0"/>
    <path fill="#ac4733" d="m0 251 58 14 40-2 55 12 49 3 48 15H0zm288 38 63-17 36 4 68-30 165-30 40-31v116H271Z"/>
    <rect y="290" width="660" height="220" fill="url(#sea)"/>
    ${repeat(125,()=>{const y=rand()*218, x=262+(rand()-.5)*(210-y*.45);return `<rect x="${x|0}" y="${290+(y|0)}" width="${4+rand()*41|0}" height="${1+rand()*3|0}" rx="2" fill="#ffe7a0" opacity=".8"/>`})}
    ${repeat(58,()=>`<path stroke="#9f3522" stroke-width="1.4" opacity=".35" d="M${rand()*660|0} ${rand()*195+301|0}h${6+rand()*75|0}"/>`)}
    <path fill="#233d50" d="m367 320 50-21 21-30 42-7 32-20 75-2 40-15 33-10v130Z"/>
    <g transform="translate(500 244)">
      <path fill="#ffefc6" d="m-17-121-12 133 58-9-12-124Z"/>
      <path fill="#de4224" d="M-21-84h42l3 32h-48Z"/>
      <path fill="#1b3244" d="M-26-127h52v8h-52Zm4-29h44v29h-44Zm-6 0 28-18 28 18Zm26-26h4v14h-4Zm-2 163h8V6h-8Zm0-88h8v11h-8Z"/>
      <path fill="#fff7c9" d="M-17-151h9v19h-9Zm13 0h9v19h-9Zm13 0h9v19H9Z"/>
      <path fill="#8d4938" opacity=".33" d="m6-119 10 124 13-2-12-122Z"/>
      <path fill="#fff1cd" d="M29 2v-27h53V3Z"/><path fill="#172e40" d="M24-25 37-41h39l12 16Zm14 5h10v14H38Zm22 0h10v14H60Z"/>
    </g>
    <path fill="#112c3c" d="m660 224-35 10-64 3-28-6-64 14-21 38-30 5-19 26-54 12 96 9 51 26 68 9 43 23 57 6Z"/>
    <path fill="#844335" d="m471 250 42-11-27 17-38 53Z M548 250l68-12-71 29-14 54-30-9Z M398 318l30-26 21-3Z"/>
    ${boat(173,383,.87)}${boat(326,326,.32)}
    <path fill="#122b3c" d="m0 390 41 29 68 15 52 32 77 12 47 32H0ZM660 387l-60 6-41 31-57 18-27 27-83 10-47 31h315Z"/>
    <g stroke="#163146" fill="none" stroke-width="3.5" stroke-linecap="round">${[[99,173,1],[150,149,.66],[62,142,.55],[388,111,.72],[416,89,.46]].map(([x,y,s])=>`<path transform="translate(${x} ${y}) scale(${s})" d="M-17-5Q-5-5 0 3Q6-6 19-7"/>`).join('')}</g>`;
}
function meadow(rand) {
  const tree=(x,y,s,color)=>`<g transform="translate(${x} ${y}) scale(${s})" fill="${color}"><path d="M-3 0v-48h6V0ZM0-119Q37-76 26-32Q16-12 0-18Q-43-17-31-65Q-18-104 0-119Z"/></g>`;
  const frond=(x,y,angle,scale,color)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" fill="${color}"><path d="M-3 0Q-5-123 0-235Q2-141 3 0Z"/>${repeat(10,i=>`<g transform="translate(0 ${-23-i*20}) scale(${1.2-i*.08})"><path d="M0 0Q-42-2-52-37Q-18-37 0 0M0-9Q48-15 51-49Q21-44 0-9Z"/></g>`)}<path d="M0-211Q-14-238 0-253Q13-233 0-211Z"/></g>`;
  return `<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#a7d9d1"/><stop offset="1" stop-color="#f3eed2"/></linearGradient>
    <rect width="660" height="510" fill="url(#sky)"/>
    <circle fill="#ffefb6" cx="413" cy="131" r="81"/>
    <path fill="#fff6da" d="M-5 127q18-21 56-20 32-74 110-29 33-6 59 28 40-2 65 21ZM456 91q18-17 44-14 29-53 77-13 23-2 57 27Z"/>
    <path fill="#88b7a3" d="M0 260Q116 106 245 189T450 176T660 164V510H0"/>
    <path fill="#528e7b" d="M0 148Q94 146 187 221T437 221T660 197V510H0"/>
    <path fill="#d0dc87" d="M0 328Q174 254 304 260Q429 263 660 210V510H0"/>
    ${repeat(17,i=>tree(i*15+36,290+rand()*10,.25+rand()*.6,'#276855'))}
    ${repeat(9,i=>tree(i*18+486,252+rand()*12,.2+rand()*.65,'#387d62'))}
    <path fill="#94bc64" d="M0 266Q129 277 341 327Q387 337 660 261V510H0Z"/>
    <path fill="#5a9c59" d="M0 391Q223 385 441 304Q611 252 660 249V510H0"/>
    <path fill="#fce6a2" d="M403 260C85 299 584 289 354 354C210 399 238 449 451 510H257C74 422 223 374 322 347C555 294 69 287 403 260Z"/>
    <path fill="#24684b" d="M0 291Q82 284 244 411L146 510H0ZM660 304Q486 313 374 443L547 510H660Z"/>
    ${frond(84,474,-19,.98,'#123f37')}${frond(127,472,28,.72,'#88b75e')}${frond(610,458,-17,1.04,'#154c41')}${frond(521,499,-35,.65,'#92b75b')}${frond(575,507,32,.97,'#123e35')}
    <path fill="#0e483b" d="M-10 390Q193 393 292 510H-10ZM676 361Q487 389 414 510H676Z"/>
    ${repeat(25,i=>{const x=i%2?rand()*192:660-rand()*184;const y=rand()*96+356+Math.min(x,660-x)*.26;return `<g transform="translate(${x|0} ${y|0}) scale(${.5+rand()})"><path d="M0 0q7 35 0 72" fill="none" stroke="#91b36e" stroke-width="2"/>${repeat(5,j=>`<ellipse cy="-7" rx="4" ry="7" fill="${i%3?'#ffefd4':'#fda874'}" transform="rotate(${j*72})"/>`)}<circle r="4" fill="#e39533"/></g>`})}`;
}
export function scene(fin) {
  let seed=137;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  return `<svg viewBox="0 0 660 510" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="scene">
  <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/></filter>
  ${fin?coast(rand):meadow(rand)}<rect width="660" height="510" filter="url(#paper)" opacity=".15"/></svg>`;
}
