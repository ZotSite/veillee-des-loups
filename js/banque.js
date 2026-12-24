// ───────── Banque : la liste des sons. Ajouter un son = ajouter une ligne ici + un fichier dans sons/ ─────────
// v : variantes (fichiers), vol : volume, rev : réverbération, wet : dose de réverbération
// fort : baisse l'ambiance pendant le son, fixe : jamais aucune variation (sons de rôle)
const SONS = {
  sfx_chouette:     { nom: 'Chouette', v: ['sfx_chouette1', 'sfx_chouette2'], vol: .85, rev: 'foret', wet: .5 },
  sfx_hurlement:    { nom: 'Hurlement', v: ['sfx_hurlement1', 'sfx_hurlement2', 'sfx_hurlement3'], vol: 1.15, rev: 'vallee', wet: .45, fort: 1 },
  sfx_grognement:   { nom: 'Grognement', v: ['sfx_grognement1', 'sfx_grognement2', 'sfx_grognement3', 'sfx_grognement4'], vol: 1, rev: 'foret', wet: .12, fort: 1 },
  sfx_branche:      { nom: 'Branche qui craque', v: ['sfx_branche'], vol: .95, rev: 'foret', wet: .3 },
  sfx_pas:          { nom: 'Pas dans les feuilles', v: ['sfx_pas'], vol: .75, rev: 'foret', wet: .15 },
  sfx_porte:        { nom: 'Porte qui grince', v: ['sfx_porte'], vol: .75, rev: 'foret', wet: .25 },
  sfx_volets:       { nom: 'Volets qui claquent', v: ['sfx_volets'], vol: .85, rev: 'foret', wet: .3 },
  sfx_corbeau:      { nom: 'Corbeau', v: ['sfx_corbeau'], vol: .7, rev: 'vallee', wet: .3 },
  sfx_tonnerre:     { nom: 'Tonnerre', v: ['sfx_tonnerre1', 'sfx_tonnerre2'], vol: 1.15, rev: 'vallee', wet: .2, fort: 1 },
  sfx_cloche:       { nom: 'Cloche funèbre', v: ['sfx_cloche'], vol: 1, rev: 'vallee', wet: .35, fort: 1 },
  sfx_cloches_fete: { nom: 'Cloches de fête', v: ['sfx_cloches_fete'], vol: .95, rev: 'vallee', wet: .2, fort: 1 },
  sfx_coq:          { nom: 'Coq', v: ['sfx_coq'], vol: .85, rev: 'vallee', wet: .25 },
  sfx_foule_choc:   { nom: 'Foule horrifiée', v: ['sfx_foule_choc'], vol: .95, rev: 'foret', wet: .25, fort: 1 },
  sfx_fusil:        { nom: 'Coup de fusil', v: ['sfx_fusil'], vol: 1.3, rev: 'vallee', wet: .3, fort: 1 },
  sfx_tambour_fin:  { nom: 'Coup de tambour', v: ['sfx_tambour_fin'], vol: 1, rev: 'foret', wet: .3 },
  sfx_harpe:        { nom: 'Harpe', v: ['sfx_harpe'], vol: .8, rev: 'vallee', wet: .35 },
  role_voleur:      { nom: 'Appel du Voleur', v: ['role_voleur'], vol: .8, rev: 'foret', wet: .25, fixe: 1 },
  role_cupidon:     { nom: 'Appel de Cupidon', v: ['role_cupidon'], vol: .8, rev: 'foret', wet: .25, fixe: 1 },
  role_amoureux:    { nom: 'Appel des Amoureux', v: ['role_amoureux'], vol: .8, rev: 'foret', wet: .25, fixe: 1 },
  role_voyante:     { nom: 'Appel de la Voyante', v: ['role_voyante'], vol: .8, rev: 'foret', wet: .25, fixe: 1 },
  role_fille:       { nom: 'Appel de la Petite Fille', v: ['role_fille'], vol: .8, rev: 'foret', wet: .25, fixe: 1 },
  role_loups:       { nom: 'Appel des Loups-Garous', v: ['role_loups'], vol: .85, rev: 'foret', wet: .25, fixe: 1 },
  role_sorciere:    { nom: 'Appel de la Sorcière', v: ['role_sorciere'], vol: .8, rev: 'foret', wet: .25, fixe: 1 },
};

// Rôles proposés avant la partie. L'ordre est celui des appels, modifiable par le MJ.
const ROLES = {
  voleur:   { nom: 'Voleur', son: 'role_voleur', ico: 'masque', nuit1: 1 },
  cupidon:  { nom: 'Cupidon', son: 'role_cupidon', ico: 'arc', nuit1: 1 },
  amoureux: { nom: 'Amoureux', son: 'role_amoureux', ico: 'coeur', nuit1: 1 },
  voyante:  { nom: 'Voyante', son: 'role_voyante', ico: 'oeil' },
  loups:    { nom: 'Loups-Garous', son: 'role_loups', ico: 'loup', toujours: 1 },
  fille:    { nom: 'Petite Fille', son: 'role_fille', ico: 'natte' },
  sorciere: { nom: 'Sorcière', son: 'role_sorciere', ico: 'fiole' },
  chasseur: { nom: 'Chasseur', ico: 'fusil', jour: 1 },
};

