// ───────── Cartes : les dessins (linogravure, aucun fichier image) ─────────
const ART = (() => {
  const C = { L: '#8FA9BF', T: '#E9DCC6', B: '#E0672F', S: '#B0412F', N: '#0B0908', W: '#171210', R: '#2C231E', D: '#9A8A76' };
  const rayons = (seed, cx, cy, r1, r2, n, col = C.L, op = .3, ep = 1.1, a0, a1) => `<path fill="${col}" opacity="${op}" d="${gouges(cx, cy, r1, r2, n, ep, des(seed), a0, a1)}"/>`;
  const sol = (y, col = C.W) => `<path fill="${col}" d="M0 ${y}C40 ${y - 8} 80 ${y + 4} 120 ${y - 4}S176 ${y - 10} 200 ${y - 3}V280H0Z"/>`;
  const etoiles = (seed, n, h = 120) => { const r = des(seed); let d = ''; for (let i = 0; i < n; i++) { const x = 8 + r() * 184, y = 8 + r() * h, s = .8 + r() * 1.6; d += `M${x.toFixed(1)} ${(y - s).toFixed(1)}L${(x + s * .6).toFixed(1)} ${y.toFixed(1)}L${x.toFixed(1)} ${(y + s).toFixed(1)}L${(x - s * .6).toFixed(1)} ${y.toFixed(1)}Z`; } return `<path fill="${C.T}" opacity=".7" d="${d}"/>`; };
  // un habitant : cape, épaules, tête. (x, y) = les pieds
  const cape = (x, y, k, f = C.T) => `<path fill="${f}" transform="translate(${x} ${y}) scale(${k})" d="M-40 0-33-66C-31-90-20-100-11-102H11C20-100 31-90 33-66L40 0Z"/>`;
  const tete = (x, y, k, f = C.T) => `<circle fill="${f}" cx="${x}" cy="${y - 119 * k}" r="${15 * k}"/>`;
  const trait = (d, col = C.N, w = 2.4) => `<path fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const fiole = (x, y, k, col, glow) => `${glow ? rayons(glow, x, y - 18 * k, 14 * k, 44 * k, 40, col, .35, .8) : ''}<g transform="translate(${x} ${y}) scale(${k})"><path fill="${C.T}" d="M-6-46H6V-30C15-25 20-17 20-8 20 3 11 10 0 10S-20 3-20-8C-20-17-15-25-6-30Z"/><path fill="${col}" d="M-16-10C-10-6-5-12 0-9S10-6 16-10C17 0 10 6 0 6S-17 0-16-10Z"/><path fill="${C.R}" d="M-8-52H8V-46H-8Z"/></g>`;
  const coeur = (x, y, k, col) => `<path fill="${col}" transform="translate(${x} ${y}) scale(${k})" d="M0 18C-14 9-21 1-21-7A10.500 10.500 0 0 1 0-12 10.500 10.500 0 0 1 21-7C21 1 14 9 0 18Z"/>`;
  const svg = s => `<svg viewBox="0 0 200 280" aria-hidden="true">${s}</svg>`;

  const D = {
    villageois: () => svg(`${etoiles(3, 14, 90)}<path fill="${C.L}" d="${phase(150, 50, 15, 1)}"/>${rayons(11, 100, 150, 46, 150, 70, C.L, .16)}
      <path fill="${C.W}" d="${maison(10, 236, 34, 26)}${maison(150, 234, 38, 30)}${pin(186, 236, 64)}"/><path fill="${C.B}" d="M20 220h7v8h-7ZM163 216h8v9h-8Z"/>${sol(240)}
      ${cape(92, 252, .98)}${tete(92, 252, .98)}
      <path fill="${C.L}" d="M64 133C72 130 112 130 120 133 116 137 68 137 64 133ZM79 132 82 114C88 111 96 111 102 114L105 132Z"/>
      ${trait('M92 152V250M74 196H110')}${trait('M118 160C126 170 132 180 134 192', C.T, 7)}
      ${rayons(23, 140, 210, 12, 40, 34, C.B, .45, .8)}<path fill="${C.T}" d="M131 192h18v4h-18ZM133 196h14v22h-14ZM131 218h18v4h-18Z"/><path fill="${C.B}" d="M136 199h8v16h-8Z"/>`),

    loup: () => svg(`${etoiles(5, 16, 70)}${rayons(17, 104, 112, 66, 200, 140, C.L, .3)}<circle cx="104" cy="112" r="62" fill="${C.L}"/>
      <path fill="${C.N}" d="M0 210C50 196 130 204 200 196V280H0Z"/>${loup(46, 108, 1.08)}
      <path fill="${C.B}" d="M117 129l6-2-1 4Z"/>${sol(232)}<path fill="${C.W}" d="${pin(14, 234, 90)}${pin(36, 234, 60)}${pin(184, 230, 84)}"/>`),

    voyante: () => svg(`${etoiles(7, 18, 110)}${rayons(29, 100, 52, 22, 70, 50, C.L, .35, .8)}
      <path fill="none" stroke="${C.L}" stroke-width="3" d="M68 52C80 38 120 38 132 52 120 66 80 66 68 52Z"/><circle cx="100" cy="52" r="9" fill="${C.L}"/><circle cx="100" cy="52" r="3.500" fill="${C.N}"/>
      ${sol(246)}${cape(100, 256, 1)}
      <path fill="${C.T}" d="M100 96C112 108 126 118 126 140V156H74V140C74 118 88 108 100 96Z"/><path fill="${C.N}" d="M100 114C110 114 115 122 115 132V150H85V132C85 122 90 114 100 114Z"/>
      <path fill="${C.L}" d="M90 130l7 2-7 2ZM110 130l-7 2 7 2Z"/>
      ${trait('M100 160V254', C.N, 2.2)}${rayons(31, 100, 196, 18, 56, 60, C.L, .4, .9)}<circle cx="100" cy="196" r="19" fill="${C.L}"/><path fill="${C.T}" opacity=".8" d="M91 190a10 10 0 0 1 9-7v4a6 6 0 0 0-5 4Z"/>
      <path fill="${C.R}" d="M84 214h32l-4 8H88Z"/><path fill="${C.T}" d="M74 192c4-6 7-8 10-7l1 14c-4 2-8 0-11-7ZM126 192c-4-6-7-8-10-7l-1 14c4 2 8 0 11-7Z"/>`),

    sorciere: () => svg(`${etoiles(9, 14, 90)}<path fill="${C.L}" d="${phase(40, 44, 14, 2)}"/>${rayons(37, 100, 126, 40, 130, 70, C.L, .15)}
      ${sol(246)}${cape(100, 256, 1)}${tete(100, 256, 1)}
      <path fill="${C.T}" d="M62 128C74 122 126 122 138 128 128 134 72 134 62 128Z"/><path fill="${C.T}" d="M78 126 98 64C104 60 112 62 114 70L110 80 118 92 122 126Z"/><path fill="${C.B}" d="M82 118C90 115 112 115 120 118L121 124C112 121 90 121 81 124Z"/>
      ${trait('M100 155V254M86 104C92 108 108 108 114 104')}
      ${fiole(54, 238, .95, C.L, 41)}${fiole(148, 238, .95, C.S, 43)}`),

    chasseur: () => svg(`${etoiles(13, 12, 80)}${rayons(47, 100, 126, 40, 140, 70, C.L, .15)}<path fill="${C.W}" d="${pin(16, 244, 150)}${pin(46, 244, 96)}${pin(170, 244, 130)}${pin(194, 244, 84)}"/>
      ${sol(246)}${cape(100, 256, 1)}${tete(100, 256, 1)}
      <path fill="${C.T}" d="M80 132C80 116 120 116 120 132ZM78 132H134L130 138H80Z"/><path fill="${C.R}" d="M80 128H120V132H80Z"/>
      <path fill="${C.N}" d="M44 230 152 118 158 124 50 236Z"/><path fill="${C.T}" d="M48 226 150 120 154 124 52 230ZM40 222l18 16-10 10-16-14Z"/>
      ${trait('M100 155V254')}<path fill="${C.B}" d="M90 186h20v6H90Z"/>`),

    cupidon: () => svg(`${etoiles(19, 16, 260)}${rayons(53, 100, 140, 54, 160, 110, C.L, .2)}
      <path fill="none" stroke="${C.T}" stroke-width="9" stroke-linecap="round" d="M64 46C140 72 140 208 64 234"/>${trait('M64 46V234', C.T, 2)}
      <path fill="${C.T}" d="M60 136H150V144H60Z"/><path fill="${C.T}" d="M42 128 62 136 42 152 50 140Z"/>
      ${coeur(160, 138, 1.1, C.S)}<path fill="${C.T}" d="M144 128l14 4-2 4Z" opacity=".5"/>`),

    amoureux: () => svg(`${etoiles(23, 14, 80)}${rayons(59, 100, 72, 26, 110, 80, C.S, .35, .9)}${coeur(100, 70, 1.5, C.S)}
      ${sol(246)}${cape(62, 256, .82)}${tete(62, 256, .82)}${cape(138, 256, .82)}${tete(138, 256, .82)}
      ${trait('M62 172V254M138 172V254')}${trait('M86 170C94 184 106 184 114 170', C.T, 7)}`),

    fille: () => svg(`${etoiles(29, 10, 70)}${rayons(61, 70, 150, 40, 140, 70, C.L, .14)}
      ${sol(246)}${cape(78, 256, .78)}<circle cx="78" cy="148" r="20" fill="${C.T}"/>
      <path fill="${C.T}" d="M60 150C52 160 52 176 56 196L62 194C58 178 60 164 64 156ZM96 150C104 160 104 176 100 196L94 194C98 178 96 164 92 156Z"/><path fill="${C.B}" d="M52 192h10v6H52ZM94 192h10v6H94Z"/>
      <path fill="${C.N}" d="M58 142C62 128 94 128 98 142 90 136 66 136 58 142Z"/>
      <ellipse cx="72" cy="150" rx="5" ry="6" fill="${C.N}"/><circle cx="73" cy="151" r="2" fill="${C.B}"/>
      <path fill="${C.W}" d="M86 20H200V280H86Z"/><path fill="${C.R}" d="M86 20H92V280H86ZM108 60h30v36h-30ZM150 60h30v36h-30Z"/><path fill="${C.N}" d="M112 64h22v28h-22ZM154 64h22v28h-22Z"/>
      <path fill="${C.T}" d="M88 168c4-2 8-1 9 2l-1 9c-3 2-6 1-8-1Z"/>`),

    voleur: () => svg(`${etoiles(31, 14, 260)}${rayons(67, 100, 148, 60, 150, 100, C.L, .18)}
      <g transform="rotate(-16 80 180)"><path fill="${C.T}" d="M50 130h56v80H50Z"/><path fill="${C.R}" d="M56 136h44v68H56Z"/><path fill="${C.L}" d="M78 156l12 14-12 14-12-14Z"/></g>
      <g transform="rotate(14 124 180)"><path fill="${C.T}" d="M96 132h56v80H96Z"/><path fill="${C.R}" d="M102 138h44v68h-44Z"/>${coeur(124, 168, .6, C.S)}</g>
      <path fill="${C.T}" d="M24 76C52 62 76 66 100 78 124 66 148 62 176 76 176 104 162 120 140 120 122 120 114 108 100 108S78 120 60 120C38 120 24 104 24 76Z"/>
      <path fill="${C.N}" d="M46 86C56 82 70 84 78 94 70 102 54 102 46 86ZM154 86C144 82 130 84 122 94 130 102 146 102 154 86Z"/>
      <path fill="${C.T}" d="M176 78C186 70 194 74 196 82L178 88ZM24 78C14 70 6 74 4 82L22 88Z"/>`),

    capitaine: () => svg(`${etoiles(37, 14, 260)}${rayons(71, 100, 166, 52, 160, 120, C.B, .3)}
      <path fill="${C.S}" d="M72 30H96L104 120 88 134 80 120ZM128 30H104L96 120 112 134 120 120Z"/><path fill="${C.N}" d="M99 30h2v100h-2Z" opacity=".5"/>
      <circle cx="100" cy="168" r="46" fill="${C.T}"/><circle cx="100" cy="168" r="37" fill="${C.B}"/>
      <path fill="${C.T}" d="M100 140 108 160 130 160 112 173 119 194 100 181 81 194 88 173 70 160 92 160Z"/>`),

    // ── les signes ──
    reveil: () => svg(`${rayons(73, 100, 140, 58, 200, 150, C.L, .32)}
      <path fill="${C.T}" d="M18 140C46 96 72 80 100 80S154 96 182 140C154 184 128 200 100 200S46 184 18 140Z"/>
      <circle cx="100" cy="140" r="40" fill="${C.L}"/><circle cx="100" cy="140" r="17" fill="${C.N}"/><circle cx="92" cy="131" r="6" fill="${C.T}"/>`),

    dors: () => svg(`${etoiles(41, 22, 260)}<path fill="${C.L}" d="${phase(146, 62, 26, 1)}"/>
      <path fill="none" stroke="${C.T}" stroke-width="9" stroke-linecap="round" d="M24 146C60 186 140 186 176 146"/>
      ${trait('M48 170 38 190M78 182l-6 22M122 182l6 22M152 170l10 20', C.T, 6)}
      <path fill="${C.T}" d="M34 70h22v5L42 92h15v6H33v-5l14-17H34Z" opacity=".75"/><path fill="${C.T}" d="M62 40h15v4L67 56h11v4H61v-4l10-12H62Z" opacity=".5"/>`),

    qui: () => svg(`${rayons(79, 172, 140, 20, 120, 70, C.B, .35, .9, -.9, .9)}
      <path fill="${C.T}" d="M30 112C30 104 36 100 44 100H170C180 100 184 106 184 112S180 124 170 124H112C114 132 114 140 110 146 118 150 118 162 110 166 116 172 114 182 106 186 108 196 100 202 90 202H58C40 202 30 190 30 172Z"/>
      ${trait('M110 146H84M110 166H86M106 186H86M30 136 54 132', C.N, 3)}<path fill="${C.R}" d="M8 120h24v74H8Z"/>`),

    oui: () => svg(`${rayons(83, 100, 140, 70, 200, 140, C.L, .3)}<circle cx="100" cy="140" r="64" fill="${C.L}"/>
      <path fill="none" stroke="${C.N}" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" d="M66 142 90 166 136 112"/>`),

    non: () => svg(`${rayons(89, 100, 140, 70, 200, 140, C.S, .35)}<circle cx="100" cy="140" r="64" fill="${C.S}"/>
      <path fill="none" stroke="${C.T}" stroke-width="20" stroke-linecap="round" d="M74 114 126 166M126 114 74 166"/>`),

    victime: () => svg(`${etoiles(43, 12, 80)}<path fill="${C.L}" d="${phase(156, 50, 16, 3)}"/>${rayons(97, 100, 150, 64, 160, 90, C.L, .14)}
      ${sol(232)}<path fill="${C.T}" d="M60 236V116C60 86 78 70 100 70S140 86 140 116V236Z"/><path fill="${C.N}" d="M94 98h12v26h18v12h-18v40H94v-40H76v-12h18Z"/>
      <path fill="${C.W}" d="M40 236c6-8 12-8 18 0ZM142 236c6-10 14-10 20 0Z"/><path fill="${C.S}" d="M74 226c8-6 16-4 22 2-8 4-16 4-22-2Z"/>`),

    vie: () => svg(`${etoiles(47, 14, 260)}${fiole(100, 214, 2.3, C.L, 101)}${coeur(100, 82, 1.3, C.L)}`),

    mort: () => svg(`${etoiles(53, 14, 260)}${fiole(100, 214, 2.3, C.S, 103)}
      <g transform="translate(100 78)"><path fill="${C.T}" d="M-24 4C-28-18-14-30 0-30S28-18 24 4C22 12 16 14 14 22H-14C-16 14-22 12-24 4Z"/><circle cx="-10" cy="-4" r="7" fill="${C.N}"/><circle cx="10" cy="-4" r="7" fill="${C.N}"/><path fill="${C.N}" d="M0 4 4 12H-4Z"/><path fill="${C.T}" d="M-12 24H12V30H-12Z"/></g>`),
  };
  return { D, C };
})();
