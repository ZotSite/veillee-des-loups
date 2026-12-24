// ───────── Cartes : le MJ montre au lieu de parler ─────────
// Les images dessinées ou photographiées restent dans le téléphone (IndexedDB), les noms dans localStorage.
const Cartes = (() => {
  const BASE = {
    roles: [['villageois', 'Villageois'], ['loup', 'Loup-Garou'], ['voyante', 'Voyante'], ['sorciere', 'Sorcière'], ['chasseur', 'Chasseur'], ['cupidon', 'Cupidon'], ['amoureux', 'Amoureux'], ['fille', 'Petite Fille'], ['voleur', 'Voleur'], ['capitaine', 'Capitaine']],
    signes: [['reveil', 'Réveille-toi'], ['dors', 'Rendors-toi'], ['qui', 'Désigne quelqu’un'], ['oui', 'Oui'], ['non', 'Non'], ['victime', 'La victime'], ['vie', 'Potion de vie ?'], ['mort', 'Potion de mort ?']],
  };
  const W = 500, H = 700;
  let meta = Stockage.lire('cartes', null) || {}; meta.noms ||= {}; meta.ajouts ||= { roles: [], signes: [] };
  const images = {}, urls = {};
  let edition = false, tourne = false;
  const garderMeta = () => Stockage.ecrire('cartes', meta);

  const liste = sec => [...BASE[sec].map(([id, nom]) => ({ id, nom: meta.noms[id] || nom, base: nom })), ...meta.ajouts[sec].map(id => ({ id, nom: meta.noms[id] || 'Ma carte' }))];
  const trouver = id => { for (const s in BASE) { const c = liste(s).find(c => c.id === id); if (c) return { ...c, sec: s }; } return null; };
  const dessin = id => urls[id] ? `<img src="${urls[id]}" alt="">` : ART.D[id] ? ART.D[id]() : '';

  async function charger() {
    try { for (const x of await Stockage.cartes()) { images[x.id] = x; urls[x.id] = URL.createObjectURL(new Blob([x.img], { type: x.type })); } } catch {}
  }
  async function garderImage(id, blob) {
    const img = await blob.arrayBuffer(), x = { id, img, type: blob.type };
    await Stockage.garderCarte(x); images[id] = x; if (urls[id]) URL.revokeObjectURL(urls[id]); urls[id] = URL.createObjectURL(blob);
  }
  async function jeterImage(id) { try { await Stockage.jeterCarte(id); } catch {} delete images[id]; if (urls[id]) URL.revokeObjectURL(urls[id]); delete urls[id]; }

  // ── la boîte à cartes ──
  function ouvrir(msg = '') {
    const d = $('cartes'), tuile = c => `<button class="ctuile taille" data-carte="${c.id}"><span class="cimg">${dessin(c.id)}</span>${net(c.nom)}${edition ? `<span class="crayon">${ico('crayon')}</span>` : ''}</button>`;
    const plus = s => edition ? `<button class="ctuile cplus" data-ajout="${s}"><span class="cimg">${ico('plus')}</span>Nouvelle carte</button>` : '';
    d.innerHTML = `<div class="cboite">${tete('tCartes', 'Montrer sans parler').replace('<button data-fermer', `<button class="mini" id="cModifier" aria-pressed="${edition}">${edition ? 'Terminé' : 'Modifier'}</button><button data-fermer`)}
      <p class="cnote" role="status">${msg ? `<b>${net(msg)}</b>` : edition ? 'Touche une carte pour la redessiner, la renommer ou y mettre une photo.' : 'Touche une carte : elle s’affiche en grand. Touche encore pour la cacher.'}</p>
      <h3>Les rôles</h3><div class="cgrille">${liste('roles').map(tuile).join('')}${plus('roles')}</div>
      <h3>Les signes</h3><div class="cgrille">${liste('signes').map(tuile).join('')}${plus('signes')}</div></div>`;
    if (!d.open) d.showModal();
  }
  $('cartes').addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.id === 'cModifier') { const haut = $('cartes').scrollTop; edition = !edition; ouvrir(); $('cartes').scrollTop = haut; return; }
    if (b.dataset.ajout) { editer(null, b.dataset.ajout); return; }
    if (b.dataset.carte) edition ? editer(b.dataset.carte) : montrer(b.dataset.carte);
  });
  $('cartes').addEventListener('close', () => { edition = false; });

  // ── la carte en grand ──
  function montrer(id) {
    const c = trouver(id), d = $('montre'); if (!c) return;
    d.innerHTML = `<div class="mcarte"><div class="mimg">${dessin(id)}</div><p class="mnom">${net(c.nom)}</p></div>
      <div class="mbas"><button data-tourner>${ico('tourner')}Retourner</button><button data-fermer>${ico('fermer')}Cacher</button></div>`;
    d.classList.toggle('tourne', tourne); d.showModal();
  }
  $('montre').addEventListener('click', ev => {
    if (ev.target.closest('[data-tourner]')) { tourne = !tourne; $('montre').classList.toggle('tourne', tourne); return; }
    $('montre').close();
  });

  // ── l'éditeur ──
  let ed = null; // { id, sec, ctx, annuler: [], modifie, couleur, taille }
  const COULEURS = [['#E9DCC6', 'Crème'], ['#8FA9BF', 'Lune'], ['#E0672F', 'Braise'], ['#B0412F', 'Sang'], ['#0B0908', 'Gomme']];
  const TAILLES = [[6, 'Fin'], [16, 'Moyen'], [38, 'Gros']];
  const chargerImage = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; });
  async function peindreOrigine(id) {
    const ctx = ed.ctx; ctx.fillStyle = '#0B0908'; ctx.fillRect(0, 0, W, H);
    if (!ART.D[id]) return;
    const s = ART.D[id]().replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" `);
    try { ctx.drawImage(await chargerImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s)), 0, 0, W, H); } catch {}
  }
  function couvrir(img) { // remplit toute la carte, comme une photo recadrée
    const k = Math.max(W / img.width, H / img.height), w = img.width * k, h = img.height * k;
    ed.ctx.fillStyle = '#0B0908'; ed.ctx.fillRect(0, 0, W, H); ed.ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  }
  async function editer(id, sec) {
    const c = id ? trouver(id) : null, d = $('dCarte');
    ed = { id, sec: c?.sec || sec, annuler: [], modifie: false, couleur: ed?.couleur || COULEURS[0][0], taille: ed?.taille || TAILLES[1][0] };
    const base = c?.base, perso = !!images[id];
    d.innerHTML = tete('tCarte', c ? 'Modifier la carte' : 'Nouvelle carte')
      + `<input type="text" id="nomCarte" maxlength="24" aria-label="Nom de la carte" placeholder="Nom de la carte, par exemple Ancien" value="${c ? net(c.nom) : ''}">
      <canvas class="toile" id="toile" width="${W}" height="${H}" aria-label="Dessin de la carte"></canvas>
      <div class="pinceaux">${COULEURS.map(([v, n]) => `<button class="pastille ${v === '#0B0908' ? 'gomme' : ''}" data-couleur="${v}" style="background:${v}" aria-label="${n}" aria-pressed="${v === ed.couleur}"></button>`).join('')}
      <div class="seg">${TAILLES.map(([v, n]) => `<button data-taille="${v}" aria-pressed="${v === ed.taille}">${n}</button>`).join('')}</div></div>
      <div class="outilsCarte"><button class="second taille" data-o="annuler">Annuler un trait</button><button class="second taille" data-o="vider">Tout effacer</button>
      ${ART.D[id] ? '<button class="second taille" data-o="origine">Dessin d’origine</button>' : ''}<label class="second taille fichier">Photo ou image<input type="file" accept="image/*" id="photoCarte" aria-label="Choisir une photo ou une image"></label></div>
      <p class="note" id="noteCarte" role="status"></p>
      <div class="pile"><button class="plein taille" data-o="garder">Garder la carte</button>
      ${base && (perso || meta.noms[id]) ? '<button class="second taille" data-o="defaut">Revenir à la carte d’origine</button>' : ''}${id && !base ? '<button class="second taille" data-o="supprimer">Supprimer cette carte</button>' : ''}</div>`;
    const t = $('toile'); ed.ctx = t.getContext('2d'); ed.ctx.lineCap = ed.ctx.lineJoin = 'round';
    if (perso) { try { ed.ctx.drawImage(await chargerImage(urls[id]), 0, 0, W, H); } catch { await peindreOrigine(id); } } else await peindreOrigine(id);
    brancherToile(t); $('photoCarte').onchange = photo;
    if (!d.open) d.showModal();
  }
  function retenir() { ed.annuler.push(ed.ctx.getImageData(0, 0, W, H)); if (ed.annuler.length > 12) ed.annuler.shift(); ed.modifie = true; }
  function brancherToile(t) {
    let dernier = null;
    const point = ev => { const r = t.getBoundingClientRect(); return [(ev.clientX - r.left) * W / r.width, (ev.clientY - r.top) * H / r.height]; };
    const trait = (a, b) => { const x = ed.ctx; x.strokeStyle = ed.couleur; x.lineWidth = ed.taille; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); };
    t.onpointerdown = ev => { ev.preventDefault(); t.setPointerCapture(ev.pointerId); retenir(); dernier = point(ev); trait(dernier, [dernier[0] + .1, dernier[1]]); };
    t.onpointermove = ev => { if (!dernier) return; for (const e of ev.getCoalescedEvents?.() || [ev]) { const p = point(e); trait(dernier, p); dernier = p; } };
    t.onpointerup = t.onpointercancel = () => { dernier = null; };
  }
  async function photo(ev) {
    const f = ev.target.files[0]; if (!f) return;
    try { const img = await (window.createImageBitmap ? createImageBitmap(f) : chargerImage(URL.createObjectURL(f))); retenir(); couvrir(img); $('noteCarte').textContent = 'Photo posée. Tu peux dessiner par-dessus.'; }
    catch { $('noteCarte').textContent = 'Cette image ne peut pas être lue. Essaie une photo JPG ou PNG.'; }
    ev.target.value = '';
  }
  $('dCarte').addEventListener('click', async ev => {
    const b = ev.target.closest('button'); if (!b || !ed) return; const { couleur, taille, o } = b.dataset;
    if (couleur || taille) { if (couleur) ed.couleur = couleur; else ed.taille = +taille; b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    if (o === 'annuler') { const p = ed.annuler.pop(); if (p) ed.ctx.putImageData(p, 0, 0); }
    if (o === 'vider') { retenir(); ed.ctx.fillStyle = '#0B0908'; ed.ctx.fillRect(0, 0, W, H); }
    if (o === 'origine') { retenir(); await peindreOrigine(ed.id); }
    if (o === 'garder') {
      const nom = $('nomCarte').value.trim(), c = ed.id ? trouver(ed.id) : null;
      if (!ed.id && !nom && !ed.modifie) { $('noteCarte').textContent = 'Donne-lui un nom, ou dessine quelque chose.'; return; }
      const id = ed.id || 'moi_' + Date.now().toString(36);
      try {
        if (ed.modifie || !ed.id) await garderImage(id, await new Promise((ok, non) => $('toile').toBlob(x => x ? ok(x) : non(), 'image/jpeg', .9)));
        if (nom && nom !== c?.base) meta.noms[id] = nom; else delete meta.noms[id];
        if (!ed.id) { meta.noms[id] = nom || 'Ma carte'; meta.ajouts[ed.sec].push(id); }
        garderMeta(); $('dCarte').close(); ouvrir('C’est gardé.');
      } catch { $('noteCarte').textContent = 'Le téléphone refuse de garder cette image. Libère de la place, ou quitte la navigation privée.'; }
    }
    if (o === 'defaut') { await jeterImage(ed.id); delete meta.noms[ed.id]; garderMeta(); $('dCarte').close(); ouvrir('La carte d’origine est revenue.'); }
    if (o === 'supprimer') {
      if (b.dataset.sur !== '1') { b.dataset.sur = '1'; b.textContent = 'Touche encore pour supprimer'; return; }
      await jeterImage(ed.id); delete meta.noms[ed.id]; meta.ajouts[ed.sec] = meta.ajouts[ed.sec].filter(x => x !== ed.id); garderMeta(); $('dCarte').close(); ouvrir('Carte supprimée.');
    }
  });

  charger();
  return { ouvrir, montrer };
})();
$('ouvrirCartes').innerHTML = ico('carte');
$('ouvrirCartes').onclick = () => Cartes.ouvrir();
$('versCartes').onclick = () => Cartes.ouvrir();
