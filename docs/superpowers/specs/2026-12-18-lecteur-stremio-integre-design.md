# Lecteur Stremio intégré au Ciné Tracker — conception courte

Date : 18/12/2026 · validé dans la conversation (« oui, Ciné Tracker »).

## Intention
Lancer un film ou une série depuis le Ciné Tracker et le regarder avec Stremio **sans quitter le tracker** : plus besoin de jongler entre deux applis, le tracker reste le point de départ.

## Objectifs
- Sur les fiches (Collection, Attentes, Catalogue, Pour toi), le bouton Stremio devient **▶ Regarder** et ouvre une grande fenêtre, par-dessus le tracker, avec Stremio Web dedans, directement sur la page du titre (choix de la source, saison/épisode, lecture).
- Barre du haut : titre, **⛶** plein écran, **✕** fermer. (Plus de bouton « ↗ Appli » : demande de l'utilisateur du 18/12, tout s'ouvre dans le tracker.)
- Première fois : petit bandeau « connecte-toi à ton compte Stremio dans la fenêtre (une seule fois) », avec « C'est fait » pour le masquer.
- En fermant : la lecture s'arrête et la synchro Stremio est relancée (« En cours » / « Vu » comme aujourd'hui).
- Le menu ⋯ / ▾ propose « ▶ Regarder ici, dans le tracker » ; « Ouvrir dans l'appli Stremio » et « Stremio Web (onglet) » sont retirés (demande de l'utilisateur du 18/12 : rien ne doit sortir du tracker). Même un ancien réglage « ouvrir dans l'appli » ouvre maintenant le lecteur intégré.
- Page 🟣 Stremio : les affiches et « ▶ Ouvrir Stremio » ouvrent le lecteur intégré. « Reprendre » (En cours sur Stremio) aussi.

## Non-objectifs
- Pas de lecteur vidéo fait maison (pas de liste de sources dessinée par le tracker).
- Pas de changement de la synchro, du compte relié ni des catalogues.

## Contraintes
- Le moteur de lecture de Stremio sur le PC (127.0.0.1:11470) n'autorise que les sites officiels de Stremio (vérifié : pas d'en-tête CORS pour github.io) → un lecteur maison serait bloqué ; Stremio Web, lui, y a droit.
- Stremio Web accepte d'être affiché dans une fenêtre intégrée (pas d'X-Frame-Options ; testé sur github.io, page du film affichée).
- La connexion Stremio dans la fenêtre est séparée de celle de web.stremio.com en onglet (stockage partitionné du navigateur) → connexion une fois dans la fenêtre.
- Chrome récent demande l'autorisation « réseau local » pour joindre le moteur du PC depuis une fenêtre intégrée → déléguée par l'attribut `allow` de la fenêtre.
- Sur tablette/téléphone sans moteur Stremio joignable, seules les sources en lien direct jouent (limite de Stremio Web, pas du tracker).

## Approches envisagées
1. **Stremio Web dans une fenêtre intégrée (choisie)** : tout Stremio (addons, sous-titres, conversion vidéo, moteur du PC) sans rien réécrire ; s'ouvre au bon endroit grâce aux liens `#/detail/...`.
2. Lecteur maison (sources des addons + `<video>`) : bloqué par le moteur Stremio (CORS), formats MKV/AC3 souvent illisibles sans sa conversion.
3. Ouvrir l'appli Stremio (existant) : on quitte le tracker — c'est ce que l'utilisateur ne veut plus.

## Ce qui reste au constructeur
- À la fermeture, la fenêtre Stremio est retirée (la vidéo et le son s'arrêtent pour de bon) ; elle se recharge à la prochaine ouverture.
- Échap ferme la fenêtre (hors plein écran). Le bouton retour du téléphone ferme d'abord le lecteur (sans fermer la fiche dessous) ; après avoir navigué dans Stremio, ✕ ne laisse pas de « retours » fantômes.
- Zéro spoiler *Avengers: Doomsday* jusqu'au lundi 21/12/2026 14h15 : le lecteur refuse de s'ouvrir sur ce film.
