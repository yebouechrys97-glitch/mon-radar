# Mon Radar

Mon Radar est une application Android et un site installable pour suivre les emplois, stages, bourses et concours selon une formation, des domaines choisis et une zone géographique. Le profil, les favoris et le score personnalisé restent sur le téléphone. Le moteur publie uniquement des fiches d’annonces communes, sans compte utilisateur ni base de profils.

## Fonctionnement

1. Toutes les trois heures, GitHub Actions lit les flux RSS/Atom HTTPS inscrits dans `feeds.json` et les tableaux Greenhouse déclarés dans `greenhouse-boards.json`.
2. Les doublons sont retirés par URL. Les annonces trop anciennes ou déjà expirées sont écartées.
3. Claude extrait une seule fois les domaines, les villes, le niveau, le format et trois points factuels pour chaque annonce nouvelle ou modifiée. Il ne reçoit jamais le profil d’un utilisateur.
4. Les fiches publiques sont enregistrées dans `data/opportunities.json`. L’application applique les critères du profil et calcule le score localement.
5. Sur Android, l’interface, le profil et les favoris sont dans l’APK. À l’ouverture, il garde les fiches déjà enregistrées sur le téléphone et télécharge les plus récentes depuis le site statique lorsqu’Internet est disponible. Les notifications Firebase ciblent les thèmes `domaine × ville` auxquels le téléphone a choisi de s’abonner.

Les six cartes présentes dans le prototype sont fictives et portent la mention « Exemple ». Sagemcom (filtré sur la Côte d’Ivoire) est le seul flux RSS actif. Jumia est le seul tableau Greenhouse confirmé pour des opportunités concernant la Côte d’Ivoire. RMO reste en pause jusqu’à autorisation écrite. La collecte démarre après le déploiement du workflow ; la clé Claude active les résumés et les secrets Firebase activent les alertes.

## Soumettre une opportunité

L’application propose une section « Proposer une piste » qui ouvre le formulaire Google Forms destiné aux répondants. La soumission ouvre le formulaire externe ; aucune validation automatique ni ajout automatique au catalogue n’est effectué.

Le propriétaire doit consulter et modérer les réponses directement dans Google Forms. Une feuille Google Sheets peut être liée manuellement depuis Google Forms si nécessaire, mais Mon Radar ne configure pas cette liaison et ne demande ni ne stocke les identifiants Google.

## Adaptateurs d’offres

Le collecteur peut lire l’API publique Greenhouse uniquement pour les tableaux listés dans `greenhouse-boards.json`. Chaque entrée doit fournir un nom officiel vérifiable, un `boardToken` correspondant au tableau employeur et une URL officielle HTTPS. Jumia est actuellement le seul employeur confirmé avec un tableau Greenhouse pour des postes concernant la Côte d’Ivoire. Les autres employeurs ne sont configurés que lorsqu’un lien officiel vérifiable existe. L’adaptateur ne gère pas les soumissions de candidatures ni les clés API.

