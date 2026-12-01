# Inventaire initial des sources

Le collecteur accepte uniquement des flux RSS ou Atom publics en HTTPS déclarés dans `feeds.json`. Une page web officielle n’est pas automatiquement un flux et n’est pas aspirée sans autorisation.

| Source | Ce qui est confirmé | État |
| --- | --- | --- |
| RMO Côte d’Ivoire | La page des offres dit de s’abonner à ses flux RSS pour suivre les offres valides et affiche des recrutements datés de novembre 2026. | Premier flux RSS configuré dans `feeds.json`. Le lieu et le diplôme requis restent à extraire annonce par annonce. |
| Sagemcom | La page carrières officielle propose des flux RSS et un filtre de pays incluant la Côte d’Ivoire. | Flux de ce pays configuré dans `feeds.json`. Le nombre d’offres disponibles et leur contenu seront confirmés lors de la première collecte. |
| Ministère de la Fonction publique de Côte d’Ivoire | Le portail officiel publie des actualités et avis de concours. | Aucun flux RSS/Atom n’a été confirmé sur les pages consultées. Vérifier une API ou obtenir l’autorisation nécessaire avant un connecteur dédié. |
| Google Alerts | Google documente des alertes par e-mail, fréquence, langue et région. | La documentation consultée ne confirme pas de flux RSS. Ne pas ajouter d’URL RSS supposée. |
| Portails de bourses et pages carrières | Plusieurs organismes publient leurs annonces sur leurs sites officiels. | Les examiner un par un et n’ajouter que les flux/API annoncés officiellement ou dont la lecture est autorisée. |

Les deux flux RSS sont inscrits dans `feeds.json`. La première collecte vérifiera leur disponibilité et les règles de `robots.txt` ; un flux inaccessible ou interdit sera ignoré. La collecte planifiée ne sera active qu’après déploiement du dépôt et ajout des clés Claude/Firebase. Ces deux sources ne garantissent pas 20 annonces récentes ni des bourses et stages. Il faudra continuer l’inventaire avant d’atteindre l’objectif du plan. Les offres diffusées uniquement dans des groupes privés ou messageries ne sont pas incluses.

## Références consultées

- [Portail du Ministère de la Fonction publique](https://www.fonctionpublique.gouv.ci/index.php/front-page/navigator/accueil?fp=inscription_concours)
- [Offres et flux RSS de RMO Côte d’Ivoire](https://www.rmo-jobcenter.com/fr/cote-d-ivoire/offres-emploi.html) · [flux RSS annoncé par RMO](https://www.rmo-jobcenter.com/flux-rss/filiales/cote-d-ivoire/offres.xml)
- [Flux RSS de la page carrières Sagemcom](https://careers.sagemcom.com/stelle/alle-rss-feeds.aspx)
- [Aide Google Alerts](https://support.google.com/websearch/answer/4815696?hl=fr)
