# Miso Dash

**20 villes, 20 vies et une carte postale à dénicher dans chaque étape.** Choisis le chien ou le chat et file sur les toits, de Tokyo à Moscou. Quand une flèche turquoise apparaît, descends dans l’immeuble : Miso continue sa course à l’intérieur, un étage à la fois.

![Accueil de Miso Dash : le chien en écharpe sur les toits au coucher du soleil](docs/screenshots/accueil.png)

## Le festin de Miso

C’est la fête des lanternes à Tokyo. Miso a préparé un dîner pour ses amis… mais MAUS vient d’envoyer deux drones voler le bol ! Pour sauver la fête, poursuis les drones sur les toits et défie MAUS à bord de son hélicoptère.

![Miso, le lapin et le poussin réunis devant le festin, au coucher du soleil à Tokyo](docs/screenshots/festin.png)

[Regarder le film en français (MP4, 1080p)](intro.mp4)

Ce **mini-trailer en pixel art 2D de 22,5 secondes** existe en deux versions **1080p** : Miso chien ou Miso chat. Un gros plan montre son visage pendant la course, puis la caméra révèle la rue et les toits de Tokyo. Au repas, Miso distribue des croquettes au lapin et au poussin autour du bol posé au sol. MAUS appuie sur un bouton dans le cockpit du Hind ; les drones viennent emporter le dîner. Miso tente de les intercepter, esquive un drone qui passe au premier plan et charge son grelot. Dans la poursuite finale, il détruit le drone d’escorte avant de se retrouver face au Hind, tandis que le voleur s’échappe avec le bol.

Miso conserve le visage, le pelage et le foulard de l’accueil. Ses quatre pattes sont articulées et ses poses de saut suivent sa trajectoire. Trois lieux se succèdent : la rue commerçante en travelling, la place aux lanternes et le panorama des toits de Tokyo. Les six séquences sont dessinées sur une grille **480 × 270**, animée à **24 images par seconde**, puis agrandie quatre fois au plus proche voisin. Les sous-titres courts suivent la langue choisie, français ou anglais. Le film démarre avant ta première course ; cette nouvelle version est aussi proposée une fois aux joueurs qui avaient déjà vu le prologue précédent, sans toucher à leur progression. La **pellicule** en haut de l’accueil permet de le revoir. Appuie sur **Espace** pour mettre en pause ou sur **Échap** pour passer. Le chrono attend la fin du film.

## Première course

Ouvre **Tour du monde** et choisis Tokyo. Emprunte la première rampe pour trouver l’enveloppe. Chaque carte postale rapporte cinq croquettes et une vie, dans la limite de vingt. Sur les toits, ramasse trois croquettes en un saut pour activer l’aimant, ou seize au total pour déclencher le turbo.

| Le voyage | Les raccourcis |
| :--- | :--- |
| ![La carte du monde et ses vingt escales](docs/screenshots/carte.png) | ![À Tokyo, le chien court dans un appartement en direction d’une carte postale](docs/screenshots/tokyo.png) |
| **Tokyo → Moscou** · Choisis une étape ou lance le dé pour tirer une autre ville au sort. | **Tokyo** · Remonte sur le toit ou explore l’étage du dessous. |
| ![Le chat en plein saut devant le Sacré-Cœur et la tour Eiffel](docs/screenshots/paris.png) | ![À Shanghai, MAUS à bord du Hind prépare une onde de choc](docs/screenshots/duel.png) |
| **Paris** · Enchaîne les sauts au-dessus de la Seine. | **Shanghai** · Esquive les attaques de MAUS et vise le cockpit quand le blindage s’ouvre. |

Même si tu rejoues la même ville, les toits, les passages dans les immeubles, les croquettes et les drones changent à chaque départ. Les points de repère de la ville et le nombre de duels restent les mêmes.

Envie d’une partie rapide ? **Libre** propose une course sans fin. Dans **Défi**, tente de battre ton record du jour sur 300 m. Ces deux modes choisissent également le décor parmi les vingt villes. Tes records, tes cartes et tes achats restent dans ton navigateur.

## Aide et paramètres

Ouvre **?** pour regarder trois séquences enregistrées dans le jeu. La commande s’allume au moment du geste : saute à Paris, traverse les étages à Tokyo ou esquive le barrage à Shanghai. Mets en pause, déplace le curseur ou passe au ralenti **0,5×** pour revoir le timing.

La **roue dentée** de l’accueil et le menu **Pause** donnent accès aux mêmes réglages : français ou anglais, son général, volumes de la musique et des effets, repères lumineux sur les toits, commandes à gauche ou à droite et distance du balayage tactile. Tes préférences restent sur cet appareil.

| Revoir un geste | Adapter le jeu |
| :--- | :--- |
| ![La descente dans un immeuble de Tokyo avec le repère de touche dans le guide](docs/screenshots/guide.png) | ![Paramètres du jeu : langue, son, repères et commandes](docs/screenshots/parametres.png) |

## Commandes

| Action | Ordinateur | Écran tactile |
| :--- | :--- | :--- |
| Sauter, puis sauter à nouveau en vol | Espace, ↑ ou clic | Toucher, puis toucher à nouveau |
| Entrer, descendre ou plonger | ↓ ou S | Balayer vers le bas |
| Monter d’un étage | ↑ ou Espace | Balayer vers le haut |
| Accélérer ou regagner le toit | Maj ou D | Balayer vers la droite |
| Déclencher l’impulsion en duel | E à pleine charge | Bouton IEM |
| Pause | Échap ou P | Bouton pause |