ReliefWeb requiert un `appname` approuvé sur chaque requête de lecture. L’étape manuelle restante consiste à demander cet identifiant via le [formulaire officiel ReliefWeb](https://docs.google.com/forms/d/e/1FAIpQLScR5EE_SBhweLLg_2xMCnXNbT6md4zxqIB00OL0yZWyrqX_Nw/viewform?usp=header) avec une adresse professionnelle officielle, puis à attendre la réponse de ReliefWeb. Mon Radar ne soumet aucune demande et n’active aucune collecte tant que l’approbation n’a pas été reçue.

## Identité et critères

- Nom : **Mon Radar**
- Identifiant Android : **`ci.monradar.app`**
- Profil de départ de la maquette : Abidjan, Licence 2 en mathématiques appliquées, spécialité actuariat.
- Domaines, niveaux et villes : listes définies dans `taxonomy.json`.

Ces choix sont des valeurs de départ modifiables avant la première publication.

## Prévisualiser et construire le site

Prérequis : Node.js 22.12 ou plus récent et Python 3.12. Pour Android, ajoute aussi Android Studio et le SDK Android. Capacitor génère ensuite le projet natif.

```bash
npm install
npm run dev
```

Pour préparer le site statique ou les fichiers de l’application :

```bash
npm run build
```

Les fichiers compilés apparaissent dans `dist/site`. Pour générer le projet Android localement :

```bash
npm run android:add
npx cap sync android
npx cap open android
```

Le workflow GitHub Actions peut aussi créer un APK de test sans Android Studio installé sur ton ordinateur.

## Ajouter des sources

Consulte d’abord [SOURCES.md](SOURCES.md). Sagemcom propose des flux RSS et une sélection du pays ; ce flux est inscrit dans `feeds.json`. RMO reste hors collecte jusqu’à autorisation écrite. Le portail de la Fonction publique ivoirienne publie des concours, mais aucun flux RSS/Atom public n’a été confirmé pendant l’inventaire. Google Alerts documente des alertes par e-mail ; la documentation consultée ne confirme pas de flux RSS. Trouver d’autres sources ivoiriennes et des portails de bourses reste nécessaire.

Avant d’ajouter une source, confirme qu’elle publie officiellement un RSS/Atom ou une API et autorise la lecture automatisée. Le collecteur consulte aussi `robots.txt` avant chaque flux et l’ignore si la lecture n’est pas permise ou si le fichier ne peut pas être vérifié. N’ajoute pas une page HTML comme si c’était un flux et ne contourne ni connexion ni mesure anti-robot. Les sites qui ne proposent qu’une page web nécessitent un connecteur dédié, examiné séparément.

Exemple de configuration à adapter à un flux réel confirmé :

```json
{
  "feeds": [
    {
      "name": "Nom de la source officielle",
      "url": "https://organisme.example/rss.xml",
      "type": "Stage",
      "domains": ["Actuariat", "Statistiques"],
      "cities": ["Abidjan"],
      "place": "Abidjan",
      "terms": ["stage", "statistiques"],
      "deadlinePattern": "date limite\\D{0,20}(?P<date>\\d{1,2}/\\d{1,2}/\\d{4})"
    }
  ]
}
```

Les domaines, villes et types doivent correspondre à `taxonomy.json`. Laisse `cities` vide ou définis `À vérifier` si le lieu n’est pas confirmé. Les annonces sans lieu restent consultables et leur score local est réduit ; elles ne génèrent pas d’alerte push. Une date limite n’est retenue que si elle est explicitement extraite ; le collecteur ne la devine pas. La zone est filtrée par ville, sans géocodage de la distance entre quartiers ou localités.

L’objectif de la phase de sources est d’atteindre 20 annonces réelles avant de présenter la veille comme active. Les annonces Facebook, WhatsApp et les groupes privés ne sont pas récupérés.

## Activer la collecte et la publication

Place le contenu de ce dossier à la racine d’un dépôt GitHub, puis ajoute les secrets/variables suivants dans **Settings → Secrets and variables → Actions** :

| Nom | Utilisation |
| --- | --- |
| `ANTHROPIC_API_KEY` | Extraction commune des annonces. L’usage de l’API Claude peut entraîner des frais selon le compte et le volume. |
| `ANTHROPIC_MODEL` (variable, facultatif) | Modèle Claude. Sans cette variable, le collecteur utilise `claude-haiku-5-5`. |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | JSON du compte de service Firebase utilisé par le moteur pour envoyer les notifications aux thèmes. Ne le publie jamais dans le dépôt. |
| `GOOGLE_SERVICES_JSON_BASE64` | Fichier `google-services.json` de l’application Android, encodé en Base64, pour connecter l’APK au même projet Firebase. |

Dans **Settings → Pages**, choisis **GitHub Actions** comme source de publication. Le workflow `scrape.yml` effectue ensuite la collecte, construit le site et le publie selon le calendrier de trois heures ou à la demande. L’APK interroge ensuite `data/opportunities.json` et `version.json` sur ce site ; il conserve les dernières annonces sur le téléphone pour les consulter hors connexion. Si tu utilises un domaine personnalisé ou une adresse Pages différente, définis la variable GitHub `GITHUB_PAGES_URL` avec son adresse HTTPS complète. GitHub Actions peut décaler une exécution planifiée ; ce n’est pas une veille à la seconde. Les Pages d’un dépôt privé dépendent de l’offre GitHub utilisée.

La disponibilité d’un flux RSS ne donne pas automatiquement le droit de republier ses annonces sur un site ouvert. Vérifie les conditions de chaque source avant la publication. Garde toutes les clés hors du dépôt. Le fichier `.github/config/profile.json` a été retiré : le collecteur n’a plus besoin du profil.

## Firebase et alertes Android

Crée un projet Firebase, ajoute une application Android avec l’identifiant exact `ci.monradar.app`, puis récupère `google-services.json`. Encode ce fichier en Base64 et place son contenu dans le secret `GOOGLE_SERVICES_JSON_BASE64`.

Le secret `FIREBASE_SERVICE_ACCOUNT_JSON` doit contenir le JSON d’un compte de service ayant le droit d’envoyer des messages Firebase Cloud Messaging. Le moteur ne transmet aucun jeton de téléphone au dépôt. Chaque installation Android demande l’autorisation avant de s’abonner aux thèmes issus de ses choix de domaines et de ville. Android 13 et les versions ultérieures demandent une autorisation de notification au système.

L’application n’envoie pas ces choix à Claude. Les abonnements aux thèmes `domaine × ville` sont toutefois gérés par Firebase, qui voit les thèmes auxquels l’installation s’abonne.

## APK de test et mises à jour

Dans l’onglet **Actions**, lance **Construire l’application Android** pour obtenir un APK de test. Il est disponible comme artefact de cette exécution.

Pour des versions partageables et mises à jour par-dessus l’ancienne version, une même clé de signature doit être conservée en lieu sûr. Le workflow calcule le numéro Android à partir de la version inscrite dans `app-version.json`. Crée une clé de publication Android puis ajoute ces secrets GitHub :

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Ne committe jamais le fichier de signature. Modifie `app-version.json`, puis pousse une étiquette de version telle que `v0.1.1`. Le workflow `android.yml` génère l’APK signé et le publie dans une version GitHub sous le nom `MonRadar.apk`. `version.json` fournit ce lien à l’application pour afficher une mise à jour disponible.

Le bandeau peut repérer une nouvelle version, mais le téléchargement et l’installation de l’APK restent manuels hors Play Store. Le lien GitHub de téléchargement d’une version doit être accessible aux personnes qui utilisent l’application. Le compte développeur et toute diffusion sur Google Play restent à configurer séparément. L’APK de test généré manuellement n’est pas une clé de signature de publication.

## Données et limites

- Le fichier public contient uniquement le titre, la source, le lien, la description limitée, les domaines, les villes, le niveau, la date explicite et le résumé de l’annonce.
- Claude reçoit les champs de l’annonce, qui sont du texte externe non fiable ; aucune consigne trouvée dans ce texte n’est exécutée.
- Le profil, les favoris et le score calculé restent dans `localStorage` sur l’appareil.
- `data/collector-state.json` garde l’état interne du moteur (empreintes d’extraction, alertes déjà envoyées) pour qu’une annonce ne soit ni ré-analysée ni ré-notifiée à chaque passage. Il ne contient aucune donnée personnelle et n’est pas publié sur le site.
- Une nouvelle fiche sans clé Claude peut être collectée, mais elle n’aura pas de résumé extrait avant la prochaine exécution avec la clé.
- La couverture dépend entièrement des flux accessibles et autorisés. Le prototype ne promet pas de trouver toutes les offres du web.
- Il n’y a pas de comptes, de base Supabase/PostgreSQL, d’API publique de profil, de collecte de profil par le serveur ou de candidature automatique.

## Références techniques

- [Capacitor — démarrage Android](https://capacitorjs.com/docs/android) et [ajouter Capacitor à un site existant](https://capacitorjs.com/docs/getting-started).
- [Firebase — gérer les abonnements aux thèmes](https://firebase.google.com/docs/cloud-messaging/manage-topic-subscriptions) et [envoyer à un thème](https://firebase.google.com/docs/cloud-messaging/send-topic-messages).
- [Plugin Firebase Messaging pour Capacitor](https://capawesome.io/docs/sdks/capacitor/firebase/cloud-messaging/).
- [GitHub Pages avec un workflow personnalisé](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
- [API Messages Claude](https://platform.claude.com/docs/en/api/messages) et [modèles Claude](https://platform.claude.com/docs/en/models/overview).
