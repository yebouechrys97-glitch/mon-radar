# Inventaire initial des sources

Le collecteur accepte uniquement des flux RSS ou Atom publics en HTTPS déclarés dans `feeds.json`. Une page web officielle n’est pas automatiquement un flux et n’est pas aspirée sans autorisation.

| Source | Ce qui est confirmé | État |
| --- | --- | --- |
| RMO Côte d’Ivoire | La page des offres propose un flux RSS. | Mise en pause jusqu’à autorisation écrite ; le bloc est conservé dans `sources-en-pause.json` et absent de `feeds.json`. |
| Sagemcom | La page carrières officielle propose des flux RSS et un filtre de pays incluant la Côte d’Ivoire. | Flux de ce pays configuré dans `feeds.json`. Le flux existe, mais il ne contient actuellement aucune offre en Côte d’Ivoire. |
| Ministère de la Fonction publique de Côte d’Ivoire | Le portail officiel publie des actualités et avis de concours. | Aucun flux RSS/Atom n’a été confirmé sur les pages consultées. Vérifier une API ou obtenir l’autorisation nécessaire avant un connecteur dédié. |
| Google Alerts | Google documente des alertes par e-mail, fréquence, langue et région. | La documentation consultée ne confirme pas de flux RSS. Ne pas ajouter d’URL RSS supposée. |
| Portails de bourses et pages carrières | Plusieurs organismes publient leurs annonces sur leurs sites officiels. | Les examiner un par un et n’ajouter que les flux/API annoncés officiellement ou dont la lecture est autorisée. |

Sagemcom est actuellement le seul flux actif dans `feeds.json`. La collecte vérifie sa disponibilité et les règles de `robots.txt` ; un flux inaccessible ou interdit sera ignoré. RMO reste en attente d’une autorisation écrite avant toute reprise. Cette source ne garantit pas 20 annonces récentes ni des bourses et stages. Il faudra continuer l’inventaire avant d’atteindre l’objectif du plan. Les offres diffusées uniquement dans des groupes privés ou messageries ne sont pas incluses.

## Références consultées

- [Portail du Ministère de la Fonction publique](https://www.fonctionpublique.gouv.ci/index.php/front-page/navigator/accueil?fp=inscription_concours)
- [Flux RSS de la page carrières Sagemcom](https://careers.sagemcom.com/stelle/alle-rss-feeds.aspx)
- [Aide Google Alerts](https://support.google.com/websearch/answer/4815696?hl=fr)
