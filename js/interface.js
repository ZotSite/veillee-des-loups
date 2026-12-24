// ───────── Interface ─────────
const $ = id => document.getElementById(id);
const net = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const UI = { souffleur: true, essaiEnCours: 0 };

// ── Entrée ──
$('entree').insertAdjacentHTML('afterbegin', affiche());
const sauvee = Stockage.lire('partie', null);
if (sauvee?.e !== undefined || !sauvee?.scene) Stockage.effacer('partie');
else { $('reprendre').hidden = false; $('reprendre').textContent = `Reprendre la veillée, nuit ${sauvee.nuit}`; $('allumer').textContent = 'Nouvelle partie'; $('allumer').className = 'second taille'; }
Object.assign(Moteur.reglages, Stockage.lire('reglages', {})); UI.souffleur = Stockage.lire('souffleur', true);

async function allumer(suite) {
  const e = $('etatEntree'); $('allumer').disabled = $('reprendre').disabled = true;
  try {
    await Moteur.allumer(p => { e.textContent = `Le feu prend… ${Math.round(p * 100)} %`; });
    await MesSons.charger(); surveiller(); veille(); $('entree').hidden = true; suite();
  } catch (x) { console.error(x); e.textContent = 'Le son n’a pas pu démarrer. Recharge la page, ou essaie avec Chrome ou Safari.'; $('allumer').disabled = $('reprendre').disabled = false; }
}
$('allumer').onclick = () => allumer(preparer);
$('reprendre').onclick = () => allumer(() => { Partie.e = sauvee; Partie.pousser(); Moteur.majFond(3); jouer(); });

// ── Veille de l'écran, reprise du son ──
let verrou = null;
async function veille() { try { verrou = await navigator.wakeLock?.request('screen'); UI.veille = !!verrou; } catch { UI.veille = false; } }
function surveiller() {
  if (surveiller.fait) return; surveiller.fait = 1; const c = Moteur.ctx;
  const voir = () => { $('reveil').hidden = c.state === 'running'; };
  c.onstatechange = () => { if (!document.hidden) voir(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; c.resume().catch(() => {}); veille(); setTimeout(voir, 500); });
  $('reveil').onclick = () => c.resume().then(voir);
}

// ── Préparation ──
let prep = Stockage.lire('roles', null) || { roles: { loups: true, voyante: true, sorciere: true, chasseur: true, cupidon: true }, ordre: Object.keys(ROLES) };
function preparer() {
  $('jeu').hidden = true; $('preparation').hidden = false; window.scrollTo(0, 0); listerRoles($('roles'));
}
function listerRoles(boite) {
  const l = prep.ordre.filter(r => r !== 'amoureux');
  boite.innerHTML = l.map((r, i) => `<div class="role"><button class="choix taille" data-role="${r}" aria-pressed="${!!prep.roles[r]}">${ico(ROLES[r].ico)}${ROLES[r].nom}<i>${ROLES[r].toujours ? 'toujours là' : prep.roles[r] ? 'dans la partie' : ''}</i></button><button class="dep" data-monte="${r}" aria-label="Appeler ${ROLES[r].nom} plus tôt" ${i ? '' : 'disabled'}>${ico('haut')}</button><button class="dep" data-descend="${r}" aria-label="Appeler ${ROLES[r].nom} plus tard" ${i < l.length - 1 ? '' : 'disabled'}>${ico('bas')}</button></div>`).join('');
  boite.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return; const { role, monte, descend } = b.dataset;
    if (role && !ROLES[role].toujours) prep.roles[role] = !prep.roles[role];
    if (monte || descend) { const r = monte || descend, i = l.indexOf(r), j = i + (monte ? -1 : 1); [l[i], l[j]] = [l[j], l[i]]; l.splice(l.indexOf('cupidon') + 1, 0, 'amoureux'); prep.ordre = l; }
    Stockage.ecrire('roles', prep); listerRoles(boite);
    if (Partie.e && !$('jeu').hidden) { Partie.e.roles = { ...prep.roles }; Partie.e.ordre = [...prep.ordre]; Partie.sauver(); dessiner(); }
    boite.querySelector(`[data-${role ? 'role' : monte ? 'monte' : 'descend'}="${role || monte || descend}"]`)?.focus({ preventScroll: true });
  };
}
$('essai').onclick = () => {
  const t = Moteur.ctx.currentTime; Moteur.jouer('sfx_chouette', { quand: t + .1, dist: .2 }); Moteur.jouer('sfx_tonnerre', { quand: t + 3, dist: .4, duree: 5 }); Moteur.jouer('sfx_cloche', { quand: t + 7.5 });
  $('essai').disabled = true; $('essai').textContent = 'Chouette, tonnerre, puis cloche : tu les entends bien ?';
  setTimeout(() => { $('essai').disabled = false; $('essai').textContent = 'Tester encore'; }, 12000);
};
$('commencer').onclick = () => { Partie.repetition = false; Partie.neuve({ ...prep.roles }, [...prep.ordre]); Partie.pousser(); Partie.sauver(); Moteur.majFond(); jouer(); };
$('repeter').onclick = () => { Partie.repetition = true; Partie.neuve({ loups: true, voyante: true, sorciere: true, chasseur: true }, Object.keys(ROLES)); Partie.pousser(); Moteur.majFond(); Repetition.i = 0; jouer(); };
$('versMiens').onclick = () => ouvrirMiens();
function jouer() { $('preparation').hidden = true; $('jeu').hidden = false; dessiner(); }