// Réglages de chaque nuit : la peur monte (nuit 4 = toutes les suivantes)
const NUITS = [
  { tension: 15, chouette: [45, 90],  grillons: .55, vent: .22, plainte: 0,   loin: .95 },
  { tension: 35, chouette: [35, 75],  grillons: .42, vent: .34, plainte: .10, loin: .7 },
  { tension: 55, chouette: [25, 60],  grillons: .16, vent: .34, plainte: .32, loin: .38 },
  { tension: 75, chouette: [60, 120], grillons: 0,   vent: .16, plainte: .58, loin: .06 },
];

// Volume de chaque couche d'ambiance selon la scène. n = nuit, t = tension (0 à 1)
const SCENES = {
  veillee: { nom: 'La veillée', court: 'Veillée', mus: .25,
    fond: () => ({ feu: .85, vent: .12, foule: .16, grillons: .16 }) },
  nuit: { nom: 'La nuit tombe', court: 'Nuit', mus: 1, decor: 1,
    fond: (n, t) => ({ grillons: n.grillons, vent: n.vent + t * .12, plainte: n.plainte + t * .1 }) },
  roles: { nom: 'Les rôles s’éveillent', court: 'Rôles', mus: .8, decor: 1,
    fond: (n, t) => ({ grillons: n.grillons * .7, vent: n.vent * .8, plainte: n.plainte * .8 + .06 + t * .08 }) },
  loups: { nom: 'Les loups', court: 'Loups', mus: 1, coeurMin: .42, decor: 1,
    fond: (n, t) => ({ vent: n.vent * .9 + .08, plainte: n.plainte * .7 + .2 + t * .2 }) },
  matin: { nom: 'Le matin', court: 'Matin', mus: .7,
    fond: (n, t, aube) => aube === 'clair' ? { aube: .85, foule: .1 } : aube === 'deuil' ? { aube: .14, vent: .24 } : { vent: .13 } },
  debat: { nom: 'Le village débat', court: 'Débat', mus: 1,
    fond: (n, t) => ({ foule: .22 + t * .2, aube: .22 * (1 - t), vent: .08 }) },
  fin: { nom: 'La fin', court: 'Fin', mus: 0,
    fond: () => ({ feu: .6, vent: .1 }) },
};
const ORDRE = Object.keys(SCENES);

// Pads de chaque scène. son = un bruitage, seq = un coup de théâtre (Partie.seq), tenu / long = geste particulier
const P = {
  chouette: { nom: 'Chouette', ico: 'chouette', son: 'sfx_chouette' },
  clocheLoin: { nom: 'Cloche au loin', ico: 'cloche', son: 'sfx_cloche', opt: { dist: .85 } },
  volets: { nom: 'Volets', ico: 'volet', son: 'sfx_volets' },
  porte: { nom: 'Porte qui grince', ico: 'porte', son: 'sfx_porte' },
  branche: { nom: 'Branche', ico: 'branche', son: 'sfx_branche' },
  pas: { nom: 'Pas', ico: 'pas', son: 'sfx_pas' },
  corbeau: { nom: 'Corbeau', ico: 'corbeau', son: 'sfx_corbeau' },
  harpe: { nom: 'Il était une fois', ico: 'livre', son: 'sfx_harpe' },
  tonnerreLoin: { nom: 'Orage au loin', ico: 'eclair', son: 'sfx_tonnerre', opt: { dist: .8 } },
  appelLoups: { nom: 'Appeler les loups', ico: 'lune', son: 'role_loups' },
  meute: { nom: 'La meute', ico: 'meute', seq: 'meute' },
  grognement: { nom: 'Grognement', ico: 'griffe', son: 'sfx_grognement' },
  derriere: { nom: 'Juste derrière', ico: 'loup', son: 'sfx_hurlement', opt: { dist: 0 } },
  stupeur: { nom: 'Stupeur', ico: 'foule', son: 'sfx_foule_choc' },
  chasseur: { nom: 'Le Chasseur tire', ico: 'fusil', son: 'sfx_fusil' },
  amoureux: { nom: 'L’amoureux meurt', ico: 'brise', seq: 'amoureux' },
  loupMort: { nom: 'Loup éliminé', ico: 'loup', seq: 'loupMort', sang: 1 },
  innocent: { nom: 'Innocent éliminé', ico: 'tombe', seq: 'innocent', sang: 1 },
  tambour: { nom: 'Tambour (tenir)', ico: 'tambour', tenu: 1 },
  murmure: { nom: 'Rumeur', ico: 'foule', seq: 'rumeur' },
  vVillage: { nom: 'Le village gagne', ico: 'cloche', seq: 'vVillage', long: 1 },
  vLoups: { nom: 'Les loups gagnent', ico: 'meute', seq: 'vLoups', long: 1, sang: 1 },
  vAmoureux: { nom: 'Les amoureux gagnent', ico: 'coeur', seq: 'vAmoureux', long: 1 },
};
const PADS = {
  veillee: () => [P.harpe, P.porte, P.clocheLoin, P.corbeau, P.volets, P.tonnerreLoin],
  nuit: () => [P.chouette, P.clocheLoin, P.volets, P.porte, P.branche, P.pas],
  loups: () => [P.appelLoups, P.meute, P.grognement, P.branche, P.pas, P.derriere],
  matin: r => [r.chasseur ? P.chasseur : P.porte, r.cupidon ? P.amoureux : P.volets, P.corbeau, P.stupeur],
  // « Loup éliminé » et « Innocent éliminé » sont dans deux coins opposés : une erreur ici gâcherait la partie
  debat: r => [P.loupMort, P.murmure, r.chasseur ? P.chasseur : P.stupeur, r.cupidon ? P.amoureux : P.corbeau, P.tambour, P.innocent],
  fin: r => [P.vVillage, P.vLoups, ...(r.cupidon ? [P.vAmoureux] : [])],
};

