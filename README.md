# lt-elite.github.io

Site de présentation de LT — https://lt-elite.github.io

- `index.html` : la page (HTML/CSS/JS sans dépendance).
- `data/projects.json` : ce qui est rendu public, projet par projet (`hidden`, `showMessages`).
- `scripts/build-activity.mjs` : collecte l'activité des dépôts et écrit `data/activity.json`.
- `.github/workflows/activity.yml` : actualisation toutes les 30 minutes et déploiement GitHub Pages.

Pour afficher un nouveau projet, ajoute le topic `lt-showcase` à son dépôt, ou une entrée dans `data/projects.json`.