// ── Répétition guidée ──
const Repetition = {
  i: 0,
  etapes: [
    ['nuit', 'Raconte ta première phrase, puis touche « La nuit tombe ».'],
    ['pad:Chouette', 'Bien. Fais hululer la chouette.'],
    ['tension', 'Monte la tension avec le pouce, et écoute.'],
    ['roles', 'Passe à la suite pour appeler les rôles.'],
    ['pad:Voyante', 'Appelle la Voyante. Son appel est le même toutes les nuits, même si elle est morte.'],
    ['loups', 'Réveille les loups.'],
    ['noter', 'Ils désignent leur victime. Note « 1 » mort : tu n’entends rien, et c’est voulu.'],
    ['roles', 'Rendors les loups, il reste la Sorcière.'],
    ['matin', 'Elle ne fait rien. Fais lever le jour.'],
    ['suspense', 'Lance le suspense. Parle, il dure aussi longtemps que toi.'],
    ['reveler', 'Quand tu es prêt, révèle.'],
    ['debat', 'Laisse la cloche mourir, puis ouvre le débat.'],
    ['parole', 'Le village fait du bruit ? « Je parle » baisse l’ambiance.'],
    ['pad:Tambour (tenir)', 'Pour le vote, garde le doigt sur le tambour, puis lâche.'],
    ['pad:Loup éliminé', 'C’était un loup ! Lance « Loup éliminé ».'],
    ['silence', 'Dernière chose, la plus forte : le silence.'],
    ['fini', 'Tu sais tout. Rallume le son, puis va dans les réglages pour finir la répétition.'],
  ],
  signal(n) { if (Partie.repetition && this.etapes[this.i][0] === n) { this.i++; majSouffle(); } },
};

