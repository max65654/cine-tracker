# Horaires des résumés et des génériques

Contains data from IntroDB (introdb.app), available under the ODbL.

This derived database is itself made available under the Open Database License (ODbL) v1.0: https://opendatacommons.org/licenses/odbl/1-0/

- Source : https://data.introdb.app/latest/ (2026-12-26T06:14:29Z)
- 3898 titres, 167279 passages, rangés par numéro IMDb modulo 256
- `{"tt123":{"saison:épisode":[générique début, fin, résumé début, fin, fin d'épisode début, fin]}}`, en dixièmes de seconde, 0 et 0 = inconnu
- Fabriqué par `scripts/generiques.mjs` ; un générique bien plus long que ceux de sa saison est ramené à la durée habituelle
