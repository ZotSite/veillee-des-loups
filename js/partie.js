// ───────── Stockage ─────────
const Stockage = {
  lire(k, d) { try { return JSON.parse(localStorage.getItem('veillee.' + k)) ?? d; } catch { return d; } },
  ecrire(k, v) { try { localStorage.setItem('veillee.' + k, JSON.stringify(v)); } catch {} },
  effacer(k) { try { localStorage.removeItem('veillee.' + k); } catch {} },
  base() {
    return this._b ||= new Promise((ok, non) => {
      const r = indexedDB.open('veillee', 2);
      r.onupgradeneeded = () => { for (const n of ['sons', 'cartes']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, { keyPath: 'id' }); };
      r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error);
    });
  },
  async _op(mode, fn, tiroir = 'sons') { const b = await this.base(); return new Promise((ok, non) => { const t = b.transaction(tiroir, mode), r = fn(t.objectStore(tiroir)); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => non(t.error); }); },
  sons() { return this._op('readonly', s => s.getAll()); },
  garder(x) { try { navigator.storage?.persist?.(); } catch {} return this._op('readwrite', s => s.put(x)); },
  jeter(id) { return this._op('readwrite', s => s.delete(id)); },
  cartes() { return this._op('readonly', s => s.getAll(), 'cartes'); },
  garderCarte(x) { try { navigator.storage?.persist?.(); } catch {} return this._op('readwrite', s => s.put(x), 'cartes'); },
  jeterCarte(id) { return this._op('readwrite', s => s.delete(id), 'cartes'); },
};

