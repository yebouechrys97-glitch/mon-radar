# Instructions pour GitHub Copilot — Mon Radar

Ces consignes s’appliquent à **toutes** les tâches sur ce dépôt. Lis-les en entier avant de modifier quoi que ce soit.

## Le projet en bref

Mon Radar est une application Android (Capacitor) gratuite qui alerte des étudiants de Côte d’Ivoire sur les emplois, stages, bourses et concours qui correspondent à leur profil. Le projet est mené par un étudiant débutant : **le code doit rester simple, lisible et commenté en français**. Préfère toujours une petite modification claire à une réécriture ou à une architecture compliquée.

## Où se trouve quoi

- `index.html`, `app.js`, `styles.css`, `enhancements.css`, `sw.js` : l’interface (JavaScript sans framework, construite avec Vite). Le profil, les favoris et le score de pertinence restent sur le téléphone (`localStorage`).
- `scripts/collect_rss.py` : le collecteur, lancé toutes les 3 heures par `.github/workflows/scrape.yml`. Il lit les flux RSS/Atom (`feeds.json`), l’adaptateur `scripts/greenhouse_adapter.py` (`greenhouse-boards.json`), demande à Claude d’analyser chaque annonce (`scripts/ai_extraction.py`) puis envoie des notifications Firebase par thème « domaine × ville ».
- `data/opportunities.json` : fichier **public** lu par l’application. `data/collector-state.json` : état interne du collecteur (empreintes d’extraction, alertes déjà envoyées). Les champs internes ne doivent jamais apparaître dans le fichier public.
- `taxonomy.json` : listes fermées des domaines, villes et niveaux. Ce sont les **seules** valeurs autorisées dans les données.
- `SOURCES.md` : registre des sources. `sources-en-pause.json` : sources suspendues, non lues.
- `.github/workflows/android.yml` : construction et signature de l’APK. Nom de package Android : `ci.monradar.app` (ne jamais le changer).

## Règles non négociables

1. **Sources.** On ajoute une source seulement si ses conditions d’utilisation permettent la reprise de ses offres. Sont autorisés : un flux RSS/Atom officiel, une API publique documentée, ou le CSV de notre propre formulaire. Il est **interdit** d’aspirer (scraper) des pages HTML, de contourner une connexion, un blocage ou `robots.txt`. RMO Côte d’Ivoire reste en pause : ne remets jamais son flux et ne crée aucun lien vers son site.
2. **N’invente rien.** Ne devine jamais une URL, un jeton d’API, un nom de champ ou un nom de produit. Vérifie (réponse HTTP 200, documentation officielle) ou n’ajoute pas. Si tu ne peux pas vérifier, écris-le dans la description de la pull request sous le titre « À vérifier par le propriétaire ».
3. **Aucun secret dans le dépôt.** Les clés vivent dans les secrets GitHub : `ANTHROPIC_API_KEY`, `FIREBASE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SERVICES_JSON_BASE64`, `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`. Le dépôt est **public** : n’y écris aucune clé, aucun mot de passe, aucune information personnelle.
4. **Aucune donnée personnelle collectée.** Pas de compte, pas de statistiques d’usage, pas de suivi. Le profil de l’utilisateur ne quitte jamais son téléphone.
5. **Coût maîtrisé.** Une annonce n’est analysée par Claude qu’une seule fois, sauf si son contenu change. Ne supprime ni ne contourne `MAX_EXTRACTIONS_PER_RUN`.
6. **Pas de changement sans demande** : ne modifie ni le nom de package, ni la signature Android, ni les déclencheurs des workflows, ni les dépendances, sauf si la tâche le demande explicitement.

## Conventions de code

- Python 3.12, bibliothèque standard seulement (sauf `firebase-admin`, déjà présent). Annotations de types, fonctions courtes, messages d’erreur en français, commentaires en français.
- JavaScript : pas de framework, pas de nouvelle dépendance. Interface mobile d’abord (testée à 360 px de large), thème clair et sombre, libellés accessibles (`aria-label`, focus visible, contraste suffisant).
- Textes de l’interface en français, avec l’apostrophe typographique `’` et les guillemets `« »`.
- JSON en UTF-8, indentation de 2 espaces, saut de ligne final.
- Ne reformate pas les fichiers que la tâche ne concerne pas.

## Vérifications obligatoires avant de proposer une pull request

```bash
python -m unittest discover -s scripts -p "test_*.py" -v
npm ci && npm run build
```

- Tout changement de comportement s’accompagne d’un test dans `scripts/`, qui tourne **hors ligne** (aucun appel réseau, aucune clé).
- `scripts/test_collector_regression.py` est le filet de sécurité du collecteur : **ne modifie jamais ses assertions** pour faire passer un changement, et ne renomme pas les fonctions qu’il remplace (`fetch_feed`, `fetch_jobs`, `extract_opportunity`, `collect`).
- Les tests doivent passer avant que tu déclares la tâche terminée. Colle leur résultat dans la pull request.

## Façon de travailler

- **Une tâche = une pull request**, petite et ciblée.
- Décris la pull request **en français** avec : ce qui a changé, pourquoi, comment tu l’as testé (commandes et résultats), et la liste « À vérifier par le propriétaire ».
- Si une demande est ambiguë, ou si elle exige une autorisation extérieure (clé d’API, accord d’une source), ne devine pas : laisse un `TODO` clair et signale-le dans la pull request.
- Mets à jour `README.md` et `SOURCES.md` quand tu ajoutes ou retires une source ou une fonction.

## Définition de « terminé »

Une tâche est terminée seulement si : les critères d’acceptation de la tâche sont tous remplis, les tests passent, le site se construit, aucune règle ci-dessus n’est enfreinte, et la description de la pull request est complète.
