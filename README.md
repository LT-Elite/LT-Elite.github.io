# Visuels du README LT-Elite

Ce dépôt sert uniquement à héberger et actualiser les images du README de l'organisation (`assets/readme/*.svg`).
La page d'accueil redirige vers https://github.com/LT-Elite.

- `data/projects.json` : ce qui est rendu public, projet par projet (`hidden`, `showMessages`).
- `scripts/build-activity.mjs` + `scripts/readme-svg.mjs` : collecte l'activité et génère les visuels.
- `.github/workflows/activity.yml` : actualisation toutes les 30 minutes.

Pour afficher un nouveau projet, ajoute le topic `lt-showcase` à son dépôt, ou une entrée dans `data/projects.json`.
