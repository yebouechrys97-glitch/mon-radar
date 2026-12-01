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

## Répertoire statique dans l’application

L’annuaire et le catalogue sont des raccourcis vers des pages officielles, sans collecte ni état d’ouverture vérifié. Les liens ne constituent pas une annonce et ne garantissent pas qu’un recrutement ou une bourse soit disponible.

### Employeurs

- [Sagemcom — site carrières](https://careers.sagemcom.com/)
- [Orange — portail officiel de recrutement](https://orange.jobs/)
- [Fonction publique de Côte d’Ivoire — concours et recrutement](https://www.fonctionpublique.gouv.ci/index.php/front-page/navigator/accueil?fp=inscription_concours)
- [Jumia — tableau officiel Greenhouse](https://group.jumia.com/careers)

### Bourses

- [Erasmus Mundus — masters conjoints](https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters)
- [DAAD — base de recherche de bourses](https://www.daad.de/en/studying-in-germany/scholarships/)
- [Mastercard Foundation — Scholars Program](https://mastercardfdn.org/en/what-we-do/our-programs/mastercard-foundation-scholars-program/)

## Soumission par les utilisateurs

L’application contient un lien vers le formulaire Google Forms destiné aux répondants : [Proposer une offre à Mon Radar](https://docs.google.com/forms/d/e/1FAIpQLSeC-SF4gViq4M4itZyolq0S2xDVAs3oLUo2u18oZYb42N9HpQ/viewform?usp=header).

La soumission conduit directement vers le formulaire externe. Mon Radar ne prétend pas valider automatiquement une réponse, ni recevoir la réponse dans une feuille de calcul configurée par l’application. Les réponses doivent être consultées et modérées manuellement par le propriétaire du formulaire dans Google Forms. Si souhaitée, une feuille de réponses Google Sheets doit être liée manuellement depuis l’interface Google Forms par le propriétaire du compte ; cette liaison n’a pas été configurée automatiquement et ne requiert aucun identifiant dans Mon Radar.

## Adaptateur Greenhouse

L’adaptateur Python de lecture de l’API publique Greenhouse est disponible dans `scripts/greenhouse_adapter.py`. Il lit exclusivement les tableaux déclarés dans `greenhouse-boards.json`, exige un jeton sûr et une URL officielle HTTPS, puis appelle l’endpoint officiel `GET https://boards-api.greenhouse.io/v1/boards/{board_token}/jobs`.

Jumia est confirmé comme utilisant officiellement le tableau Greenhouse `jumia`, relié depuis sa page carrières officielle. L’API confirme notamment des postes dont le lieu couvre l’« Ivory Coast ». Sagemcom, Orange et la Fonction publique ne sont pas confirmés comme utilisant un tableau Greenhouse vérifiable et ne sont pas configurés dans `greenhouse-boards.json`. Aucun autre identifiant n’est inventé.

## ReliefWeb

ReliefWeb exige un `appname` approuvé sur chaque requête à son API. Le formulaire officiel demande le nom complet de l’organisation, son site web, une adresse professionnelle officielle, l’usage prévu et un `appname` préféré au format organisation + objectif + caractères aléatoires. ReliefWeb précise qu’il examine les demandes et répond par e-mail, généralement sous deux jours ouvrés.

Action humaine restante : soumettre le [formulaire officiel de demande d’appname ReliefWeb](https://docs.google.com/forms/d/e/1FAIpQLScR5EE_SBhweLLg_2xMCnXNbT6md4zxqIB00OL0yZWyrqX_Nw/viewform?usp=header) avec une adresse professionnelle officielle, puis utiliser uniquement la valeur approuvée et confirmée par e-mail. Aucune demande, aucun identifiant ni aucune clé n’a été soumis depuis Mon Radar. La collecte ReliefWeb reste désactivée tant que l’approbation écrite n’est pas disponible.

## Références consultées

- [Portail du Ministère de la Fonction publique](https://www.fonctionpublique.gouv.ci/index.php/front-page/navigator/accueil?fp=inscription_concours)
- [Flux RSS de la page carrières Sagemcom](https://careers.sagemcom.com/stelle/alle-rss-feeds.aspx)
- [Aide Google Alerts](https://support.google.com/websearch/answer/4815696?hl=fr)
- [Documentation officielle de l’API Greenhouse Job Board](https://developers.greenhouse.io/job-board.html)
- [Page carrières officielle Jumia](https://group.jumia.com/careers)
- [Tableau officiel Jumia sur Greenhouse](https://job-boards.eu.greenhouse.io/jumia)
- [API officielle Jumia sur Greenhouse](https://boards-api.greenhouse.io/v1/boards/jumia/jobs)
- [Documentation officielle ReliefWeb — appname](https://apidoc.reliefweb.int/)
- [Formulaire officiel ReliefWeb de demande d’appname](https://docs.google.com/forms/d/e/1FAIpQLScR5EE_SBhweLLg_2xMCnXNbT6md4zxqIB00OL0yZWyrqX_Nw/viewform?usp=header)
