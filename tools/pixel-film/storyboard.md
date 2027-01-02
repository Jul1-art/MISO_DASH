# Le festin de Miso — mini-trailer pixel art 2D

22,5 secondes à 24 images/s : six plans de 3,75 secondes, soit 540 images
par animal. Le dessin natif 480 × 270 est agrandi quatre fois en
1 920 × 1 080 au plus proche voisin. La tête, le corps, le pelage et le
foulard de Miso reprennent la mascotte de l’accueil ; les drones, le Hind
et le titre viennent des dessins du jeu. Les décors et les animations
complémentaires sont dessinés en Canvas 2D sur cette même grille.

Le montage [film.js](film.js) enchaîne les plans `opening`, `snacks`,
`villain`, `raid`, `resolve` et `chase`.

| Temps | Source | Action à l’image |
|---|---|---|
| 0–3,75 s | [action.js — opening](action.js) | Miso entre en courant sur les toits de Tokyo. Le décor défile avec le train et un poteau de premier plan. Miso saute une bouche d’aération, atterrit et sort du cadre. |
| 3,75–7,50 s | [friends.js — snacks](friends.js) | Arrivée en glissade avec le bol, freinage et lancer de croquettes. Le lapin suit les bouchées du regard et bondit ; le poussin bat des ailes. Miso saute à son tour pour attraper une croquette. |
| 7,50–11,25 s | [film.js — villain / cockpit](film.js) | Le Hind approche, puis le plan passe au cockpit. MAUS tend la main, appuie sur le bouton et ricane ; le cadrage se rapproche de son visage. |
| 11,25–15,00 s | [film.js — raid](film.js) | Deux drones arrivent au repas. Miso bondit pour intercepter le voleur, qui saisit puis soulève le bol. Un tir traverse la terrasse ; les amis réagissent et Miso repart pour un second saut. |
| 15,00–18,75 s | [film.js — resolve](film.js) | Gros plan déterminé, puis course et esquive d’un tir en sautant. Le grelot charge une impulsion qui écarte le drone ; Miso poursuit sa course. |
| 18,75–22,50 s | [action.js — chase](action.js) | Miso franchit l’espace entre deux toits, évite un tir et détruit le drone d’escorte avec une impulsion du grelot. Après l’atterrissage et le freinage, le Hind lui barre la route face à face. Le titre entre ; le drone porteur s’échappe avec le bol. |

La caméra, les déplacements, les poses et les effets sont calculés à partir
du temps du plan. Le sol et l’ouverture entre les toits partagent la même
horloge dans la poursuite. Lors du freinage final, leur défilement ralentit
avec Miso avant le face-à-face.

Les versions chien et chat utilisent les textes FR/EN raccourcis de
[story.js](../../story.js), synchronisés par le temps de la vidéo. La
révision de lecture est `anime.trailer.v1` dans [game.js](../../game.js).
Pause, passage du film et relecture depuis l’accueil restent disponibles.
Les WebM utilisent les sous-titres du lecteur ; le MP4 autonome intègre
les sous-titres français.

La partition et les bruitages de [score.py](score.py) conservent le format
de six séquences de 3,75 secondes à 128 BPM. Les aboiements et le miaulement
réutilisent les extraits intégrés au jeu, crédités dans le README. Les
prérequis et les commandes de contrôle, rendu et encodage sont décrits
dans la section « Recréer le film et sa bande-son » du README.
