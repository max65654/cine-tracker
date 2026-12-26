# La grande fiche de la fluidité

Tout ce qui a été fait pour que Streamly soit fluide. **On n’enlève jamais rien d’ici** : un garde vérifie chaque ligne avant une mise en ligne et la refuse s’il en manque une.

Cette page est faite par `node fluidite/garde.mjs`. Pour ajouter une ligne, c’est dans ce fichier-là.

## 🎬 L’image du film

- **Deux bases d’horaires pour les génériques** (26/12/2026). Le bouton existe sur plus d’épisodes. Le lecteur ne lit qu’un petit fichier par série (3 Ko), jamais la base entière, et n’attend jamais plus de 2,5 secondes.
- **Les boutons « Passer » visent toujours la vidéo du moment** (26/12/2026). Avant, si la version changeait pendant que le bouton était là, le clic partait dans l’ancienne vidéo : rien ne bougeait.
- **Les boutons « Passer » ont leur place à eux** (26/12/2026). Un message du lecteur ne les retarde plus et ne les cache plus.
- **La 4K choisie n’est plus écartée à tort** (26/12/2026). Un film léger n’utilise qu’un bout de la Wi-Fi (1,5 Mo/s). Cette petite vitesse était prise pour la limite, et toutes les 4K étaient « trop lourdes » alors que la ligne donnait 6 Mo/s. Seule une vitesse mesurée à fond compte maintenant, une demi-heure. Et le départ d’une 4K n’attend plus 14 secondes d’avance pour rien.
- **On tombe un peu avant la fin du générique, jamais après** (26/12/2026). Pas une seconde de l’épisode n’est ratée, et « Revenir » reste 8 secondes.
- **Le lissage : la caméra tourne sans accroc** (24/12/2026). Un film a 24 images par seconde, un écran 60 : une image restait 2 tours d’écran, la suivante 3, et ça accrochait. Maintenant chacune reste exactement le même temps (2,5 tours). La carte graphique mélange juste les deux images quand l’écran change au milieu ; rien n’est inventé, le film garde son allure. Il ne sert pas quand ça tombe déjà juste (écran 120, vidéo à 30 ou 60).
- **La 4K va tout droit du décodeur à l’écran** (24/12/2026). L’appli ne redessine plus les images 4K : la vidéo s’affiche directement, c’est le chemin le plus léger pour la carte graphique. Mesuré dans la même lecture : 32 images perdues sur 398 sans le lissage, 103 sur 339 avec. Le lissage reste pour la 1080p.
- **L’épisode suivant est déjà ouvert quand tu cliques** (25/12/2026). Dès que le bouton « Épisode suivant » arrive, la suite commence à s’ouvrir derrière, dans la même version (même qualité, même équipe). Le clic est presque immédiat.
- **Le premier film HDR ne gèle plus au début** (26/12/2026). La toute première image HDR oblige Chrome à fabriquer ses calculs de couleurs : tout s’arrêtait 5 secondes, puis encore 4 en passant de la 1080p à la 4K. Un minuscule clip noir les fait fabriquer avant, pendant l’écran de chargement, une seule fois par version de Chrome. Mesuré sur une 4K HDR très lourde : 47 à 55 images perdues au départ avant, 0 sur 1056 après.
- **La 4K choisie reste jusqu’à la fin du film** (24/12/2026). Aucun message ne demande de prendre la 1080p.
- **Le lissage s’enlève avant de gêner, et revient tout seul** (24/12/2026). L’appareil est occupé ailleurs : le film continue sans lui, rien ne se voit. Il revient une minute après, puis cinq. Au démarrage il attend que ce soit calme.
- **Les sous-titres et la nouvelle version passent au-dessus du lissage** (24/12/2026). Sinon ils seraient cachés.
- **Mac et iPhone : plus d’image blanche ou pixelisée** (23/12/2026). Des films se disent dans un format et en contiennent un autre. On lit le vrai format dans les premières images et on corrige l’étiquette avant de les donner au navigateur.
- **Mac et iPhone un peu anciens : les films en Dolby et DTS se lancent** (24/12/2026). Avant la version 26, Safari ne sait pas refabriquer du son : presque toutes les versions françaises échouaient. Le Dolby lui est donné tel quel (Apple le lit tout seul), le reste est converti par la page, sans perte.
- **Beaucoup de monde en même temps** (24/12/2026). Pendant un film, l’appli ne demande presque plus rien à la base en ligne. À partir de 60 comptes, elle relit moins de choses à la fois. Simulé : 1000 personnes et un film chacune tiennent dans la base gratuite ; avant, 100 la dépassaient déjà. Si elle est pleine, les films continuent.
- **Tout démarre en 1080p, la 4K quand tu la choisis** (23/12/2026). La 4K demande quatre fois plus de travail à l’appareil. La belle 1080p partait donc la première, sur tous les écrans (demandé le 24/12/2026). Depuis le 26/12/2026, à ta demande, c’est la 4K (voir la ligne d’après) ; la version choisie dans « Sources » est toujours retenue pour ce titre.
- **Tout démarre dans la plus belle version, la 4K quand elle existe** (26/12/2026). Demandé le 26/12/2026. La 1080p prend sa place toute seule si la connexion ne suit pas, si cet appareil saute des images en 4K, ou sur un téléphone.
- **Les fausses versions françaises ne sont plus ouvertes avant la vraie** (26/12/2026). Une version avec dix drapeaux ou plus annonce ses sous-titres, pas son son. Elle passait pour française et s’ouvrait avant la vraie. Mesuré : l’image en 2,5 secondes au lieu de 11,4. Et quand la liste des 4K est là, l’appli n’attend plus 4 secondes.
- **Une 4K française qui arrive en retard prend la place toute seule** (26/12/2026). Un add-on lent peut la donner après les autres. Avant la première image, elle est lancée directement. Dans les 40 premières secondes, l’échange se fait sans couper le film. Une version choisie à la main n’est jamais remplacée.
- **Le film s’ouvre par le relais quand TorBox ferme sa passerelle** (26/12/2026). Sans lecture du fichier, il n’y a ni avance, ni choix de langue, ni son Dolby. Le relais rend l’adresse du fichier ; la vidéo vient toujours de TorBox en direct.
- **Des images sautent : une version plus facile prend la suite** (23/12/2026). Compté toutes les 5 secondes sur le vrai film. Deux fois de suite plus d’une image sur 25 : on change tout seul, sans coupure. Si tu as choisi la version toi-même, elle reste jusqu’à la fin, sans message.
- **Même les petites secousses sont repérées** (23/12/2026). Sur la dernière minute, plus d’une image perdue sur cent à au moins quatre moments : la version plus facile arrive, sans coupure et sans message.
- **Plus d’images par seconde quand ça existe** (23/12/2026). À qualité et langue égales, une version à 48, 50 ou 60 images par seconde passe devant.
- **La barre du lecteur ne revient que si tu bouges** (23/12/2026). Elle revenait toute seule après une mini-attente du film, ou quand quelque chose bougeait à l’écran.
- **L’appareil se souvient de ce qu’il a du mal à afficher** (23/12/2026). Par genre d’image (taille, format, HDR), pendant deux semaines, puis on redonne sa chance.
- **On évite les formats que la carte graphique ne sait pas lire** (23/12/2026). Le navigateur le dit d’avance ; sinon c’est le processeur qui rame.
- **Pas de HDR sur un écran qui n’est pas HDR** (23/12/2026). La carte graphique devrait convertir les couleurs de chaque image. À qualité égale, la version normale passe devant.
- **Rien ne se redessine sous les boutons cachés** (23/12/2026). Le temps et la barre s’écrivaient 4 fois par seconde même invisibles.
- **Les boutons cachés disparaissent vraiment** (23/12/2026). Avant ils étaient transparents, donc toujours calculés par-dessus le film.
- **Ce qui est déjà vu s’efface par gros morceaux** (23/12/2026). Et jamais au milieu d’un groupe d’images.
- **Le tracker dort pendant un film** (22/12/2026). Ses minuteurs, animations et surveillances s’arrêtent, la page derrière n’est plus dessinée.
- **L’appli ne se recharge jamais pendant un film** (23/12/2026). Une nouvelle version attend la fin.
- **Les nouveautés arrivent toutes seules** (26/12/2026). L’appli prend la nouvelle version quand tu ne fais rien, et te remet à la même page, à la même hauteur. Pendant un film : ni rechargement, ni téléchargement.
- **À deux : on se recale en douceur** (23/12/2026). Un petit écart se rattrape à 3 % au lieu de 5 %, ça ne se voit pas.