// Le souffleur. Aucune phrase de nuit ne contient d'information secrète.
const SOUFFLEUR = {
  veillee: ['Approchez du feu. Ce soir, personne ne rentre seul.', 'Le bois est humide et la nuit sera longue.', 'On dit que la forêt compte les habitants du village.', 'Regardez vos voisins. Vous les connaissez depuis toujours, non ?', 'Le vieux puits a encore gelé cette nuit.', 'Trois poules ont disparu. Puis le chien.', 'Personne ne parle des traces devant l’église.', 'Il reste un peu de soupe, et beaucoup de questions.'],
  nuit: ['Le dernier volet se ferme. Dehors, quelque chose a bougé.', 'Les bougies s’éteignent une à une. Fermez les yeux.', 'La lune passe derrière le clocher. Le village s’endort.', 'Le vent essaie toutes les portes.', 'Tirez la couverture. N’écoutez pas dehors.', 'Même les chiens se taisent. Dormez.', 'La brume descend de la colline et entre dans les rues.', 'Dernier regard par la fenêtre. Puis le noir.'],
  roles: ['Quelqu’un, quelque part, ne dort pas.', 'Une lampe s’allume. Une seule.', 'Des yeux s’ouvrent dans le noir.', 'Un plancher craque à l’étage.', 'Certains ont des choses à faire, la nuit.', 'Sans un bruit, une silhouette se lève.', 'La nuit garde les secrets de chacun.', 'Ne bougez pas. On pourrait vous entendre.'],
  loups: ['Ils se lèvent sans bruit.', 'La forêt retient son souffle.', 'Quelque chose marche entre les maisons.', 'Des yeux jaunes s’ouvrent, un à un.', 'Ils se reconnaissent sans dire un mot.', 'Ce soir, la faim est plus forte que la peur.', 'Griffes dehors. Silence partout.', 'La lune les appelle, et ils répondent.'],
  matin: ['Le jour se lève, mais personne n’ose sortir.', 'Une fumée monte. Puis une deuxième. On compte.', 'Ouvrez les yeux. Doucement.', 'Le boulanger frappe aux portes, une par une.', 'Le village retient sa respiration.', 'Il y a du givre sur la place, et des traces dedans.', 'Quelqu’un devrait aller voir.', 'La cloche n’a pas encore sonné. Pas encore.'],
  matinMort: ['Une porte est restée ouverte, ce matin.', 'Un bol est encore sur la table. Froid.', 'Au village, une chaise restera vide.', 'On a retrouvé un sabot, près du puits.', 'Personne n’a rien entendu. Personne ne le dit, en tout cas.', 'Le curé baisse la tête. Il a compris.', 'La neige a tout gardé en mémoire.', 'Il y a une bougie de moins à allumer ce soir.'],
  matinRien: ['On compte les voisins. On recompte. Tout le monde est là.', 'Ce matin, le pain a meilleur goût.', 'Personne ne manque. Quelqu’un a dû veiller.', 'Des griffures sur une porte. Mais la porte a tenu.', 'Le village rit trop fort. Il a eu très peur.', 'La mort est passée, et elle s’est trompée d’adresse.', 'Tout le monde est vivant. Est-ce normal ?', 'Une nuit sans deuil. Profitez-en.'],
  debat: ['L’un de vous a mal dormi. Regardez bien ses mains.', 'Qui parle le plus fort a peut-être le plus à cacher.', 'Vous avez jusqu’à la dernière bûche pour choisir.', 'Il sourit. Pourquoi sourit-il ?', 'Quelqu’un ment, et il ment bien.', 'La place est petite. Le coupable est tout près.', 'Écoutez celui qui ne dit rien.', 'Au village, on ne se trompe qu’une fois.'],
  fin: ['Le feu baisse. L’histoire se termine ici.', 'Demain, on racontera cette nuit aux enfants.', 'Le dernier mot appartient à la forêt.', 'Regardez-vous une dernière fois. Qui l’aurait cru ?', 'La lune se couche enfin.', 'Il ne reste que des cendres et des noms.', 'C’était écrit dans la neige depuis le début.', 'Rallumez les lampes. Doucement.'],
};