// ───────── Partie : ce que le MJ sait, et les coups de théâtre ─────────
const Partie = {
  e: null, repetition: false,
  neuve(roles, ordre) { this.e = { scene: 'veillee', nuit: 1, tension: 15, roles, ordre, loupsVus: false, appeles: {}, matin: { morts: null, reveles: 0, fini: false }, aube: null, pluie: 0 }; },
  sauver() { if (!this.repetition) Stockage.ecrire('partie', this.e); },
  pousser() { Object.assign(Moteur.etat, { scene: this.e.scene, nuit: this.e.nuit, tension: this.e.tension, aube: this.e.aube, pluie: this.e.pluie || 0 }); },
  // rien, pluie fine, averse, puis rien
  pleuvoir() { this.e.pluie = ((this.e.pluie || 0) + 1) % 3; this.pousser(); Moteur.majFond(this.e.pluie ? 2 : 4); this.sauver(); },

  rolesDeNuit() {
    const { roles, ordre, nuit } = this.e;
    return ordre.filter(r => r !== 'loups' && !ROLES[r].jour && (r === 'amoureux' ? roles.cupidon : roles[r]) && (!ROLES[r].nuit1 || nuit === 1));
  },
  // l'appli suggère, le MJ décide
  suite() {
    const e = this.e, roles = this.rolesDeNuit(), i = e.ordre.indexOf('loups');
    switch (e.scene) {
      case 'veillee': return 'nuit';
      case 'nuit': return roles.length ? 'roles' : 'loups';
      case 'roles': return e.loupsVus ? 'matin' : 'loups';
      case 'loups': return roles.some(r => e.ordre.indexOf(r) > i) ? 'roles' : 'matin';
      case 'matin': return 'debat';
      case 'debat': return 'nuit';
    }
    return null;
  },
  aller(scene) {
    const e = this.e; if (scene === e.scene) return;
    if (scene === 'loups') e.loupsVus = true;
    e.scene = scene; if (scene === 'matin') e.aube = null;
    this.quitterEffets(); this.pousser();
    Moteur.majFond(); Moteur.majMusique(Moteur.reglages.fondu); this.sauver();
  },
  nuitSuivante() {
    const e = this.e; e.nuit++; e.tension = NUITS[Math.min(4, e.nuit) - 1].tension;
    Object.assign(e, { loupsVus: false, appeles: {}, matin: { morts: null, reveles: 0, fini: false }, aube: null });
    Moteur.prochainDecor = 0; this.aller('nuit');
  },
  reglerNuit(n) { this.e.nuit = Math.max(1, n); this.pousser(); Moteur.prochainDecor = 0; Moteur.majFond(); this.sauver(); },
  reglerTension(v) { this.e.tension = v; this.pousser(); Moteur.majMusique(.4); Moteur.majFond(.6); this.sauver(); },
  quitterEffets() { Moteur.oublier(); Moteur.suspense = 0; Moteur.rumeur = false; Moteur.couperFond(false, 1.2); },

  // Noter une victime : aucun son, aucune vibration, aucune lueur. C'est la règle du secret.
  noter(n) { const m = this.e.matin; if (m.fini) { m.fini = false; m.reveles = 0; } m.morts = m.morts === n && !m.reveles ? null : n; if (m.reveles && m.reveles >= n) m.fini = true; this.sauver(); },

  suspense() {
    if (Moteur.silence) Moteur.basculerSilence();
    Moteur.suspense = Moteur.suspense ? 0 : Moteur.ctx.currentTime; Moteur.couperFond(false, .5);
    Moteur.majFond(2.5); Moteur.majMusique(2); return !!Moteur.suspense;
  },
  reveler() {
    const e = this.e, m = e.matin, M = Moteur, t = M.ctx.currentTime; if (m.morts == null || m.fini) return null;
    M.oublier(); M.couperFond(true, .06); M.suspense = 0;
    let r;
    if (m.morts === 0) {
      m.fini = true; e.aube = 'clair'; this.pousser(); M.majFond(.1); M.majMusique(.3);
      M.jouer('sfx_coq', { quand: t + 2.5, dist: .25 }); M.jouer('sfx_coq', { quand: t + 6.4, dist: .8 });
      M.apres(3.1, () => M.couperFond(false, 5)); r = 5;
    } else {
      m.reveles++; const dernier = m.reveles >= m.morts;
      M.jouer('sfx_cloche', { quand: t + 1.2 });
      if (dernier) { m.fini = true; e.aube = 'deuil'; this.pousser(); M.majFond(.1); M.majMusique(.3); M.apres(6.5, () => M.couperFond(false, 6)); }
      r = 9;
    }
    this.sauver(); return r;
  },

  // Chaque séquence renvoie { duree, arreter }
  seq(nom) {
    const M = Moteur, t = M.ctx.currentTime + .02, doux = M.reglages.intensite === 'doux', loin = M.nuit().loin, v = [];
    const j = (id, dt, o = {}) => { const x = M.jouer(id, { ...o, quand: t + dt }); if (x) v.push(x); };
    let duree = 6;
    const retour = (sec, f = 5) => M.apres(sec, () => M.couperFond(false, f));
    if (nom === 'rumeur') { M.rumeur = !M.rumeur; M.majFond(1.5); return { bascule: M.rumeur }; }
    if (nom === 'meute') { const d = Math.max(.12, loin); j('sfx_hurlement', 0, { dist: d }); j('sfx_hurlement', 1.9, { dist: borne(d + .2), rate: 1.12, vol: .75 }); j('sfx_hurlement', 3.1, { dist: borne(d + .3), rate: .88, vol: .8 }); j('sfx_hurlement', 4.6, { dist: borne(d + .35), rate: 1.22, vol: .6 }); duree = 13; }
    if (nom === 'loupMort') {
      if (doux) j('sfx_hurlement', 0, { dist: .75, duree: 5 }); else { j('sfx_grognement', 0, { duree: 1.3, variante: 1 }); j('sfx_hurlement', .7, { chute: 4.2 }); }
      M.apres(5, () => { M.rumeur = true; M.majFond(1.5); M.apres(4, () => { M.rumeur = false; M.majFond(4); }); }); duree = 9;
    }
    if (nom === 'innocent') { j('sfx_foule_choc', 0); j('sfx_hurlement', 4.2, { dist: .88 }); duree = 13; }
    if (nom === 'amoureux') {
      M.couperFond(true, .3); let u = .5;
      for (const [pas, vol] of [[.85, 1], [.9, .95], [1, .88], [1.15, .78], [1.4, .64], [1.8, .48], [0, .3]]) { M.battement(t + u, vol * 1.1, M.bus.fx.sortie); u += pas; }
      M.noteTenue(t + u + .9, 6.5); retour(u + 6); duree = u + 7;
    }
    if (nom === 'vVillage') { M.couperFond(true, .8); j('sfx_cloches_fete', .6); j('sfx_coq', 2.2, { dist: .3 }); j('sfx_cloches_fete', 8.6, { vol: .8 }); retour(13); duree = 17; }
    if (nom === 'vLoups') { M.couperFond(true, .3); j('sfx_tonnerre', .5); j('sfx_hurlement', 2.2, { dist: 0 }); j('sfx_hurlement', 4, { dist: .3, rate: 1.14 }); j('sfx_hurlement', 5.3, { dist: .45, rate: .87 }); j('sfx_hurlement', 7.5, { dist: .6, rate: 1.25, vol: .8 }); if (!doux) j('sfx_grognement', 14.5, { variante: 3 }); retour(17); duree = 17; }
    if (nom === 'vAmoureux') { M.couperFond(true, .8); j('sfx_harpe', .8); for (let k = 0; k < 9; k++) M.battement(t + 1 + k, .5, M.bus.fx.sortie); j('sfx_harpe', 6.2, { vol: .7, rate: 1.0 }); retour(10); duree = 12; }
    return { duree, arreter: () => { v.forEach(x => x.arreter(.4)); M.oublier(); if (M.rumeur) { M.rumeur = false; M.majFond(2); } M.couperFond(false, 2); } };
  },
};

