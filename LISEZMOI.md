# La Veillée des Loups

Une appli pour le maître du jeu du Loup-Garou : des ambiances et des bruitages pour sa narration, et des cartes à montrer la nuit sans parler.

## Lancer l'appli

Double-clique sur `index.html`. Elle s'ouvre dans le navigateur, sans serveur et sans internet.

Dans VS Code, tu peux aussi installer l'extension **Live Server**, faire un clic droit sur `index.html` puis choisir « Open with Live Server ». La page se recharge toute seule à chaque fois que tu enregistres un fichier.

## Les fichiers

| Fichier | Ce qu'il contient |
|---|---|
| `index.html` | La structure des écrans : entrée, préparation, partie, écran masqué, fenêtres |
| `css/style.css` | Tout le style : couleurs, boutons, mises en page |
| `css/polices.css` | Les polices intégrées. Ne pas modifier |
| `js/sons.js` | Les sons en base64. Ne pas modifier à la main |
| `js/banque.js` | **Le plus simple à modifier** : la liste des sons, les rôles, les scènes, les boutons de chaque scène et les phrases du souffleur |
| `js/moteur.js` | Le moteur audio : ambiances, fondus, réverbération, cœur qui bat |
| `js/partie.js` | La sauvegarde, le déroulement de la partie, le choix des boutons de chaque scène et les sons enregistrés au micro |
| `js/dessins.js` | Les icônes et les paysages en linogravure |
| `js/interface.js` | Les écrans et les boutons |
| `js/cartes-dessins.js` | Les dessins des cartes des rôles et des signes |
| `js/cartes.js` | L'écran « Montrer sans parler » et l'éditeur de cartes |

Les scripts se chargent dans l'ordre de `index.html`. Chacun utilise ce que les précédents ont défini, donc garde cet ordre.

## Modifications faciles

- **Changer une phrase du souffleur** : `SOUFFLEUR` dans `js/banque.js`.
- **Changer le volume d'un son** : la valeur `vol` dans `SONS`, dans `js/banque.js`.
- **Changer les boutons d'une scène** : dans l'appli, écran « Les sons ». Les boutons d'origine sont dans `PADS`, dans `js/banque.js`.
- **Changer les bruits qui partent tout seuls la nuit** : `DECOR` dans `js/banque.js`.
- **Ajouter une carte de base** : une ligne dans `BASE` (`js/cartes.js`) et son dessin dans `js/cartes-dessins.js`.

## Bon à savoir

- Les cartes redessinées et les sons enregistrés au micro restent dans le navigateur où ils ont été faits. Ils ne sont pas dans ce dossier.
- Si le micro refuse de marcher quand l'appli est ouverte par un double-clic, ouvre-la avec Live Server.
- Les crédits des sons sont dans l'appli : Réglages, puis « Aide du maître du jeu ».