// ── Écran de jeu ──
let lignesVues = {};
function majSouffle() {
  const p = $('souffle'), e = Partie.e; p.classList.toggle('guide', Partie.repetition);
  if (Partie.repetition) { p.hidden = false; p.textContent = Repetition.etapes[Repetition.i][1]; return; }
  p.hidden = !UI.souffleur; const k = e.scene === 'matin' && e.aube ? (e.aube === 'deuil' ? 'matinMort' : 'matinRien') : e.scene, l = SOUFFLEUR[k];
  const deja = lignesVues[k] ||= []; if (deja.length >= l.length) deja.splice(0, deja.length - 1);
  const reste = l.filter(x => !deja.includes(x)), x = reste[Math.floor(Math.random() * reste.length)]; deja.push(x); p.textContent = x;
}
function dessiner() {
  const e = Partie.e, suite = Partie.suite();
  $('paysage').innerHTML = bandeau(e.scene, e.nuit);
  $('nuit').textContent = e.scene === 'veillee' ? (Partie.repetition ? 'Répétition' : '') : `Nuit ${e.nuit}`;
  $('scene').textContent = SCENES[e.scene].nom;
  $('rail').innerHTML = ORDRE.map(s => `<button data-s="${s}" ${s === e.scene ? 'aria-current="step"' : ''} class="${s === suite ? 'suite' : ''}">${SCENES[s].court}</button>`).join('');
  majSouffle(); majPads(); majMatin(); majAction(); majTension(); majReflexes();
}
let padsCourants = [];
function majPads() {
  const e = Partie.e; actifs.clear();
  const appels = e.scene === 'roles' ? Partie.rolesDeNuit().map(r => ({ nom: ROLES[r].nom, ico: ROLES[r].ico, son: ROLES[r].son, role: r })) : [];
  padsCourants = [...appels, ...Disposition.pads(e.scene, e.roles, Partie.repetition)];
  $('pads').className = padsCourants.length > 6 ? 'trois' : '';
  $('pads').innerHTML = padsCourants.length ? padsCourants.map((p, i) => `<button class="pad taille ${p.sang ? 'sang' : ''} ${p.role && e.appeles[p.role] ? 'appele' : ''}" data-i="${i}">${ico(p.ico)}<span>${net(p.nom)}</span></button>`).join('') : `<p class="vide">${e.scene === 'roles' ? 'Aucun rôle à appeler cette nuit. Passe directement aux loups.' : 'Aucun son dans cette scène. Ajoutes-en avec la note de musique, en haut.'}</p>`;
}
function majMatin() {
  const e = Partie.e, z = $('matin'); z.hidden = !['roles', 'loups', 'matin'].includes(e.scene);
  if (!z.hidden) z.innerHTML = `<span>Morts au matin</span>${[0, 1, 2, 3].map(n => `<button data-m="${n}" aria-pressed="${e.matin.morts === n}">${n}</button>`).join('')}`;
}
const ACTIONS = { nuit: 'La nuit tombe', roles: 'Appeler les rôles', loups: 'Réveiller les loups', matin: 'Le jour se lève', debat: 'Ouvrir le débat' };
function majAction() {
  const e = Partie.e, suite = Partie.suite(), a = $('action'), m = e.matin;
  if (e.scene === 'matin' && !m.fini) a.innerHTML = `<button class="second taille" data-a="suspense" aria-pressed="${!!Moteur.suspense}">Suspense</button><button class="plein taille" data-a="reveler" ${m.morts == null ? 'disabled' : ''}>${m.morts == null ? 'Note d’abord les morts de la nuit' : 'Révéler'}</button>`;
  else if (e.scene === 'fin') a.innerHTML = '<button class="second taille" data-a="neuve">Nouvelle veillée</button>';
  else a.innerHTML = `<button class="plein taille" data-a="suite">${e.scene === 'debat' ? 'Nuit suivante' : e.scene === 'loups' && suite === 'roles' ? 'Rendormir les loups' : ACTIONS[suite]}</button>`;
  $('mReveler').hidden = !(e.scene === 'matin' && !m.fini && m.morts != null);
}
function majTension() { const t = $('tension'); t.value = Partie.e.tension; t.style.setProperty('--v', Partie.e.tension + '%'); }
function majReflexes() {
  $('reflexes').innerHTML = `<button class="taille" data-r="parole" aria-pressed="${Moteur.parle}">${ico('parole')}Je parle</button><button class="taille" data-r="silence" aria-pressed="${Moteur.silence}">${ico('silence')}Silence</button><button class="taille" data-r="chouette" aria-label="Chouette">${ico('chouette')}</button><button class="taille" data-r="loup" aria-label="Hurlement de loup">${ico('loup')}</button><button class="taille" data-r="tonnerre" aria-label="Tonnerre">${ico('eclair')}</button><button class="taille" data-r="pluie" aria-pressed="${!!Moteur.etat.pluie}" aria-label="Pluie : ${['arrêtée', 'fine', 'averse'][Moteur.etat.pluie]}">${ico(Moteur.etat.pluie === 2 ? 'averse' : 'pluie')}</button>`;
  $('mSilence').textContent = Moteur.silence ? 'Rallumer le son' : 'Silence';
}

// ── Gestes : le son part dès que le doigt touche ──
function toucher(zone, sel, fn) {
  zone.addEventListener('pointerdown', ev => { const b = ev.target.closest(sel); if (b && !b.disabled && ev.button === 0) { fn(b, ev); } });
  zone.addEventListener('click', ev => { if (ev.detail === 0) { const b = ev.target.closest(sel); if (b && !b.disabled) fn(b, ev); } }); // clavier et lecteurs d'écran
  zone.addEventListener('contextmenu', ev => ev.preventDefault());
}
const actifs = new Map(); // pad → { arreter, minuterie }
function eteindre(b) { const a = actifs.get(b); if (a) { clearTimeout(a.id); actifs.delete(b); } b.classList.remove('joue', 'tenu'); }
function montrer(b, duree, arreter) { eteindre(b); void b.offsetWidth; b.style.setProperty('--d', duree + 's'); b.classList.add('joue'); actifs.set(b, { arreter, id: setTimeout(() => eteindre(b), duree * 1000) }); }

