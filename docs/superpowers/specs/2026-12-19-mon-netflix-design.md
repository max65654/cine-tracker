# « ▶ Mon Netflix » : clic sur un film = il se lance (design court)

Date : 19/12/2026. Validé par l'utilisateur : « Une page Mon Netflix ».

## Intention
Mon Netflix à moi dans le Ciné Tracker : je clique sur un film, il se lance tout de suite (pas de page Stremio), sur mon compte et avec mes add-ons. Ce que je regarde est enregistré (« Reprendre », appli Stremio et tracker restent d'accord). Ça doit tenir même quand la Wi-Fi est mauvaise. Pour moi seulement, pas pour Clément pour l'instant.

## Constat de départ
- La fenêtre Stremio intégrée a sa propre connexion (le navigateur la sépare du 🟣 relié pour la synchro, de l'onglet Stremio et de l'appli). Non connectée, elle n'a aucun add-on : c'était le « mauvais compte ».
- Vérifié dans le navigateur : `https://web.stremio.com/#/player/<base64(zlib(JSON de la source))>` ouvre directement le lecteur de Stremio sur une source, et la vidéo joue.

## Ce qu'on construit
- Un onglet **▶ Mon Netflix**, visible seulement pour le compte admin (moi). Rangées :
  - **▶️ Reprendre** : ma bibliothèque Stremio en cours (sans ce que Clément a regardé), barre de progression, S·É pour les séries ;
  - **📺 Mes séries en cours** : l'épisode suivant ;
  - **🎬 Ma liste** : films et séries « à voir » de ma Collection.
- Clic sur une affiche = lecture. Petit ⓘ = la fiche.
- **Lecture** : avec mon compte relié, le tracker demande les sources à mes add-ons (ceux déjà sur mon compte, rien d'ajouté ni de conseillé), puis :
  1. si une source est lisible par le navigateur (lien https, pas marquée « pas pour le web »), elle joue dans le lecteur du tracker. Celui-ci attend le chargement, réessaie, passe tout seul à la source suivante si ça bloque, reprend à la même seconde, et attend le retour de la connexion si elle coupe ;
  2. sinon, la fenêtre Stremio s'ouvre directement dans **son lecteur** sur la source (lien `#/player/…`). Les sources viennent déjà de mon compte relié : la connexion dans la fenêtre ne sert qu'à ce que Stremio y enregistre la progression. Pour les torrents, il faut l'appli Stremio ouverte sur l'appareil. Un bouton « ⏭ Autre source » passe à la suivante ;
  3. sans aucune source : message clair + bouton vers la page Stremio du titre.
- **Enregistrement** (lecteur du tracker) : progression envoyée à ma bibliothèque Stremio toutes les 10 s, à la pause et à la fermeture. Vu à 90 %. Si l'envoi échoue (Wi-Fi), c'est gardé sur l'appareil et renvoyé dès que la connexion revient. À la fermeture, la synchro du tracker se relance.
- Pour moi, la pastille « ▶ Regarder » des fiches disparaît. La rangée « Tu en es là » de la fenêtre 🟣 lance aussi la lecture directe.
- Clément : rien ne change.
- Zéro spoiler Doomsday : la lecture refuse ce film jusqu'au 21/12 14h15.

## Approches
- A. Lecteur du tracker seul : contrôle total, mais beaucoup de sources (torrents, MKV/HEVC) ne se lisent pas dans un navigateur.
- B. Toujours le lecteur de Stremio (lien direct) : tous les formats, mais aucun contrôle si ça coupe, et il faut la connexion dans la fenêtre.
- **Choisi : A, puis B en secours**. Le lecteur du tracker pour ce qu'il sait lire (c'est lui qui résiste à la Wi-Fi), le lecteur de Stremio pour le reste.

## Non-objectifs
Pas pour Clément. Aucun add-on ajouté ni conseillé. Pas de sous-titres dans le lecteur du tracker (premier jet). Le Scène Tracker n'est ni ouvert ni utilisé.
