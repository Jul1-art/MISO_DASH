# Le festin de Miso — refonte dessinée en 2D

22,5 secondes, 540 images par animal à 24 images/s. Le dessin natif
640 × 360 est agrandi exactement trois fois au plus proche voisin.
Aucun rendu 3D. La caméra recadre des dessins 2D sur des rectangles entiers.

La palette du jeu sert de fil conducteur : ombres prune, pelage roux/crème,
foulard turquoise, vitrines ambrées et ciel violet/abricot. Le chien et le
chat sont redessinés ensemble pour donner une anatomie cohérente, un museau
propre à chaque animal et des pattes qui participent réellement à la course.

## Dessins et animation

- actors.js : chien/chat ; quatre membres, hanches/épaules, museau, oreilles,
  queue et rubans. Course calculée par la distance, saut en trois temps,
  réception comprimée, glissade basse et patte tendue puis repliée.
- props.js : lapin, poussin, pilote, drone, bol et croquettes. Les formes
  sont d’abord dessinées en pixels entiers dans une couche native ; seul
  le dessin complet est agrandi, pour garder les contours nets.
- places.js : rue commerçante, jardin du festival et toits de Tokyo.
  La rue défile selon la même distance que la foulée ; les toits cachent
  explicitement leur sol dans le fossé et laissent voir la ville derrière.
- film.js : trajectoires, timing, cadrage et effets de toutes les actions.

## Montage

| Temps | Action | Cadre et son |
|---|---|---|
| 0–3,75 s | Miso court dans la rue du festival ; façades et lampions passent autour de lui. | Portrait en travelling, révélation de la rue, enseigne au premier plan. Pas, clochettes, fête. |
| 3,75–7,50 s | Miso tend la patte, verse des croquettes puis la replie. Lapin et poussin attrapent deux bouchées, bondissent et réagissent à une ombre. | Gros plan du geste puis ensemble du jardin. Croquettes sèches, tintements, passage du rotor. |
| 7,50–11,25 s | Le Hind arrive au-dessus de la ville. MAUS actionne un bouton, retire la main puis rit. | Hind en profil, cockpit, insert uniquement sur la main, retour visage. Contact à 9,10 s et rire à 9,52 s. |
| 11,25–15,00 s | Le drone descend, ferme ses pinces sur les deux côtés du bol et s’élève. Miso tente un bond pour le récupérer ; le voleur s’éloigne. | Plan du bol et des réactions, puis ensemble. Verrouillage à 12,68 s, moteurs qui remontent. |
| 15,00–18,75 s | Miso se couche en glissade sous un drone et un tir, charge son grelot puis repart au galop. | Cadre proche puis rue défilante. Frottement, souffle de passage et voix propre au chien/chat à 16,28 s. |
| 18,75–22,50 s | Préparation, saut entre deux toits, impulsion du grelot et réception. Le drone d’escorte est écarté ; le bol reste hors de portée. Le Hind bloque la route. | Saut lié au fossé mobile, impulsion à 19,93 s et impact à 20,57 s. Freinage, face-à-face et titre. |

Le freinage intègre la vitesse au lieu d’inverser le décor. Le temps du film
est l’unique horloge ; les rendus isolés doivent être identiques après un
changement de scène ou d’animal. Les contrôles de rendu produisent les
48 images de scène et, avec --audit, 96 vues supplémentaires réparties
sur les actions pour vérifier les contacts et les phases du mouvement.

## Intégration

Révision de première lecture : anime.redraw2d.v1. La progression du jeu
reste conservée. Pause, passage et relecture depuis la pellicule de
l’accueil restent disponibles ; sous-titres FR/EN pilotés par le temps
réel de la vidéo. Les WebM sont sans texte intégré et le MP4 autonome
porte les sous-titres français.

La partition originale à 128 BPM et les bruitages sont synthétisés par
score.py. Les voix des animaux réutilisent les extraits déjà présents
dans le jeu, avec leurs crédits dans le README. Voir ce dernier pour
les prérequis, le rendu déterministe et l’encodage des trois livraisons.