toucher($('pads'), '.pad', (b, ev) => {
  const p = padsCourants[b.dataset.i], M = Moteur;
  if (p.tenu) return tenirTambour(b, p, ev);
  if (p.long) return appuiLong(b, p, ev);
  if (actifs.has(b)) { if (!p.role && SONS[p.son]?.fixe !== 1) { actifs.get(b).arreter(); eteindre(b); } return; }
  lancer(b, p);
});
function lancer(b, p) {
  const M = Moteur;
  if (p.seq) { const r = Partie.seq(p.seq); if (r.bascule !== undefined) b.classList.toggle('tenu', r.bascule); else montrer(b, r.duree, r.arreter); }
  else {
    const x = M.jouer(p.son, { ...(p.son === 'sfx_chouette' ? { dist: .3 } : {}), ...p.opt }); if (!x) return;
    montrer(b, x.fin - M.ctx.currentTime, () => x.arreter());
    if (p.role) { Partie.e.appeles[p.role] = 1; b.classList.add('appele'); Partie.sauver(); }
  }
  Repetition.signal('pad:' + p.nom);
}
function fini(b, fn) { const f = () => { removeEventListener('pointerup', f); removeEventListener('pointercancel', f); fn(); }; addEventListener('pointerup', f); addEventListener('pointercancel', f); }
function tenirTambour(b, p, ev) {
  if (b.classList.contains('tenu')) return; const x = Moteur.tambour(); b.classList.add('tenu');
  const lacher = () => { if (x.fin) x.arreter(); b.classList.remove('tenu'); Moteur.jouer('sfx_tambour_fin'); Repetition.signal('pad:' + p.nom); };
  if (ev.type === 'click') setTimeout(lacher, 3000); else fini(b, lacher);
}
function appuiLong(b, p, ev) {
  if (actifs.has(b)) { actifs.get(b).arreter(); return eteindre(b); }
  if (ev.type === 'click') return lancer(b, p);
  b.classList.add('appui'); const id = setTimeout(() => { b.classList.remove('appui'); lancer(b, p); }, 800);
  fini(b, () => { clearTimeout(id); b.classList.remove('appui'); });
}
toucher($('matin'), 'button', b => { Partie.noter(+b.dataset.m); majMatin(); majAction(); if (Partie.e.matin.morts != null) Repetition.signal('noter'); });

function aller(s) { if (s === 'nuit' && Partie.e.scene === 'debat') Partie.nuitSuivante(); else Partie.aller(s); dessiner(); Repetition.signal(s); }
$('rail').onclick = ev => { const b = ev.target.closest('button'); if (b) aller(b.dataset.s); };
$('action').addEventListener('click', ev => {
  const a = ev.target.closest('button')?.dataset.a;
  if (a === 'suite') aller(Partie.suite());
  if (a === 'suspense') { Partie.suspense(); majAction(); majReflexes(); Repetition.signal('suspense'); }
  if (a === 'reveler') reveler();
  if (a === 'neuve') { Partie.quitterEffets(); Moteur.toutArreter(); Stockage.effacer('partie'); preparer(); }
});
function reveler() { if (Partie.reveler() == null) return; majAction(); majMatin(); if (Partie.e.matin.fini) setTimeout(majSouffle, 1500); Repetition.signal('reveler'); }
$('tension').addEventListener('input', ev => { Partie.reglerTension(+ev.target.value); majTension(); if (+ev.target.value > 55) Repetition.signal('tension'); });

function reflexe(r) {
  const M = Moteur;
  if (r === 'chouette') M.jouer('sfx_chouette', { dist: .3 });
  if (r === 'loup') M.jouer('sfx_hurlement', { dist: M.nuit().loin });
  if (r === 'tonnerre') M.jouer('sfx_tonnerre', { dist: .1 });
  if (r === 'pluie') { const muet = M.silence; if (muet) reflexe('silence'); if (!muet || !M.etat.pluie) Partie.pleuvoir(); majReflexes(); }
  if (r === 'parole') { M.basculerParole(); majReflexes(); }
  if (r === 'silence') { M.basculerSilence(); [...actifs.keys()].forEach(eteindre); document.querySelectorAll('.pad.tenu').forEach(b => b.classList.remove('tenu')); M.rumeur = false; majReflexes(); majAction(); }
  Repetition.signal(r);
}
toucher($('reflexes'), 'button', b => reflexe(b.dataset.r));

// ── Écran masqué ──
$('ouvrirMiens').innerHTML = ico('note'); $('masquer').innerHTML = ico('cacher'); $('ouvrirReglages').innerHTML = ico('reglages');
$('masquer').onclick = () => { $('masque').hidden = false; };
toucher($('masque'), 'button', b => { if (b.id === 'mReveler') reveler(); else if (b.id === 'mCartes') Cartes.ouvrir(); else reflexe(b.dataset.r); });
$('masque').addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; const id = setTimeout(() => { $('masque').hidden = true; }, 700); fini(null, () => clearTimeout(id)); });