## 📶 La connexion

- **Une grande réserve d’avance** (22/12/2026). Le film arrive plus vite qu’on ne le regarde et se range : une coupure ne se voit pas.
- **Trois 4K en même temps sur la même connexion** (23/12/2026). Un film qui a déjà de la réserve ralentit son téléchargement et laisse la place aux autres.
- **Jusqu’à quatre demandes à la fois quand c’est juste** (23/12/2026). Et elles reviennent si un autre film prend la place.
- **La réserve est rangée par un petit programme à part** (23/12/2026). Écrire sur le disque ne gêne plus l’image.
- **Une Wi-Fi qui s’écroule se voit tout de suite** (23/12/2026). Une version légère est prête avant la coupure, et la belle revient après.
- **Changer de version, de langue ou de source sans coupure** (23/12/2026). 25 millièmes de seconde au plus.
- **Avancer ou reculer sans attendre** (23/12/2026). L’endroit montré du doigt arrive déjà, et ce qui est vu reste gardé.
- **Image et son lus dans l’ordre du fichier** (23/12/2026). Après un saut, plus besoin de deux gros morceaux avant la première image.
- **La bonne source est retenue** (23/12/2026). Un film déjà lancé repart sans tout rechercher.

## ✨ L’appli

- **Un clic qui enregistre calcule trois fois moins** (23/12/2026). Toute la collection était écrite deux fois et relue à chaque clic. Cocher un épisode : 5,5 millièmes de seconde au lieu de 17.
- **Les compteurs du haut ne se réécrivent plus à chaque page** (23/12/2026). Six nombres bougeaient pendant presque une seconde, pile quand la page s’ouvrait.
- **Une seule inclinaison des affiches sous la souris** (23/12/2026). Il y en avait trois en même temps, dont deux qui faisaient recalculer toute la page à chaque mouvement.
- **Les animations sans fin sont faites par la carte graphique** (23/12/2026). Lueurs, reflets et cases qui attendent bougent sans redessiner la page. Tout est dans fluidite/fluide.css.
- **Les rangées de « Regarder » loin de l’écran se reposent** (23/12/2026). Elles gardent leur hauteur exacte et reviennent avant qu’on les voie.
- **Les rangées se posent chacune à leur tour** (23/12/2026). Huit d’un coup figeaient « Regarder ».
- **Le bas des longues pages attend** (23/12/2026). Il n’est dessiné que quand on y arrive.
- **Les vidéos de fond attendent que la page soit ouverte** (23/12/2026). Et une seule à la fois.
- **Rien ne passe par-dessus un film ou un jeu** (23/12/2026). Le travail « plus tard » attend.
- **Les affiches hors de l’écran ne sont pas dessinées** (23/12/2026). La collection passe de 26 à 57 images par seconde avec 600 titres.
- **Les petits travaux passent par morceaux** (22/12/2026). Jamais plus de 5 millièmes de seconde d’un coup.
- **Le film de « Mon année » est prêt plus vite** (24/12/2026). Sa bande-son se fabrique pendant que les images arrivent, plus après elles : 5 secondes d’attente en moins.
- **Les actus se préparent quand rien ne bouge** (23/12/2026). La page est prête avant le clic.
- **La barre de verre reste seulement dans « Regarder »** (23/12/2026). Elle n’est plus dans le menu de base.

