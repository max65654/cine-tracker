# Mon Netflix — plan

**Spec :** `docs/superpowers/specs/2026-12-19-mon-netflix-design.md`
**Fichier :** `index.html`, nouveau module NF22 à la fin du script principal (après STP20). ES5, comme le reste.
**Tests :** `.superpowers/sdd/2026-12-18-lecteur-stremio-integre/t13-netflix.mjs` (banc `run.mjs`). Faux add-on et fausse API Stremio interceptés par `fetch`, vidéos de test faites avec ffmpeg dans `fx/`.

## Interfaces
- `window.CineNetflix = { play(o), open(), refresh(), enc(stream) }`
  - `o = {tt, type:'movie'|'series', vid, name, start}`, avec `vid` = `tt` pour un film, `tt:s:e` pour un épisode ;
  - `start` en secondes.
- Admin : `window.CineConfig && CineConfig.isAdmin()`. Vérifié toutes les 2 s pendant 60 s, ainsi qu'à `refresh()`. Ça pose la classe `html.nf22-me`.
- Ce qui est réutilisé :
  - `str16On`, `str16Authed('addonCollectionGet'|'datastoreGet'|'datastorePut')`, `str16Lib`, `str16Blank`, `str16Put`, `STR16.lib`, `str16Auto` ;
  - `stp20Open` (secours dans le lecteur Stremio) et `stp20Other` (exclure Clément) ;
  - `openModal(id)` pour la fiche ;
  - `CineZeroSpoil`.

## Tâches (TDD : test d'abord, le voir échouer)
1. Test t13 : onglet absent si pas admin, présent si admin ; la page montre « Reprendre » (bibliothèque) et « Ma liste » (Collection à voir).
2. Test t13 : clic sur Reprendre → lecteur du tracker ; la 1re source cassée est sautée ; la vidéo joue et repart près de l'endroit enregistré.
3. Test t13 : la progression part en `datastorePut` (timeOffset > 0) ; hors ligne, elle est gardée puis renvoyée à l'événement `online` ; ✕ ferme et coupe la vidéo.
4. Test t13 : seulement des sources « pas pour le web » → la fenêtre Stremio s'ouvre sur `#/player/…` ; le lien se relit (zlib + base64) et redonne la source.
5. Test t13 : pour l'admin, pas de pastille « ▶ Regarder » sur une fiche.
6. Code NF22 jusqu'au vert, puis toute la suite (t1 à t13).
