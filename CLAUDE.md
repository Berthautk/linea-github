# Notes pour Claude Code

Ce dépôt contient plusieurs projets d'enseignement. L'app en ligne est **Rekort** (`easyprof6/`).

## Rekort (easyprof6/)

**Lire `docs/CAHIER-REKORT.md` avant de toucher au code de Rekort.** C'est le cahier de la refonte (version 14) : règles de calcul, rôles, écrans, saisie pas à pas, calendrier, fiche statistique, plan d'essai et questions encore ouvertes. Les maquettes retenues sont dans `docs/maquettes/`.

Règles fixes :

- Ne rien coder de la refonte, et ne rien mettre en ligne, sans le feu vert explicite de l'AP (le propriétaire du dépôt).
- Rien de coché d'avance dans une saisie qui compte dans les statistiques.
- Ne jamais effacer ni réécrire les données déjà saisies par les enseignants.
- Services gratuits seulement (rien qui exige une carte bancaire).
- Seul `easyprof6/site/` est publié. Ne rien mettre de privé dans ce dossier. Attention : ce dépôt GitHub est public.

Avant un commit de code dans `easyprof6/` :

```
cd easyprof6
node tools/gen-sw.mjs
npm test
node tools/extract-strings.mjs --list
```

- Changer la version dans `site/js/version.js` à chaque changement de l'app.
- Lancer `node --check` sur chaque fichier JS modifié.
- La mise en ligne (Netlify) ne se fait que si le message du dernier commit contient `[deploy]`. Ne l'écrire que sur feu vert.
- Voir aussi `easyprof6/SECURITE.md`.