<details>
<summary><strong>Une petite pause avant de repartir ?</strong></summary>

Sur l’accueil, passe la souris sur Miso ou touche-le. Le chien répond par un aboiement, parfois deux de suite ; le chat miaule. Si le navigateur attend une première interaction pour jouer la musique, clique ou touche l’écran.

| Le chien | Le chat |
| :---: | :---: |
| ![Miso qui aboie pendant une caresse](docs/screenshots/aboiement.png) | ![Le chat ferme les yeux et un cœur apparaît pendant une caresse](docs/screenshots/caresse.png) |

</details>

## Jouer en local

Le jeu utilise JavaScript, Canvas 2D et Web Audio. Il n’y a rien à compiler. Depuis la racine du dépôt, démarre un serveur statique :

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Ouvre [localhost:8000](http://127.0.0.1:8000/) dans un navigateur récent. Le serveur permet de charger les modules JavaScript.

<details>
<summary><strong>Actualiser les captures du README</strong></summary>

Les dix images sont prises dans le jeu à 1 280 × 720. Les outils de capture nécessitent Node.js et Chromium. Pour le préparer une fois :

```sh
npm ci
npx playwright-core install chromium
```

Après une évolution visuelle, lance `npm run screenshots`. Le [script](tools/screenshots.cjs) rejoue les scènes au clavier et à la souris dans un profil vierge, puis remplace les PNG dans [docs/screenshots](docs/screenshots) si le parcours aboutit. Vérifie ces images et inclus les changements dans le même commit que le jeu.

Pour actualiser les démonstrations de l’aide, installe également FFmpeg avec les encodeurs libvpx-vp9 et libx264, puis exécute `npm run clips`. Le [script vidéo](tools/capture.cjs) joue trois parties, capture le canevas du jeu et génère les versions WebM et MP4. Si tu changes la chronologie des touches, ajuste aussi les repères de [guide.js](guide.js).

</details>

<details>
<summary><strong>Recréer le film et sa bande-son</strong></summary>

Le [montage Canvas 2D](tools/pixel-film/film.js) enchaîne les six séquences de 3,75 secondes. Les [personnages](tools/pixel-film/cast.js), les [trois lieux](tools/pixel-film/locations.js) et les [toits](tools/pixel-film/sets.js) fournissent les dessins animés dans ces plans. Le [rendu](tools/pixel-film/render.cjs) capture les versions chien et chat à leur résolution native de 480 × 270. Il faut Node.js, `playwright-core` et son Chromium, Python 3 avec NumPy, SciPy et SoundFile, ainsi que FFmpeg avec FFV1, libvpx-vp9, libopus, libx264, AAC et les filtres `ass` et `loudnorm`. La police DejaVu Sans sert aux sous-titres du MP4 ; la police Jersey du dépôt est utilisée pendant le rendu.

Depuis la racine du dépôt, après la préparation de Chromium décrite ci-dessus :

```sh
node tools/pixel-film/render.cjs --review
```

Cette première commande vérifie qu’une image reste identique après le rendu d’une autre scène, puis produit **48 PNG de contrôle** dans `tools/pixel-film/renders/` : quatre instants par séquence, pour chaque animal. Vérifie ces images avant de lancer le rendu complet et l’encodage :

```sh
node tools/pixel-film/render.cjs
python3 tools/pixel-film/encode.py
```

Le rendu complet recrée les images de contrôle et capture 540 images par animal dans les intermédiaires FFV1 `dog.mkv` et `cat.mkv`. L’[encodage](tools/pixel-film/encode.py) agrandit les pixels au plus proche voisin vers 1 920 × 1 080 et remplace `dog-intro.webm`, `cat-intro.webm` et `intro.mp4` à la racine du jeu. Les WebM utilisent les sous-titres français ou anglais du lecteur ; le MP4 autonome intègre les sous-titres français de [story.js](story.js).

Si `renders/dog.wav` ou `renders/cat.wav` manque, l’encodage appelle automatiquement la [partition et les bruitages](tools/pixel-film/score.py). Pour les recalculer après une modification sonore, exécute `python3 tools/pixel-film/score.py .` avant l’encodage. Les scripts réutilisent les aboiements et le miaulement déjà présents dans le jeu. Le rendu et l’encodage acceptent `--app chemin/du/jeu` pour désigner une autre racine ; le dossier `renders/` reste à côté des scripts.

</details>

## Crédits

- Code du jeu : [licence Apache 2.0](LICENSE).
- Police **Jersey 10** : The Soft Type Project Authors, [SIL Open Font License 1.1](OFL.txt).
- Musique du jeu : *Correspondances*, [partition et synthèse Web Audio](music.js).
- Miaulement : [Cat Meow 3.wav](https://freesound.org/people/Sadiquecat/sounds/814891/) de Sadiquecat, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Extrait raccourci, filtré et ajusté en volume pour le jeu.
- Aboiements : [Jack Russell barks.wav](https://freesound.org/people/cribbler/sounds/396307/) de cribbler, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Deux extraits filtrés et ajustés en volume, joués seuls ou en duo.