## 👀 À savoir

- Un film a 24 images par seconde. Un écran de PC en montre 60 : 24 ne rentre pas juste dans 60, alors une image reste un tout petit peu plus longtemps que la suivante. Quand la caméra tourne vite, un léger tremblement vient de là. C’est pareil sur Netflix ou en Blu-ray sur ce même écran. Depuis le 24/12/2026, le lissage l’enlève sur ordinateur. Une télé réglée sur 24 ou 120 images par seconde ne l’a pas.
- Ce qui n’est pas normal, c’est une image qui saute ou un arrêt. C’est ça que tout ce qui est au-dessus empêche.


## 🚧 Les limites

Ce qui peut ralentir une page est compté. Une nouveauté qui en ajoute est refusée.

| Ce qui est compté | Aujourd’hui | Limite |
|---|---|---|
| « tout s’anime » (transition:all) | 0 | 0 |
| animations sans fin qui redessinent la page | 8 | 8 |
| verre flouté (backdrop-filter) | 45 | 45 |
| page forcée à se recalculer (void … offsetWidth) | 41 | 41 |
| lectures de style (getComputedStyle) | 24 | 24 |
| écouteurs de la souris sur toute la page | 5 | 5 |
| minuteurs de moins d’un dixième de seconde | 1 | 1 |
| règles qui font recalculer toute la page (*+*, div+div) | 0 | 0 |
| poids de la page, en Ko | 5164 | 5400 |
