# Le festin de Miso — mini-trailer pixel art 2D

22,5 secondes à 24 images/s : six plans de 3,75 secondes, soit 540 images
par animal. Le dessin natif 480 × 270 est agrandi quatre fois en
1 920 × 1 080 au plus proche voisin. Miso conserve le dessin du visage,
le pelage et le foulard de la mascotte de l’accueil. Son corps et ses
quatre membres articulés passent par des poses d’appui, de rassemblement
et d’extension. Les drones, le Hind et le titre viennent des dessins du
jeu. Les décors sont dessinés en Canvas 2D sur cette même grille.

Le montage des six séquences est centralisé dans [film.js](film.js) :
`opening`, `friends`, `villain`, `raid`, `resolve` et `chase`. Les trois
lieux extérieurs de [locations.js](locations.js) sont la rue commerçante
en travelling, la place aux lanternes et le panorama de Tokyo. Les
surfaces des toits et leur ouverture sont fournies par [sets.js](sets.js).
Le cockpit est dessiné directement dans le montage.

| Temps | Source | Action à l’image |
|---|---|---|
| 0–3,75 s | [film.js — opening](film.js) | Gros plan du visage de Miso en pleine course, puis travelling dans la rue commerçante. Le cadre s’ouvre ensuite sur les toits de Tokyo pendant un saut entre deux bâtiments. |
| 3,75–7,50 s | [film.js — friends](film.js) | Miso nourrit ses amis d’un geste de patte, devant le bol posé au sol à x=222. Les croquettes suivent deux arcs vers le lapin et le poussin ; les amis bondissent, puis une ombre annonce l’arrivée des drones. |
| 7,50–11,25 s | [film.js — villain / cockpit](film.js) | Le Hind approche, puis le plan passe au cockpit. MAUS tend la main, appuie sur le bouton et ricane ; le cadrage se rapproche de son visage. |
| 11,25–15,00 s | [film.js — raid](film.js) | Deux drones descendent vers le repas. L’un referme ses pinces sur le bol, le soulève et s’échappe. Miso bondit pour tenter de l’intercepter ; le lapin et le poussin réagissent au départ du dîner. |
| 15,00–18,75 s | [film.js — resolve](film.js) | Après un gros plan déterminé, Miso esquive un drone qui traverse le premier plan. Il poursuit sa course et charge son grelot pour la riposte à venir. |
| 18,75–22,50 s | [film.js — chase](film.js) | Miso franchit l’espace entre deux toits, évite un tir et détruit le drone d’escorte avec une impulsion du grelot. Après l’atterrissage et le freinage, le Hind lui barre la route face à face. Le titre entre ; le drone porteur s’échappe avec le bol. |

La caméra, les déplacements, les poses et les effets sont calculés à partir
du temps du plan. Chaque saut utilise une progression `jumpPhase` commune
au décollage, au passage du sommet et à la réception pour relier la pose
à la trajectoire. Le galop peut recevoir une phase de foulée issue de la
distance parcourue. Le sol et l’ouverture entre les toits partagent la
même horloge dans la poursuite ; leur défilement ralentit avec Miso lors
du freinage final. Seule cette dernière séquence détruit le drone d’escorte.

Les versions chien et chat utilisent les textes FR/EN raccourcis de
[story.js](../../story.js), synchronisés par le temps de la vidéo. La
révision de lecture est `anime.directors.v1` dans [game.js](../../game.js).
Pause, passage du film et relecture depuis l’accueil restent disponibles.
Les WebM utilisent les sous-titres du lecteur ; le MP4 autonome intègre
les sous-titres français.

La partition et les bruitages de [score.py](score.py) conservent le format
de six séquences de 3,75 secondes à 128 BPM. Les aboiements et le miaulement
réutilisent les extraits intégrés au jeu, crédités dans le README. Les
prérequis et les commandes de contrôle, rendu et encodage sont décrits
dans la section « Recréer le film et sa bande-son » du README.
