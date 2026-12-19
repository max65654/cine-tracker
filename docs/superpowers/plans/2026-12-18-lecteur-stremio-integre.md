# Lecteur Stremio intégré — plan de réalisation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** « ▶ Regarder » ouvre Stremio Web dans une grande fenêtre à l'intérieur du Ciné Tracker, sur la page du titre.

**Architecture:** Un nouveau module `stp20` ajouté à la fin du grand script principal d'`index.html` (juste avant le `})();` final, au niveau des autres modules `str19…`, pour que ses fonctions soient visibles partout). Il crée une fenêtre plein écran avec une `<iframe>` vers `web.stremio.com`, gardée entre deux ouvertures. Les points d'entrée existants (`str17App`, `str15Choose`, `str19Chip`, `str16BtnLbl`, page Stremio `openIn` / bouton `open`) sont redirigés vers elle.

**Tech Stack:** JavaScript sans framework dans `index.html` (style du projet : ES5, `var`, CSS injecté par `<style>`), tests dans le navigateur intégré avec le serveur `cine-tracker` (`.claude/launch.json`, port 8765).

**Spec:** `docs/superpowers/specs/2026-12-18-lecteur-stremio-integre-design.md`

## Global Constraints
- Une seule iframe Stremio Web, réutilisée ; `allow="autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write; local-network-access; local-network; loopback-network"` + `allowfullscreen`.
- À la fermeture : iframe envoyée sur `https://web.stremio.com/#/` (coupe la vidéo) puis, si `str16On()`, `STR16.libAt=0; str16Auto();`.
- Bandeau de première connexion masqué pour de bon quand `localStorage.cineStremioPlayHint==='1'`.
- Textes en français, tutoiement, emojis comme le reste du tracker ; préfixe CSS `.stp20-`.
- L'option « Ouvrir dans l'appli Stremio » appelle l'ancien `str17App` (gardé dans `STP20_APP`).

## Review Focus
- Titre sans identifiant IMDb (`U.ok===0`) → Stremio Web s'ouvre sur sa recherche (`#/search?search=…`), pas d'erreur. Test : Task 1 étape 1 (cas recherche).
- Rouvrir un 2e titre après fermeture → même iframe, nouvelle page (pas de rechargement complet). Test : Task 1 étape 1 (même élément).
- Fermer pendant le plein écran → sortir du plein écran puis fermer, sans fenêtre fantôme. Test : Task 1 étape 1 (`stp20Close` appelle `document.exitFullscreen` si besoin).
- Échap tapé dans le tracker ferme la fenêtre ; ne ferme pas les autres fenêtres du tracker en même temps (`stopPropagation`). Test : Task 1 étape 1.
- Clic sur ▶ Regarder avant que l'identifiant IMDb soit trouvé → attend la promesse puis ouvre. Test : Task 2 étape 1.

---

### Task 1: La fenêtre Stremio intégrée

**Files:**
- Modify: `index.html` (nouveau bloc `/* 🟣 STP20 : lecteur Stremio intégré */` avant le `})();` final du script principal)

**Interfaces:**
- Produces: `stp20Open(U, title)` — `U = {app:string, web:string, ok:0|1}` (format de `str15Urls`), `title` facultatif ; `stp20Close()` ; `STP20_APP` (copie de l'ancien `str17App`).

- [ ] **Step 1: Écrire le test navigateur** (`javascript_tool`, page servie en local) :
  - `stp20Open({app:'stremio:///detail/movie/tt0111161/tt0111161',web:'https://web.stremio.com/#/detail/movie/tt0111161/tt0111161',ok:1},'Les Évadés')` → `#stp20-ov` visible, `.stp20-tt` contient « Les Évadés », `iframe.src` se termine par `/detail/movie/tt0111161/tt0111161`, `iframe.allow` contient `local-network-access`.
  - `stp20Close()` → `#stp20-ov` caché, `iframe.src === 'https://web.stremio.com/#/'`.
  - `stp20Open({…web:'https://web.stremio.com/#/search?search=Dune',ok:0})` → même élément iframe qu'avant (`===`), src = recherche.
  - Échap (`dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))`) → fermé.
- [ ] **Step 2: Lancer le test** → échoue (`stp20Open is not defined`).
- [ ] **Step 3: Écrire le module** : fenêtre (barre : `🟣` + titre, boutons `↗ Appli` → `STP20_APP(U)`, `⛶` → `requestFullscreen` sur la fenêtre, `✕` → `stp20Close`), bandeau de première fois avec « C'est fait », CSS plein écran (safe-area), Échap.
- [ ] **Step 4: Relancer le test** → tout passe, aucune erreur console nouvelle.

### Task 2: Brancher les boutons

**Files:**
- Modify: `index.html` (même bloc `stp20` pour les remplacements ; module page Stremio : `openIn` et l'action `open` du héros)

**Interfaces:**
- Consumes: `stp20Open(U,title)`, `STP20_APP` (Task 1).

- [ ] **Step 1: Écrire le test navigateur** :
  - Ouvrir une fiche de la Collection → la pastille Stremio affiche « ▶ Regarder » ; clic → `#stp20-ov` visible avec le bon `tt`.
  - `⋯` → la fenêtre de choix contient en premier « ▶ Regarder ici » ; « 📱 Ouvrir dans l'appli » appelle `STP20_APP` (vérifié en remplaçant temporairement `STP20_APP` par un espion).
  - Page 🟣 Stremio : clic sur une affiche → lecteur intégré ; « ▶ Ouvrir Stremio » → lecteur sur `#/`.
- [ ] **Step 2: Lancer le test** → échoue (libellé « Stremio », pas de lecteur).
- [ ] **Step 3: Remplacer** `str17App` (→ `stp20Open`), `str19Chip` (clic principal → `stp20Open(U, c.title)`, en attendant `c.p` si besoin), `str16BtnLbl` (libellé « ▶ Regarder » + « ✓ » si dans la bibliothèque), `str15Choose` (ajoute « ▶ Regarder ici, dans le tracker » en tête, le bouton appli → `STP20_APP`) ; dans le module page Stremio, `openIn` et `open` → `stp20Open`.
- [ ] **Step 4: Relancer le test** → tout passe ; capture d'écran de la fenêtre ouverte sur un film.
- [ ] **Step 5: Proposer le commit** (le site est publié depuis `main` : commit/push seulement avec l'accord de l'utilisateur).
