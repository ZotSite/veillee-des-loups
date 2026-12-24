// ───────── Moteur : tout ce qui produit du son ─────────
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rampe = (t, a, b) => borne((t - a) / (b - a));
const hasard = (a, b) => a + Math.random() * (b - a);

const Moteur = {
  ctx: null, pret: false, tampons: {}, perso: {}, bus: {}, couches: {}, voix: [], minuteries: new Set(),
  silence: false, coupe: false, parle: false, suspense: 0, derniere: {}, prochainDecor: 0, prochainCoeur: 0, roleJusqua: 0,
  // réglages poussés par la Partie
  etat: { scene: 'veillee', nuit: 1, tension: 15, aube: null, pluie: 0 },
  reglages: { ambiance: 80, musique: 80, bruitages: 90, fondu: 2.5, decor: 'normal', intensite: 'normal' },

  async allumer(progres = () => {}) {
    if (!this.ctx) {
      // sur iPhone, évite que l'interrupteur silencieux coupe le son
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
      this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
      this.construire();
    }
    this.ctx.resume();
    if (this.pret) return;
    const noms = Object.keys(DONNEES); let faits = 0;
    await Promise.all(noms.map(async n => {
      const o = Uint8Array.from(atob(DONNEES[n]), c => c.charCodeAt(0));
      const b = await this.decoder(o.buffer);
      this.tampons[n] = /^(amb|mus_souffle)/.test(n) ? this.boucler(b, 1.5) : n.startsWith('boucle') ? b : this.rogner(b);
      progres(++faits / noms.length);
    }));
    this.lancerCouches(); this.lancerMusique();
    this.pret = true;
    this.majFond(3); this.majMusique();
    this.horloge = setInterval(() => this.tic(), 120);
  },

  decoder(buf) { return new Promise((ok, non) => { const p = this.ctx.decodeAudioData(buf, ok, non); if (p) p.then(ok, non); }); },

  // enlève le petit blanc ajouté par le MP3 : le son part au moment où le doigt touche
  rogner(b) {
    const d = b.getChannelData(0), max = Math.min(d.length, b.sampleRate * .12); let i = 0;
    while (i < max && Math.abs(d[i]) < .004) i++;
    if (!i) return b;
    const r = this.ctx.createBuffer(1, d.length - i, b.sampleRate); r.getChannelData(0).set(d.subarray(i)); return r;
  },
  // fond la fin de l'enregistrement dans son début : la boucle n'a plus de raccord
  boucler(b, sec) {
    const d = b.getChannelData(0), bord = Math.round(b.sampleRate * .06), e = d.subarray(bord, d.length - bord);
    const x = Math.round(b.sampleRate * sec), L = e.length - x, r = this.ctx.createBuffer(1, L, b.sampleRate), o = r.getChannelData(0);
    o.set(e.subarray(0, L));
    for (let i = 0; i < x; i++) { const a = i / x * Math.PI / 2; o[i] = e[i] * Math.sin(a) + e[L + i] * Math.cos(a); }
    return r;
  },

  gain(v, vers) { const g = this.ctx.createGain(); g.gain.value = v; if (vers) g.connect(vers); return g; },
  // toute variation de volume passe par ici : jamais de clic
  vers(p, v, sec = .05) {
    const t = this.ctx.currentTime;
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const c = p.value; p.cancelScheduledValues(t); p.setValueAtTime(c, t); }
    p.setTargetAtTime(v, t, Math.max(.004, sec / 4));
  },

  construire() {
    const c = this.ctx, b = this.bus;
    b.limiteur = c.createDynamicsCompressor();
    Object.entries({ threshold: -5, knee: 2, ratio: 20, attack: .002, release: .18 }).forEach(([k, v]) => b.limiteur[k].value = v);
    const mou = c.createWaveShaper(), n = 2049, courbe = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1, a = Math.abs(x); courbe[i] = Math.sign(x) * (a < .7 ? a : .7 + .25 * Math.tanh((a - .7) / .25)); }
    mou.curve = courbe; b.limiteur.connect(mou).connect(c.destination); b.sortie = mou;
    b.maitre = this.gain(.8, b.limiteur);
    b.porte = this.gain(1, b.maitre);      // silence
    b.voix = this.gain(1, b.porte);        // « Je parle »
    b.efface = this.gain(1, b.voix);       // s'efface sous les bruitages forts
    b.amb = this.gain(.8, b.efface); b.mus = this.gain(.8, b.efface);
    this.ri = { foret: this.reponse(2.2, 1.9, 5200, []), vallee: this.reponse(3.6, 2.2, 3000, [.19, .37, .61, .94]) };
    this.construireBruitages();
    this.majVolumes(0);
  },
  // le bus des bruitages est remplacé à chaque silence : même les échos s'arrêtent
  construireBruitages() {
    const c = this.ctx, f = { sortie: this.gain(this.reglages.bruitages / 100, this.bus.maitre) };
    for (const k in this.ri) { f[k] = c.createConvolver(); f[k].buffer = this.ri[k]; f[k].connect(f.sortie); }
    this.bus.fx = f;
  },
  reponse(sec, chute, coupure, echos) {
    const c = this.ctx, sr = c.sampleRate, L = Math.round(sec * sr), b = c.createBuffer(2, L, sr);
    for (let k = 0; k < 2; k++) {
      const d = b.getChannelData(k); let y = 0;
      for (let i = 0; i < L; i++) {
        const t = i / sr, a = 1 - Math.exp(-2 * Math.PI * coupure * Math.exp(-t * 1.1) / sr);
        let e = Math.exp(-t * 6.9 / (sec * chute / 2.4));
        for (const q of echos) { const u = t - q * (k ? 1.05 : 1); if (u > 0 && u < .09) e += .9 * Math.exp(-q * 2.2) * Math.exp(-u * 60); }
        y += a * ((Math.random() * 2 - 1) * e - y); d[i] = y;
      }
    }
    return b;
  },

  // ── Ambiances ──
  lancerCouches() {
    const c = this.ctx;
    for (const n of ['feu', 'vent', 'plainte', 'grillons', 'aube', 'foule', 'pluie', 'averse']) {
      const s = c.createBufferSource(); s.buffer = this.tampons['amb_' + n]; s.loop = true;
      const g = this.gain(0, this.bus.amb); s.connect(g); s.start(0, Math.random() * s.buffer.duration); this.couches[n] = g;
    }
  },
  nuit() { return NUITS[Math.min(4, Math.max(1, this.etat.nuit)) - 1]; },
  tension() {
    if (this.suspense) return .42 + .43 * borne((this.ctx.currentTime - this.suspense) / 28);
    const i = this.reglages.intensite;
    return borne(this.etat.tension / 100 * (i === 'doux' ? .62 : 1) + (i === 'frissons' ? .1 : 0));
  },
  majFond(sec = this.reglages.fondu) {
    if (!this.pret && !this.couches.feu) return;
    const e = this.etat, cible = this.suspense ? { vent: .06 } : SCENES[e.scene].fond(this.nuit(), this.tension(), e.aube);
    // la pluie suit le MJ dans toutes les scènes : grillons et oiseaux se taisent, comme en vrai
    if (e.pluie) { const k = this.suspense ? .45 : 1; cible.pluie = [0, .36, .2][e.pluie] * k; cible.averse = [0, 0, .66][e.pluie] * k; cible.grillons = (cible.grillons || 0) * [1, .3, 0][e.pluie]; cible.aube = (cible.aube || 0) * [1, .5, .2][e.pluie]; }
    for (const n in this.couches) this.vers(this.couches[n].gain, Math.sin(borne((cible[n] || 0) + (n === 'foule' && this.rumeur ? .35 : 0)) * Math.PI / 2), sec);
  },
  majPorte(sec) { this.vers(this.bus.porte.gain, this.silence || this.coupe ? 0 : 1, sec); },
  majVolumes(sec = .1) {
    const r = this.reglages, q = v => (v / 100) ** 1.6 * 1.25;
    this.vers(this.bus.amb.gain, q(r.ambiance), sec); this.vers(this.bus.mus.gain, q(r.musique) * .75, sec); this.vers(this.bus.fx.sortie.gain, q(r.bruitages), sec);
  },

  // ── Musique : notes tenues, cœur, souffle. Aucune mélodie. ──
  lancerMusique() {
    const c = this.ctx, m = this.mus = {}, osc = (type, f, vers, desaccord = 0) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = desaccord; o.connect(vers); o.start(); return o; };
    const lfo = (f, prof, param) => osc('sine', f, (() => { const g = c.createGain(); g.gain.value = prof; g.connect(param); return g; })());
    m.nappe = this.gain(0, this.bus.mus); m.filtre = c.createBiquadFilter(); m.filtre.type = 'lowpass'; m.filtre.frequency.value = 260; m.filtre.Q.value = .8; m.filtre.connect(m.nappe);
    // des dents de scie : leurs harmoniques restent audibles sur un haut-parleur de téléphone
    [[73.42, .15], [110, .11], [146.83, .07], [174.61, .045]].forEach(([f, v], i) => { const g = this.gain(v, m.filtre); osc('sawtooth', f, g, -6); osc('sawtooth', f, g, 7); lfo(.05 + i * .023, v * .45, g.gain); });
    lfo(.07, 60, m.filtre.frequency);
    m.dissonance = this.gain(0, this.bus.mus); const fd = c.createBiquadFilter(); fd.type = 'lowpass'; fd.frequency.value = 1500; fd.connect(m.dissonance);
    [311.13, 293.66, 440, 466.16].forEach((f, i) => { const g = this.gain(.05, fd); osc('sawtooth', f, g, i * 3); lfo(.11 + i * .05, .035, g.gain); });
    // cordes frottées : dents de scie dont le volume est agité par un bruit lent
    m.cordes = this.gain(0, this.bus.mus); const fc = c.createBiquadFilter(); fc.type = 'bandpass'; fc.frequency.value = 1300; fc.Q.value = .7; fc.connect(m.cordes);
    const bruit = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = bruit.getChannelData(0); let y = 0; const a = 1 - Math.exp(-2 * Math.PI * 14 / c.sampleRate);
    for (let i = 0; i < d.length; i++) { y += a * (Math.random() * 2 - 1 - y); d[i] = y * 9; }
    [587.33, 622.25, 880].forEach((f, i) => { const g = this.gain(.07, fc); osc('sawtooth', f, g, i * 5 - 4); const s = c.createBufferSource(), p = this.gain(.09, g.gain); s.buffer = bruit; s.loop = true; s.playbackRate.value = .8 + i * .17; s.connect(p); s.start(); });
    m.souffle = this.gain(0, this.bus.mus); const s = c.createBufferSource(); s.buffer = this.tampons.mus_souffle; s.loop = true; s.connect(m.souffle); s.start();
    m.coeur = this.gain(0, this.bus.mus);
  },
  majMusique(sec = .8) {
    if (!this.mus) return;
    const t = this.tension(), k = this.suspense ? 1 : SCENES[this.etat.scene].mus, m = this.mus, doux = this.reglages.intensite === 'doux';
    this.vers(m.nappe.gain, rampe(t, .27, .62) * .95 * k, sec); this.vers(m.filtre.frequency, 240 + t * t * 1500, sec);
    this.vers(m.cordes.gain, rampe(t, .58, .86) * .6 * k, sec);
    this.vers(m.dissonance.gain, doux ? 0 : rampe(t, .83, 1) * .5 * k, sec);
    this.vers(m.souffle.gain, doux || this.suspense ? 0 : rampe(t, .85, 1) * .5 * k, sec);
    this.vers(m.coeur.gain, Math.max(rampe(t, .28, .55) * k, k && !this.suspense ? SCENES[this.etat.scene].coeurMin || 0 : 0), sec);
  },
  battement(t, v = 1, vers = this.mus.coeur) {
    for (const [dt, g] of [[0, 1], [.27, .62]]) { const s = this.ctx.createBufferSource(), n = this.gain(g * v, vers); s.buffer = this.tampons.mus_coeur; s.connect(n); s.start(t + dt); }
  },

  tic() {
    const now = this.ctx.currentTime, avance = document.hidden ? 1.6 : .3;
    if (this.suspense) this.majMusique(1);
    if (this.prochainCoeur < now) this.prochainCoeur = now + .06;
    while (this.prochainCoeur < now + avance) { this.battement(this.prochainCoeur); this.prochainCoeur += 60 / (50 + 45 * rampe(this.tension(), .3, .9)); }
    // décor automatique : les sons de DECOR (banque.js), selon la nuit. Jamais un son de loup, jamais un indice.
    if (SCENES[this.etat.scene].decor && this.reglages.decor !== 'coupe') {
      if (!this.prochainDecor) this.planifierDecor();
      if (now > this.prochainDecor) { if (!this.silence && !this.coupe && now > this.roleJusqua) this.jouerDecor(); this.planifierDecor(); }
    } else this.prochainDecor = 0;
  },
  // tirage au sort pondéré par la nuit. Seule la chouette peut revenir deux fois de suite.
  jouerDecor() {
    const n = NUITS.indexOf(this.nuit()), l = DECOR.filter(d => d.part[n] && (d.son === 'sfx_chouette' || d.son !== this.dernierDecor));
    let x = Math.random() * l.reduce((s, d) => s + d.part[n], 0); const d = l.find(d => (x -= d.part[n]) < 0) || l[0];
    this.dernierDecor = d.son; return this.jouer(d.son, { dist: hasard(...d.dist), vol: .8, auto: 1 });
  },
  planifierDecor() { const [a, b] = this.nuit().chouette; this.prochainDecor = this.ctx.currentTime + hasard(a, b) * (this.reglages.decor === 'rare' ? 2.2 : 1); },

  // ── Bruitages ──
  // dist : 0 = tout près, 1 = très loin (moins d'aigus, moins fort, plus d'écho)
  jouer(id, o = {}) {
    const def = SONS[id] || { v: [id], vol: .95, rev: 'foret', wet: .08 }, c = this.ctx, t0 = Math.max(c.currentTime, o.quand || 0);
    let buf = this.perso[id];
    if (!buf) { let i = o.variante ?? 0; if (def.v.length > 1 && o.variante == null) { do i = Math.floor(Math.random() * def.v.length); while (i === this.derniere[id]); this.derniere[id] = i; } buf = this.tampons[def.v[i]]; }
    if (!buf) return null;
    const libre = !def.fixe && SONS[id], dist = o.dist ?? 0;
    const r = (o.rate || 1) * (libre ? hasard(.96, 1.04) : 1), v = def.vol * (o.vol ?? 1) * (libre ? 10 ** (hasard(-1.5, 1.5) / 20) : 1);
    const s = c.createBufferSource(); s.buffer = buf; s.playbackRate.value = r;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .3; lp.frequency.value = 700 + 17000 * (1 - dist) ** 2.4;
    const g = this.gain(v), sec = this.gain(1 - .74 * dist), wet = this.gain(def.wet * (1 + .5 * dist) * (1 - .7 * dist)), fx = this.bus.fx;
    s.connect(lp).connect(g); g.connect(wet).connect(fx[def.rev]);
    if (c.createStereoPanner && !def.fixe) { const p = c.createStereoPanner(); p.pan.value = libre ? hasard(-.45, .45) : 0; g.connect(sec).connect(p).connect(fx.sortie); } else g.connect(sec).connect(fx.sortie);
    if (o.chute) { s.playbackRate.setValueAtTime(r, t0 + .9); s.playbackRate.linearRampToValueAtTime(r * .52, t0 + o.chute); lp.frequency.setValueAtTime(9000, t0 + .9); lp.frequency.exponentialRampToValueAtTime(260, t0 + o.chute); g.gain.setValueAtTime(v, t0 + o.chute * .55); g.gain.linearRampToValueAtTime(0, t0 + o.chute); }
    const duree = Math.min(o.duree || 99, o.chute || buf.duration / r);
    if (o.duree) { g.gain.setValueAtTime(v, t0 + o.duree - .8); g.gain.linearRampToValueAtTime(0, t0 + o.duree); }
    s.start(t0); s.stop(t0 + duree + .05);
    const x = { fin: t0 + duree, auto: o.auto, arreter: (f = .35) => { try { this.vers(g.gain, 0, f); s.stop(c.currentTime + f * 1.6); } catch {} x.fin = 0; } };
    s.onended = () => { this.voix = this.voix.filter(y => y !== x); };
    this.voix.push(x); if (this.voix.length > 16) this.voix.shift().arreter(.25);
    if (def.fixe) this.roleJusqua = x.fin + 1;
    if (def.fort && dist < .6) this.effacer(t0, Math.min(duree, 5));
    return x;
  },
  effacer(t, d) { const p = this.bus.efface.gain; p.setTargetAtTime(.5, t, .05); p.setTargetAtTime(1, t + d * .75, .5); },

  tambour() {
    const c = this.ctx, s = c.createBufferSource(), g = this.gain(0, this.bus.fx.sortie); s.buffer = this.tampons.boucle_tambour; s.loop = true; s.loopStart = .2; s.loopEnd = 4.2;
    s.connect(g); s.start(0, .2); g.gain.setValueAtTime(.35, c.currentTime); g.gain.linearRampToValueAtTime(1, c.currentTime + 3.5);
    const x = { fin: Infinity, arreter: (f = .05) => { this.vers(g.gain, 0, f); s.stop(c.currentTime + .3); x.fin = 0; this.voix = this.voix.filter(y => y !== x); } };
    this.voix.push(x); return x;
  },
  // longue note triste
  noteTenue(t, d, f = 293.66) {
    const c = this.ctx, g = this.gain(0), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .9); g.gain.setValueAtTime(.16, t + d * .5); g.gain.linearRampToValueAtTime(0, t + d);
    const os = [[f, -4], [f, 5], [f / 2, 0], [f * 1.189, 2]].map(([q, u]) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.detune.value = u; o.connect(lp); o.start(t); o.stop(t + d + .1); return o; });
    lp.connect(g); g.connect(this.bus.fx.sortie); g.connect(this.bus.fx.vallee);
    const x = { fin: t + d, arreter: (e = .3) => { this.vers(g.gain, 0, e); os.forEach(o => { try { o.stop(c.currentTime + e * 2); } catch {} }); } };
    this.voix.push(x); os[0].onended = () => { this.voix = this.voix.filter(y => y !== x); };
  },

  // ── Gestes du MJ ──
  apres(sec, fn) { const id = setTimeout(() => { this.minuteries.delete(id); fn(); }, sec * 1000); this.minuteries.add(id); return id; },
  oublier() { this.minuteries.forEach(clearTimeout); this.minuteries.clear(); },
  couperFond(oui, sec) { this.coupe = oui; this.majPorte(sec); },
  toutArreter() {
    this.oublier(); this.voix.forEach(x => x.arreter(.06)); this.voix = [];
    const vieux = this.bus.fx.sortie; this.vers(vieux.gain, 0, .08); this.construireBruitages(); this.majVolumes(.01);
    setTimeout(() => vieux.disconnect(), 250);
    const p = this.bus.efface.gain; this.vers(p, 1, .3);
  },
  basculerSilence() {
    this.silence = !this.silence; this.suspense = 0; this.coupe = false;
    if (this.silence) { this.toutArreter(); this.majPorte(.08); }
    else { this.majFond(.1); this.majMusique(.1); this.majPorte(3); }
    return this.silence;
  },
  basculerParole() { this.parle = !this.parle; this.vers(this.bus.voix.gain, this.parle ? .316 : 1, this.parle ? .3 : 1.2); return this.parle; },
};