// ── Feuilles ──
const tete = (id, t) => `<div class="tete"><h2 id="${id}">${t}</h2><button data-fermer aria-label="Fermer">${ico('fermer')}</button></div>`;
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-fermer]')) d.close(); }));
const seg = (cle, val, opts) => `<div class="seg">${opts.map(([v, n]) => `<button data-c="${cle}" data-v="${v}" aria-pressed="${String(val) === String(v)}">${n}</button>`).join('')}</div>`;
function ouvrirReglages() {
  const d = $('dReglages'), r = Moteur.reglages, e = Partie.e, vol = (k, n) => `<div class="ligne"><label for="v_${k}">${n}</label><input type="range" id="v_${k}" min="0" max="100" value="${r[k]}" style="--v:${r[k]}%"></div>`;
  d.innerHTML = tete('tReglages', 'Réglages') + vol('ambiance', 'Ambiance') + vol('musique', 'Tension et cœur') + vol('bruitages', 'Bruitages')
    + `<div class="ligne"><label for="v_fondu">Fondu entre scènes</label><input type="range" id="v_fondu" min="0.5" max="6" step="0.5" value="${r.fondu}" style="--v:${(r.fondu - .5) / 5.5 * 100}%"></div>`
    + `<div class="ligne"><span>Peur</span>${seg('intensite', r.intensite, [['doux', 'Doux'], ['normal', 'Normal'], ['frissons', 'Frissons']])}</div>`
    + `<div class="ligne"><span>Bruits de la nuit tout seuls</span>${seg('decor', r.decor, [['normal', 'Oui'], ['rare', 'Rare'], ['coupe', 'Non']])}</div>`
    + `<div class="ligne"><span>Souffleur</span>${seg('souffleur', UI.souffleur, [[true, 'Oui'], [false, 'Non']])}</div>`
    + `<div class="ligne"><span>Numéro de la nuit</span><div class="compteur"><button data-n="-1" aria-label="Nuit précédente">−</button><b>${e.nuit}</b><button data-n="1" aria-label="Nuit suivante">+</button></div></div>`
    + `<h3>Rôles et ordre d’appel</h3><div id="rolesJeu"></div>`
    + `${UI.veille === false ? '<p class="note">L’écran risque de se mettre en veille : allonge le délai dans les réglages du téléphone.</p>' : ''}`
    + `<div class="pile"><button class="second taille" data-g="sons">Choisir les sons de chaque scène</button><button class="second taille" data-g="aide">Aide du maître du jeu</button><button class="second taille" data-g="quitter">${Partie.repetition ? 'Finir la répétition' : 'Arrêter la partie'}</button></div>`;
  listerRoles($('rolesJeu')); if (!d.open) d.showModal();
}
$('ouvrirReglages').onclick = ouvrirReglages;
const garderReglages = () => Stockage.ecrire('reglages', Moteur.reglages);
$('dReglages').addEventListener('input', ev => { const t = ev.target; if (!t.id.startsWith('v_')) return; const k = t.id.slice(2); Moteur.reglages[k] = +t.value; t.style.setProperty('--v', (t.value - t.min) / (t.max - t.min) * 100 + '%'); if (k !== 'fondu') Moteur.majVolumes(); garderReglages(); });
let quitterSur = 0;
$('dReglages').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const { c, v, n, g } = b.dataset;
  if (c === 'souffleur') { UI.souffleur = v === 'true'; Stockage.ecrire('souffleur', UI.souffleur); majSouffle(); }
  else if (c) { Moteur.reglages[c] = v; garderReglages(); Moteur.majMusique(); if (c === 'decor') Moteur.prochainDecor = 0; }
  if (c) b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (n) { Partie.reglerNuit(Partie.e.nuit + +n); b.parentNode.querySelector('b').textContent = Partie.e.nuit; dessiner(); }
  if (g === 'aide') ouvrirAide();
  if (g === 'sons') { $('dReglages').close(); ouvrirMiens(); }
  if (g === 'quitter') {
    if (!Partie.repetition && Date.now() - quitterSur > 4000) { quitterSur = Date.now(); b.textContent = 'Touche encore pour confirmer'; return; }
    $('dReglages').close(); if (Moteur.silence) Moteur.basculerSilence(); if (!Partie.repetition) Stockage.effacer('partie'); Partie.repetition = false; Partie.quitterEffets(); Moteur.toutArreter(); Partie.e = null; Object.assign(Moteur.etat, { scene: 'veillee', nuit: 1, tension: 15, pluie: 0 }); Moteur.majFond(); Moteur.majMusique(); preparer();
  }
});
function ouvrirAide() {
  const d = $('dAide');
  d.innerHTML = tete('tAide', 'Aide du maître du jeu') + `<h3>La règle du secret</h3><p><b>Appelle tous les rôles chaque nuit, même les morts.</b> Si tu en sautes un, tout le village comprend.</p><p>Noter une victime ne fait aucun bruit. Les sons qui partent tout seuls (chouette, volets, chien, rafale, clocher) sont du décor : ils ne donnent jamais d’indice.</p>
  <h3>Le matin</h3><ol><li>Pendant la nuit, note le nombre de morts : 0, 1, 2 ou 3.</li><li><b>Suspense</b> monte aussi longtemps que tu parles.</li><li><b>Révéler</b> coupe tout, puis la cloche sonne. S’il y a deux morts, la deuxième cloche attend que tu appuies encore.</li></ol>
  <h3>Trucs de conteur</h3><ul><li>Parle plus bas que l’ambiance : ils se pencheront pour écouter.</li><li>Garde le hurlement pour les grands moments.</li><li>Un bruitage lancé pendant un silence fait deux fois plus d’effet.</li><li><b>La pluie</b> suit la partie : une touche pour une pluie fine, deux pour l’averse, trois pour l’arrêter. Elle couvre aussi les petits bruits des joueurs qui bougent.</li><li>Retoucher un bouton arrête son bruitage en douceur.</li></ul>
  <h3>Choisir ses boutons</h3><p>Dans « Les sons » (la note de musique, en haut), coche les scènes où tu veux chaque son : une, plusieurs ou aucune. Une scène contient 9 boutons au maximum.</p>
  <h3>Sur un clavier</h3><p>Espace pour le silence, 1 à 9 pour les bruitages, N pour passer à la suite.</p>
  <h3>Les sons</h3><p>Loup, chouette, feu, vent, grillons, oiseaux, foule, tonnerre, pluie, pas et bulles viennent du projet Moodist (licences Pixabay et CC0). Coq, porte, corbeau, cloches, souffle, chien (rickyjezz), rafales (klangfabrik) et clocher (JarredGibb) sont des enregistrements CC0 de Freesound, repris par le jeu de données ESC-50. Coup de fusil : Joseph Sardin (BigSoundBank, CC0). Grognements : newagesoup (Freesound 338674, CC BY 3.0, ralenti), Lisa Redfern (domaine public) et ketamineface (CC0), repris du jeu libre Stendhal. Les autres ont été fabriqués pour cette appli.</p>`;
  d.showModal();
}