// ───────── Disposition : quel bouton dans quelle scène, au choix du MJ ─────────
const Disposition = {
  choix: {}, // scène → identifiants des boutons. Une scène absente garde ses boutons d'origine (PADS)
  max(scene) { return scene === 'roles' ? 3 : 9; }, // « Rôles » contient déjà jusqu'à 6 appels
  charger() { this.choix = this.valider(Stockage.lire('pads', {})); },
  sauver() { Stockage.ecrire('pads', this.choix); },
  valider(o) {
    const r = {};
    for (const s of ORDRE) if (Array.isArray(o?.[s])) r[s] = [...new Set(o[s].filter(x => typeof x === 'string' && /^\w{1,40}$/.test(x)))].slice(0, this.max(s));
    return r;
  },
  pad(id) { if (Object.hasOwn(P, id)) return P[id]; const s = id.startsWith('moi_') && MesSons.liste.find(s => s.id === id); return s ? { nom: s.nom, ico: 'note', son: id } : null; },
  modifiee() { return Object.keys(this.choix).length > 0; },
  liste(scene) {
    if (this.choix[scene]) return this.choix[scene].filter(id => this.pad(id));
    const l = PADS[scene]?.({ chasseur: true, cupidon: true }) || []; return Object.keys(P).filter(id => l.includes(P[id])).sort((a, b) => l.indexOf(P[a]) - l.indexOf(P[b]));
  },
  // ajoute ou retire un bouton. Renvoie false si la scène est pleine
  basculer(id, scene) {
    const l = this.liste(scene), i = l.indexOf(id);
    if (i >= 0) l.splice(i, 1); else if (l.length >= this.max(scene)) return false; else l.push(id);
    this.choix[scene] = l; this.sauver(); return true;
  },
  oublier(id) { for (const s in this.choix) this.choix[s] = this.choix[s].filter(x => x !== id); this.sauver(); },
  origine() { this.choix = {}; Stockage.effacer('pads'); },
  // la répétition guidée garde les boutons d'origine : ses consignes en ont besoin
  pads(scene, roles, repetition) {
    let l = this.choix[scene] && !repetition ? this.liste(scene).map(id => this.pad(id)).filter(p => !p.siRole || roles[p.siRole]) : PADS[scene]?.(roles) || [];
    // les deux verdicts restent dans deux coins opposés : une erreur ici gâcherait la partie
    if (l.includes(P.loupMort)) l = [P.loupMort, ...l.filter(p => p !== P.loupMort)];
    if (l.includes(P.innocent)) l = [...l.filter(p => p !== P.innocent), P.innocent];
    return l;
  },
};
Disposition.charger();

// ───────── Ses propres sons ─────────
const MesSons = {
  liste: [],
  async charger() { try { this.liste = await Stockage.sons(); } catch { this.liste = []; } for (const s of this.liste) { try { Moteur.perso[s.id] = await Moteur.decoder(s.wav.slice(0)); } catch {} } },
  // mono, blancs coupés, volume égalisé, 10 s maximum
  async preparer(buf) {
    const b = await Moteur.decoder(buf), n = b.length, x = new Float32Array(n);
    for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) x[i] += d[i] / b.numberOfChannels; }
    let max = 0; for (const v of x) max = Math.max(max, Math.abs(v)); if (max < .003) throw new Error('vide');
    const s = max * .03; let a = 0, z = n - 1; while (Math.abs(x[a]) < s) a++; while (Math.abs(x[z]) < s) z--;
    const sr = b.sampleRate; a = Math.max(0, a - sr * .015 | 0); z = Math.min(n, z + sr * .12 | 0, a + sr * 10);
    const y = x.slice(a, z); let e = 0; for (const v of y) e += v * v; const g = Math.min(.9 / max, .16 / Math.sqrt(e / y.length)), f = Math.min(y.length / 2, sr * .03) | 0;
    for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, i / (f * .2), (y.length - i) / f);
    return this.wav(y, sr);
  },
  wav(y, sr) {
    const b = new ArrayBuffer(44 + y.length * 2), v = new DataView(b), t = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    t(0, 'RIFF'); v.setUint32(4, 36 + y.length * 2, true); t(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, 'data'); v.setUint32(40, y.length * 2, true);
    for (let i = 0; i < y.length; i++) v.setInt16(44 + i * 2, borne(y[i], -1, 1) * 32767, true); return b;
  },
  async garder(id, nom, wav) { await Stockage.garder({ id, nom, wav }); Moteur.perso[id] = await Moteur.decoder(wav.slice(0)); this.liste = this.liste.filter(s => s.id !== id).concat({ id, nom, wav }); },
  async jeter(id) { await Stockage.jeter(id); delete Moteur.perso[id]; this.liste = this.liste.filter(s => s.id !== id); },
  exporter() { const b64 = b => { let s = ''; const u = new Uint8Array(b); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }; return JSON.stringify({ appli: 'la-veillee-des-loups', version: 1, pads: Disposition.choix, sons: this.liste.map(s => ({ id: s.id, nom: s.nom, wav: b64(s.wav) })) }); },
  async importer(txt) {
    const o = JSON.parse(txt); if (o.appli !== 'la-veillee-des-loups') throw new Error('format'); let n = 0;
    for (const s of o.sons || []) if (/^(moi_\w+|sfx_\w+|role_\w+)$/.test(s.id)) { await this.garder(s.id, String(s.nom).slice(0, 28), Uint8Array.from(atob(s.wav), c => c.charCodeAt(0)).buffer); n++; }
    if (o.pads) { Disposition.choix = Disposition.valider(o.pads); Disposition.sauver(); }
    return n;
  },
};
