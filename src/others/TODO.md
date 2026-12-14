
# FG-ToolWatcher — TODO LIST for V1
## Dernière mise à jour : 2026-12-14


# 🔴 PRIORITÉ 1 — FACTORISATION
[ ] refactor & optimiser !!!


# 🔴 PRIORITÉ 1.1 — BACKEND
[ ] TODO


# 🔴 PRIORITÉ 1.2 — FRONTEND
[ ] Refactoriser / optimiser le GUI


# 🟡 PRIORITÉ 2 — SYSTÈME DE BUILD, DISTRIBUTION & MISES À JOUR
[ ] requirements.txt complet et à jour
[ ] Configurer GitHub Actions pour build automatique :
      - Fichier .github/workflows/build.yml
      - Runner windows-latest
      - Déclenché sur git tag v*
      - Upload .exe dans GitHub Releases automatiquement
[ ] Créer updater.py et le compiler séparément en updater.exe
      - Inclure updater.exe dans le .spec comme data ou binaire séparé
[ ] Implémenter notification de nouvelle version app dans l'UI (bannière ou popup)
      - Bouton "Voir les notes de version" → ouvre GitHub Releases dans navigateur
[ ] Brancher le bouton "Rechercher des mises à jour" dans system.py


# 🟡 PRIORITÉ 3 — REPO GITHUB
[ ] Structurer le repo pour un look pro
[ ] Ajouter code of conducts + contributing
[ ] Doc utilisateur / developpeur
[ ] Trello ?


# 💡 IDÉES / PLUS TARD
[ ] Travailler sur une demo (pour le portfolio et/ou les personnes intéressées par le projet Filon / ToolWatcher)
[ ] Module IA — reconnaissance titre/prix via LLM local (Ollama + moondream) -> ? A réfléchir
      → Fallback si JSON-LD absent ET aucun sélecteur CSS ne match -> ? A réfléchir
[ ] Page analytics — visualiser l'évolution des prix dans le temps (graphe) -> +++
[ ] Export PDF du rapport de prix en plus du XLSX -> donner cette possibilité via version WEB ???? (cf point juste au dessus)
[ ] Mode dark/light theme ? -> En dernier lieu
[ ] API mode — lancer les watchers via CLI sans GUI (déjà partiellement là avec Launcher.py --loader) -> interessant, why not