// ── Les sons : écouter, choisir les scènes, remplacer, enregistrer ──
let enregistreur = null, brouillon = null, cible = null;
let filtre = '', padsChanges = false, essai = null;
function ouvrirMiens(msg = '') {
  const d = $('dMiens'), moi = MesSons.liste.filter(s => s.id.startsWith('moi_')), vus = new Set();
  const rangee = id => {
    const p = Disposition.pad(id), mien = id.startsWith('moi_'), son = p.son && !vus.has(p.son) ? p.son : null, perso = son && !mien && Moteur.perso[son]; vus.add(p.son);
    const outils = mien ? `<button class="mini" data-changer="${id}">Refaire</button><button class="mini" data-jeter="${id}">Supprimer</button>` : son ? `${perso ? `<button class="mini" data-jeter="${son}">D’origine</button>` : ''}<button class="mini" data-changer="${son}">${perso ? 'Refaire' : 'Changer'}</button>` : '';
    const detail = p.siRole ? `seulement si ${ROLES[p.siRole].nom} joue` : p.appel ? 'toujours dans Rôles s’il joue' : '';
    return `<div class="son" data-pad="${id}"><div class="sonTete"><button class="rond" data-essai="${id}" aria-label="Écouter ${net(p.nom)}">${ico(p.ico)}</button><b class="${perso ? 'moi' : ''}">${net(p.nom)}${detail ? `<i>${detail}</i>` : ''}</b>${outils}</div>
      <div class="scenes" role="group" aria-label="Scènes de ${net(p.nom)}">${ORDRE.map(s => `<button data-scene="${s}" aria-pressed="${(p.appel && s === 'roles') || Disposition.liste(s).includes(id)}" ${p.appel && s === 'roles' ? 'disabled' : ''}>${SCENES[s].court}</button>`).join('')}</div></div>`;
  };
  const groupe = (titre, ids) => ids.length ? `<section><h3>${titre}</h3>${ids.map(rangee).join('')}</section>` : '', tous = Object.keys(P), coup = id => P[id].seq || P[id].tenu, appel = id => /^role_/.test(P[id].son);
  d.innerHTML = tete('tMiens', 'Les sons') + `<p>Touche une scène pour y mettre le son ou l’en retirer. Touche l’icône pour l’écouter.</p>
    <button class="plein taille" data-nouveau>${ico('micro')}Ajouter un son</button><p class="note" role="status">${net(msg)}</p><div class="filtre" role="group" aria-label="Montrer les sons d’une scène"></div>`
    + groupe('Mes enregistrements', moi.map(s => s.id)) + groupe('Les bruits', tous.filter(id => !coup(id) && !appel(id))) + groupe('Les coups de théâtre', tous.filter(coup)) + groupe('Les appels', tous.filter(appel))
    + `<h3>Sauvegarde</h3><p>Ton navigateur peut effacer tes sons et tes choix. Garde une copie, et sers-t’en pour les passer sur un autre téléphone.</p><div class="pile">${MesSons.liste.length || Disposition.modifiee() ? '<button class="second taille" data-exporter>Exporter mes sons et mes choix</button>' : ''}<label class="second taille fichier">Importer une sauvegarde<input type="file" accept=".json,application/json" data-importer aria-label="Importer une sauvegarde"></label>${Disposition.modifiee() ? '<button class="second taille" data-origine>Remettre les boutons d’origine</button>' : ''}</div>`;
  filtrer(); if (!d.open) d.showModal();
}
// les compteurs, et la vue d'une seule scène
function filtrer() {
  const d = $('dMiens'); compter();
  d.querySelectorAll('.son').forEach(r => { r.hidden = !!filtre && r.querySelector(`[data-scene=${filtre}]`).getAttribute('aria-pressed') !== 'true'; });
  d.querySelectorAll('section').forEach(s => { s.hidden = !s.querySelector('.son:not([hidden])'); });
}
function compter() { $('dMiens').querySelector('.filtre').innerHTML = `<button data-filtre="" aria-pressed="${!filtre}">Tous</button>` + ORDRE.map(s => `<button data-filtre="${s}" aria-pressed="${filtre === s}">${SCENES[s].court}<small>${Disposition.liste(s).length}/${Disposition.max(s)}</small></button>`).join(''); }
function placer(b) {
  const r = b.closest('.son'), s = b.dataset.scene; $('dMiens').querySelectorAll('.complet').forEach(x => x.remove());
  if (!Disposition.basculer(r.dataset.pad, s)) { r.insertAdjacentHTML('beforeend', `<p class="note complet" role="alert">${SCENES[s].court} est complet (${Disposition.max(s)} sons). Retires-en un d’abord.</p>`); return; }
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); padsChanges = true; compter();
}
function finirEssai() { if (!essai) return; const a = essai; essai = null; clearTimeout(a.minuterie); a.arreter(); return a.id; }
function essayer(id) {
  if (finirEssai() === id) return; const p = Disposition.pad(id), M = Moteur; let duree, arreter, seul = false;
  if (p.tenu) { const x = M.tambour(); duree = 2.5; seul = true; arreter = () => { x.arreter(); M.jouer('sfx_tambour_fin'); }; }
  else if (p.seq === 'rumeur') { if (M.rumeur) return; Partie.seq('rumeur'); duree = 4; seul = true; arreter = () => { if (M.rumeur) Partie.seq('rumeur'); }; }
  else if (p.seq) ({ duree, arreter } = Partie.seq(p.seq));
  else { const x = M.jouer(p.son, p.opt); if (!x) return; duree = x.fin - M.ctx.currentTime; arreter = () => x.arreter(); }
  essai = { id, arreter, coup: !p.son, minuterie: setTimeout(() => { if (seul) finirEssai(); else essai = null; }, duree * 1000) };
}
$('dMiens').addEventListener('close', () => { if (essai?.coup) finirEssai(); filtre = ''; if (padsChanges && Partie.e && !$('jeu').hidden) majPads(); padsChanges = false; });
$('ouvrirMiens').onclick = () => ouvrirMiens();
$('dMiens').addEventListener('click', async ev => {
  const b = ev.target.closest('button'); if (!b) return; const { essai: aEcouter, changer, jeter, scene } = b.dataset;
  if (aEcouter) essayer(aEcouter);
  if (scene) placer(b);
  if ('filtre' in b.dataset) { filtre = b.dataset.filtre; filtrer(); }
  if ('origine' in b.dataset) { if (b.dataset.sur !== '1') { b.dataset.sur = '1'; b.textContent = 'Touche encore pour confirmer'; return; } Disposition.origine(); padsChanges = true; ouvrirMiens('Les boutons d’origine sont revenus.'); $('dMiens').scrollTop = 0; }
  if (changer) ouvrirSon(changer);
  if ('nouveau' in b.dataset) ouvrirSon(null);
  if (jeter) { const haut = $('dMiens').scrollTop; await MesSons.jeter(jeter); if (jeter.startsWith('moi_')) Disposition.oublier(jeter); padsChanges = true; ouvrirMiens(SONS[jeter] ? 'Le son d’origine est revenu.' : 'Son supprimé.'); $('dMiens').scrollTop = haut; }
  if ('exporter' in b.dataset) exporter();
});
$('dMiens').addEventListener('change', async ev => { if (!('importer' in ev.target.dataset)) return; try { const n = await MesSons.importer(await ev.target.files[0].text()); padsChanges = true; ouvrirMiens(`Sauvegarde importée : ${n} son${n > 1 ? 's' : ''}, et tes choix de scènes.`); } catch { ouvrirMiens('Ce fichier n’est pas une sauvegarde de la Veillée des Loups.'); } $('dMiens').scrollTop = 0; });
async function exporter() {
  const nom = 'mes-sons-veillee.json', txt = MesSons.exporter();
  try {
    if (window.claude?.use) { const d = await claude.use('downloads'); if (!d) throw 0; await d.save({ filename: nom, data: new Blob([txt], { type: 'application/json' }) }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
    ouvrirMiens('Sauvegarde prête.');
  } catch { ouvrirMiens('L’export n’a pas marché ici. Ouvre l’appli dans ton navigateur pour le faire.'); }
}
function ouvrirSon(id) {
  cible = id; brouillon = null; const d = $('dSon'), perso = MesSons.liste.find(s => s.id === id), nom = SONS[id]?.nom || perso?.nom || '';
  d.innerHTML = tete('tSon', id ? net(nom) : 'Nouveau son') + `${SONS[id] ? '' : `<input type="text" id="nomSon" maxlength="28" placeholder="Nom du bouton, par exemple Rire du vieux" aria-label="Nom du son" value="${net(nom)}">`}
  <div class="pile"><button id="micro" class="plein taille">${ico('micro')}<span>Enregistrer (10 s maximum)</span></button><label class="second taille fichier">Choisir un fichier audio<input type="file" accept="audio/*" id="fichierSon" aria-label="Choisir un fichier audio"></label></div>
  <p class="note" id="noteSon" role="status"></p><div class="pile" id="valider" hidden><button class="second taille" id="reecouter">Réécouter</button><button class="plein taille" id="garder">Garder ce son</button></div>`;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { $('micro').hidden = true; $('noteSon').textContent = 'Le micro n’est pas disponible ici. Tu peux enregistrer avec le dictaphone du téléphone, puis choisir le fichier.'; }
  $('micro').onclick = micro;
  $('fichierSon').onchange = async ev => { const f = ev.target.files[0]; if (f) recevoir(await f.arrayBuffer()); };
  $('reecouter').onclick = ecouterBrouillon;
  $('garder').onclick = async () => {
    const n = $('nomSon')?.value.trim() || SONS[cible]?.nom || 'Mon son';
    try { await MesSons.garder(cible || 'moi_' + Date.now().toString(36), n, brouillon); d.close(); padsChanges = true; ouvrirMiens(SONS[cible] ? 'C’est gardé.' : 'C’est gardé. Choisis ses scènes juste en dessous.'); $('dMiens').scrollTop = 0; } catch { $('noteSon').textContent = 'Le téléphone refuse d’enregistrer ce son. Libère de la place, ou quitte la navigation privée.'; }
  };
  d.showModal();
}
async function ecouterBrouillon() { Moteur.tampons._essai = await Moteur.decoder(brouillon.slice(0)); Moteur.jouer('_essai'); }
async function recevoir(buf) {
  try { brouillon = await MesSons.preparer(buf); $('valider').hidden = false; $('noteSon').textContent = 'Blancs coupés, volume réglé. Écoute avant de garder.'; ecouterBrouillon(); }
  catch (x) { $('noteSon').textContent = x.message === 'vide' ? 'Je n’entends rien dans cet enregistrement. Rapproche le micro et recommence.' : 'Ce fichier audio ne peut pas être lu. Essaie un MP3, un M4A ou un WAV.'; }
}
async function micro() {
  if (enregistreur) return enregistreur.stop();
  const b = $('micro'), txt = b.querySelector('span'), dire = s => { $('noteSon').textContent = s; };
  let flux; const etaitMuet = Moteur.silence;
  try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch {}
  try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
  catch { dire('Le micro est refusé ou indisponible ici. Autorise-le dans le navigateur, ou choisis un fichier audio.'); return; }
  if (!etaitMuet) Moteur.basculerSilence(); // sinon l'ambiance entre dans le micro
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported(t)), bouts = [];
  enregistreur = new MediaRecorder(flux, type ? { mimeType: type } : {}); enregistreur.ondataavailable = e => bouts.push(e.data);
  let reste = 10; b.classList.add('live'); txt.textContent = 'Arrêter (10)'; dire('Ça enregistre…');
  const id = setInterval(() => { txt.textContent = `Arrêter (${--reste})`; if (reste <= 0) enregistreur?.stop(); }, 1000);
  enregistreur.onstop = async () => {
    clearInterval(id); enregistreur = null; flux.getTracks().forEach(t => t.stop()); b.classList.remove('live'); txt.textContent = 'Recommencer';
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
    if (!etaitMuet) Moteur.basculerSilence(); if (Partie.e) majReflexes();
    recevoir(await new Blob(bouts, { type: enregistreur?.mimeType || type }).arrayBuffer());
  };
  enregistreur.start();
}
$('dSon').addEventListener('close', () => { if (enregistreur) enregistreur.stop(); });

// ── Clavier ──
addEventListener('keydown', ev => {
  if ($('jeu').hidden || document.querySelector('dialog[open]') || ev.repeat || ev.ctrlKey || ev.metaKey) return;
  if (ev.code === 'Space') { ev.preventDefault(); reflexe('silence'); }
  else if (/^Digit[1-9]$/.test(ev.code) || /^[1-9]$/.test(ev.key)) { const b = $('pads').children[(ev.code.startsWith('Digit') ? +ev.code[5] : +ev.key) - 1]; if (b?.dataset.i) b.click(); }
  else if (ev.key.toLowerCase() === 'n') $('action').querySelector('[data-a=suite]')?.click();
});
// Espace sur un bouton ne doit pas aussi l'activer
addEventListener('keyup', ev => { if (ev.code === 'Space' && !$('jeu').hidden && !document.querySelector('dialog[open]')) ev.preventDefault(); });
