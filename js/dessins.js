// ───────── Dessins : linogravure générée, aucun fichier image ─────────
const ICO = {
  chouette: '<path d="M5 4c2 1 3 1.5 7 1.500S17 5 19 4c.6 5 1 9-1 13-1.300 2.600-3.500 4-6 4s-4.700-1.400-6-4C4 13 4.400 9 5 4Z"/><circle cx="8.900" cy="10" r="2.100"/><circle cx="15.100" cy="10" r="2.100"/><path d="M12 12v2M9.500 17c1.600 1 3.400 1 5 0"/>',
  cloche: '<path d="M12 3v2M6 17c1.500-2 1-5 1.700-8C8.300 6.500 10 5 12 5s3.700 1.500 4.300 4c.7 3 .2 6 1.700 8ZM4.500 17h15M10.500 20a1.700 1.700 0 0 0 3 0"/>',
  volet: '<path d="M4 4h16v16H4ZM12 4v16M6.500 8h3M6.500 12h3M6.500 16h3M14.500 8h3M14.500 12h3M14.500 16h3"/>',
  porte: '<path d="M6 21V6c0-2 3-3 6-3s6 1 6 3v15M3.500 21h17M10 3.300V21M14 3.300V21"/><circle cx="16" cy="13" r=".8" fill="currentColor"/>',
  branche: '<path d="M3 17l7-4M21 5l-7 5M10 13l1.500-3.500L13 13l1-3M7 14.700 5.500 10M17 8l1 5M5.500 10 4 9M18 13l1.600.8"/>',
  pas: '<path d="M8 3c2 0 3 2 2.800 4.500C10.600 9.800 10 11 8.200 11S5.500 9.500 5.300 7C5.100 4.600 6.200 3 8 3ZM6 13.500h4l-.4 2.200c-.4 1.300-2.700 1.300-3.100 0ZM16 8c1.800 0 2.900 1.600 2.700 4-.2 2.500-1.100 4-2.900 4S13.400 14.800 13.200 12.500C13 10 14 8 16 8ZM14 18.500h4l-.5 2c-.4 1.200-2.600 1.200-3 0Z"/>',
  corbeau: '<path d="M3 9.500 7 8c.5-2.300 2.200-3.500 4.200-3.500 2.400 0 3.800 1.700 4.300 4L21 19l-5-2-2.500 1.500C9.500 19 7 15.500 7 11ZM11 18.500V21M14 18v3"/><circle cx="10.500" cy="8" r=".7" fill="currentColor"/>',
  livre: '<path d="M12 6C10 4.500 7 4 3 4.500V19c4-.5 7 0 9 1.500 2-1.500 5-2 9-1.500V4.500C17 4 14 4.500 12 6ZM12 6v14.500"/>',
  eclair: '<path d="M7 11a4 4 0 0 1 .5-7.800 5 5 0 0 1 9.300 1.300A3.300 3.300 0 0 1 17 11M13 9l-4 6h4l-2 6 6-8h-4l2-4"/>',
  pluie: '<path d="M7 13a4 4 0 0 1 .5-8 5 5 0 0 1 9.300 1.300A3.400 3.400 0 0 1 17 13ZM8.500 16.500l-1 3M12.500 16.500l-1 3M16.500 16.500l-1 3"/>',
  averse: '<path d="M7 11a4 4 0 0 1 .5-8 5 5 0 0 1 9.300 1.300A3.400 3.400 0 0 1 17 11ZM7 14l-2.500 7M11 14l-2.500 7M15 14l-2.500 7M19 14l-2.500 7"/>',
  lune: '<path d="M15 3.500a9 9 0 1 0 5.500 13A8 8 0 0 1 15 3.500Z"/>',
  meute: '<path d="M2 20l1-8 3-3 .5-4L9 8l3-1-1.500 3.500L9 12l.5 8M12 20l.8-6 2.700-2.500.5-3.500 2.300 2.700L21.500 10l-1.500 3-1 1 .5 6"/>',
  loup: '<path d="M4 3l4.500 3.500h7L20 3l.5 8-3 4.500L14 21h-4l-3.500-5.500-3-4.500ZM8 11l2.500 1.500M16 11l-2.500 1.500M10.500 18h3"/>',
  griffe: '<path d="M6 3c0 6 .5 12 3 18M11.500 3c-.2 6 .3 11 2.500 16M17 3c-.2 5 .2 9 2 13.500"/>',
  foule: '<circle cx="12" cy="7.500" r="3"/><circle cx="5.500" cy="10" r="2.200"/><circle cx="18.500" cy="10" r="2.200"/><path d="M6.500 20c0-4.500 2-7 5.500-7s5.500 2.500 5.500 7M2 19c0-3 1-5 3.500-5M22 19c0-3-1-5-3.500-5"/>',
  fusil: '<path d="M2 9.500h15l1.500-1.500H22v3h-7l-1.500 1.500H10L7 18H2.500L5 12.500 2 11.500ZM10 12.500l.5 2.500h2"/>',
  brise: '<path d="M12 20C6 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-3 7-9 11ZM12 8l-2 3.500 3.500 2L11 17"/>',
  coeur: '<path d="M12 20C6 16 3 12.500 3 9a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-3 7-9 11Z"/>',
  tombe: '<path d="M6 21V9.500C6 6 8.500 3.500 12 3.500S18 6 18 9.500V21M3.500 21h17M12 8v6M9.700 10.300h4.600"/>',
  tambour: '<ellipse cx="12" cy="10" rx="8" ry="3"/><path d="M4 10v7c0 1.700 3.600 3 8 3s8-1.300 8-3v-7M4 12l4 7M12 13v7M20 12l-4 7M7 2.500l4 6M18 3l-4.500 5.500"/>',
  masque: '<path d="M2.500 8c3-1.500 6-1 9.500.5C15.500 7 18.500 6.500 21.500 8c0 5-2 8-5 8-2 0-3-2-4.500-2S9.500 16 7.500 16c-3 0-5-3-5-8ZM6 10.500c1.200-.5 2.500 0 3.300 1.200M18 10.500c-1.200-.5-2.500 0-3.300 1.200"/>',
  arc: '<path d="M6 3c8 1 14 7 15 15M6 3l15 15M3 21 14 10M3 21v-4M3 21h4M14 10h-3.500M14 10v3.500"/>',
  oeil: '<path d="M2 12c3-5 6.500-7 10-7s7 2 10 7c-3 5-6.500 7-10 7s-7-2-10-7Z"/><circle cx="12" cy="12" r="3.200"/><path d="M12 10.500v3"/>',
  fiole: '<path d="M9 3h6M10 3v6L5 18c-.7 1.500.2 3 2 3h10c1.800 0 2.700-1.500 2-3l-5-9V3M7.500 14.500h9"/><circle cx="11" cy="17.500" r=".8" fill="currentColor"/><circle cx="14" cy="16.500" r=".6" fill="currentColor"/>',
  natte: '<circle cx="12" cy="9" r="4.500"/><path d="M7.500 9C7 5 9 3 12 3s5 2 4.500 6M7.500 10l-2 3 1.500 2-1.500 2M16.500 10l2 3-1.500 2 1.500 2M8 21c0-3.500 1.500-5 4-5s4 1.500 4 5"/>',
  parole: '<path d="M4 4.500h16v11h-9L6.500 20v-4.500H4ZM8 8.500h8M8 11.500h5"/>',
  silence: '<path d="M4 9.500v5h3.500L13 19V5L7.500 9.500ZM16.500 9.500l5 5M21.500 9.500l-5 5"/>',
  cacher: '<path d="M3 3.500l18 17M9.500 6c.8-.2 1.600-.3 2.500-.3 3.500 0 7 2 10 6.800-1 1.600-2 2.900-3.200 3.900M6 7.500C4.500 8.800 3.200 10.500 2 12.500c3 4.800 6.500 6.800 10 6.800 1.400 0 2.700-.3 4-.9"/>',
  reglages: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',
  micro: '<path d="M9 5.500a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M8.500 21h7"/>',
  jouer: '<path d="M7 4l13 8-13 8Z"/>',
  haut: '<path d="M6 14.500l6-6 6 6"/>', bas: '<path d="M6 9.500l6 6 6-6"/>',
  aide: '<path d="M8.500 9a3.500 3.500 0 1 1 5.200 3C12.500 12.800 12 13.500 12 15"/><circle cx="12" cy="18.500" r=".9" fill="currentColor"/>',
  fermer: '<path d="M5.500 5.500l13 13M18.500 5.500l-13 13"/>',
  carte: '<path d="M9.500 3.500h10v15h-10Z"/><path d="M7 6.300 3.800 7.500l4.600 13 7.600-2.700"/><path d="M14.500 8.300l1.800 2.700-1.800 2.700-1.800-2.700Z"/>',
  crayon: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500-11 11ZM13.500 7l3.500 3.500"/>',
  plus: '<path d="M12 4.500v15M4.500 12h15"/>',
  tourner: '<path d="M4.500 12a7.500 7.500 0 0 1 13-5.100M19.500 12a7.500 7.500 0 0 1-13 5.100M17.500 3v4h-4M6.500 21v-4h4"/>',
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICO[n] || ''}</svg>`;

// tirage pseudo-aléatoire fixe : la gravure est la même à chaque ouverture
const des = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
// coups de gouge : fuseaux taillés dans le bois
function gouges(cx, cy, r1, r2, n, ep, r, a0 = 0, a1 = Math.PI * 2) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + r() * .7) / n, s = r1 + (r2 - r1) * r() * .55, l = (r2 - r1) * (.12 + r() * .3), e = s + l, m = (s + e) / 2, w = ep * (.5 + r());
    const p = (q, dx) => `${(cx + Math.cos(a) * q - Math.sin(a) * dx).toFixed(1)} ${(cy + Math.sin(a) * q + Math.cos(a) * dx).toFixed(1)}`;
    d += `M${p(s, 0)}L${p(m, w)}L${p(e, 0)}L${p(m, -w)}Z`;
  }
  return d;
}
const pin = (x, y, h) => { let d = `M${x} ${y - h}`; for (let i = 1; i <= 4; i++) { const w = h * .085 * i, yy = y - h + h * .23 * i; d += `L${(x + w).toFixed(1)} ${yy.toFixed(1)}L${(x + w * .45).toFixed(1)} ${(yy - h * .03).toFixed(1)}`; } d += `L${x + h * .03} ${y}L${x - h * .03} ${y}`; for (let i = 4; i >= 1; i--) { const w = h * .085 * i, yy = y - h + h * .23 * i; d += `L${(x - w * .45).toFixed(1)} ${(yy - h * .03).toFixed(1)}L${(x - w).toFixed(1)} ${yy.toFixed(1)}`; } return d + 'Z'; };
const maison = (x, y, l, h) => `M${x} ${y}V${y - h}L${x - l * .1} ${y - h}L${x + l * .5} ${y - h - l * .55}L${x + l * 1.1} ${y - h}H${x + l}V${y}Z`;
const LOUP = 'M20 96 18 82 10 71 7 82 0 94-1 78 3 62 11 50 22 45 40 44 50 37 55 28 46 24 58 18 64 13 70 11 84-6 90-4 86 6 94 4 88 15 80 24 80 40 77 54 74 74 77 96H67L65 76 58 67 40 69 33 75 34 86 32 96Z';
const loup = (x, y, k, cls = '') => `<path class="${cls}" transform="translate(${x} ${y}) scale(${k})" d="${LOUP}"/>`;
// la lune dit quelle nuit on joue : croissant, demie, gibbeuse, pleine
const phase = (x, y, r, n) => { const k = [-.55, 0, .55, 1][Math.min(4, n) - 1]; return `M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}A${Math.abs(k) * r} ${r} 0 0 ${k < 0 ? 0 : 1} ${x} ${y - r}Z`; };

function affiche() { // écran d'entrée
  const r = des(41), W = 400, H = 700, sol = 'M0 520C60 488 118 512 172 500S300 452 400 478V700H0Z';
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path fill="#8FA9BF" opacity=".34" d="${gouges(252, 330, 118, 420, 210, 1.1, r)}"/>
  <circle cx="252" cy="330" r="104" fill="#8FA9BF"/>
  <path fill="#0B0908" d="M0 452C70 428 150 440 214 426S330 418 400 440V700H0Z"/>
  ${loup(214, 340, .92)}
  <path fill="#8FA9BF" opacity=".3" d="${gouges(252, 900, 440, 474, 90, .9, r, -2.2, -.9)}"/>
  <path fill="#171210" d="${sol}"/><path fill="#171210" d="${[[14, 520, 118], [44, 520, 84], [352, 486, 128], [384, 486, 96], [318, 484, 74]].map(a => pin(...a)).join('')}"/>
  <path fill="#171210" d="${maison(92, 520, 44, 34)}${maison(146, 516, 36, 26)}M112 480V452H122V474Z"/>
  <path fill="#E0672F" d="M106 498h9v11h-9ZM160 499h7v8h-7Z"/>
  <path fill="#2C231E" d="${gouges(200, 1180, 480, 668, 330, 1.3, r, -2.02, -1.12)}"/>
  </svg>`;
}
function bandeau(scene, nuit) { // paysage en haut de l'écran pendant la partie
  const r = des(97), n = { nuit: 1, roles: 1, loups: 1 }[scene], jour = scene === 'matin' || scene === 'debat', x = 226, y = 54;
  return `<svg viewBox="0 0 400 150" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
  ${n ? `<path fill="#8FA9BF" opacity=".2" d="${gouges(x, y, 36, 190, 120, .7, r)}"/><circle cx="${x}" cy="${y}" r="27" fill="#1d2023"/><path fill="#8FA9BF" d="${phase(x, y, 27, nuit)}"/>` : ''}
  ${jour ? `<path fill="#9A8A76" opacity=".26" d="${gouges(300, 138, 30, 230, 130, .8, r, -Math.PI, 0)}"/><path fill="#9A8A76" opacity=".75" d="M274 138a26 26 0 0 1 52 0Z"/>` : ''}
  <path fill="#171210" d="M0 128C70 112 150 124 230 116S340 104 400 112V150H0Z"/>
  <path fill="#171210" d="${[[14, 126, 46], [30, 126, 30], [384, 116, 60], [366, 116, 42]].map(a => pin(...a)).join('')}${maison(256, 121, 24, 16)}${maison(286, 119, 17, 12)}${jour ? maison(170, 124, 22, 15) : ''}"/>
  ${scene === 'loups' ? loup(312, 72, .44, 'l') : ''}
  ${n || scene === 'veillee' ? '<path fill="#E0672F" opacity=".8" d="M264 108h5v6h-5Z"/>' : ''}
  ${scene === 'veillee' || scene === 'fin' ? `<path fill="#E0672F" opacity=".3" d="${gouges(326, 112, 20, 90, 60, .7, r, -Math.PI, 0)}"/><g class="feu"><path fill="#E0672F" d="M326 84c3 9 13 13 11 24-1 6-6 9-11 9s-11-3-11-10c0-5 4-7 5-12 2 2 3 3 3 5 3-4 4-9 3-16Z"/><path fill="#F0B57A" d="M326 101c2 4 5 6 4 10-.6 3-2.500 4-4.500 4s-4.500-1.500-4.500-5c0-3 4-4 5-9Z"/></g><path stroke="#2C231E" stroke-width="4" stroke-linecap="round" d="M312 119l28-5M312 114l28 6"/>` : ''}
  </svg>`;
}
