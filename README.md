# 183 - Activité 5 - Vulnérabilités illustrées

## Introduction

Dans cette activité, vous allez prendre en main une application Web complète fonctionnant en architecture client/serveur. Elle expose une API REST simulant la gestion d’un mini-shop et est entièrement containerisée via Docker : un simple lancement du fichier docker-compose.yml suffit pour démarrer l’environnement. L’application vous permet de consulter les produits disponibles, de gérer un panier, de passer des commandes et de vous connecter avec différents comptes. Côté serveur, l’API offre également des fonctions d’administration permettant de consulter les utilisateurs et les commandes.

L’objectif est clair : explorer une application volontairement vulnérable. Ses fonctionnalités – authentification, gestion des sessions, opérations CRUD, séparation utilisateur/admin – reproduisent des scénarios réels, mais comportent plusieurs failles. Votre mission est d’identifier, comprendre et exploiter au moins trois vulnérabilités, puis de les documenter. Vous devrez analyser les échanges client/API, observer les comportements suspects, formuler des hypothèses, tester et valider vos découvertes.

Vous disposez de plusieurs comptes pour mener vos investigations : admin/admin123, alice/alice123 et bob/bob123. Votre travail consistera à examiner comment l’application se comporte selon les rôles, à analyser les endpoints exposés et à vérifier si certaines protections sont absentes ou mal implémentées.

Cette activité reflète les objectifs du module : reconnaître des lacunes de sécurité, comprendre leurs causes et être capable d’en expliquer les conséquences . En découvrant vous-mêmes des failles dans une application concrète, vous développez un réflexe essentiel pour votre futur métier : toujours analyser de manière critique le comportement d’un système et ne jamais supposer qu’une fonctionnalité est “sûre” sans preuve.

## Administration de la base de donn?es

Le service phpMyAdmin utilise l'[image officielle](https://hub.docker.com/_/phpmyadmin) et se connecte au service MySQL `db`.

Pour d?marrer phpMyAdmin et sa base de donn?es :

```sh
docker compose up -d phpmyadmin
```

Ouvrez [phpMyAdmin](http://localhost:8082), puis connectez-vous avec l'utilisateur `root` et le mot de passe d?fini par `MYSQL_ROOT_PASSWORD` dans le fichier `.env`. Vous pouvez ?galement utiliser les valeurs de `MYSQL_USER` et `MYSQL_PASSWORD` pour administrer uniquement la base de l'application.

L'interface est accessible uniquement depuis la machine locale, sur le port **8082**. Elle d?marre ?galement avec l'ensemble de l'application via `docker compose up -d`.

## Travail à réaliser

* **Par groupe de 2**.

* **Lancer l’application** fournie via *docker-compose* et **explorer toutes les fonctionnalités** :

  * Sans authentification,
  * Avec un compte utilisateur standard,
  * Avec un compte administrateur.

* **Analyser l’application et/ou son code** pour **identifier au minimum trois vulnérabilités**.

* **Reproduire concrètement chacune des vulnérabilités** trouvées (exploit fonctionnel ou technique).

* **Enregistrer une capture vidéo** pour chaque vulnérabilité :

  * Démonstration claire de l’exploitation,
  * Exemple complet montrant l’impact.

* **Documenter vos résultats dans [`RESULTATS.md`](/res/RESULTATS.md)** :

  * Une section par vulnérabilité,
  * Capture vidéo intégrée (placez vos captures dans le dossiers "res")
  ⚠️ Les vidéos ne peuvent pas dépaser 50mo sur GitHub -  Vous pouvez utliser le logiciel HandBrake pour compresser vos capturs <https://handbrake.fr/>
  * Description détaillée de la vulnérabilité,
  * Explication de la cause,
  * Données utilisées pour les tests,
  * Étapes de reproduction.
  * Vous commitez vos résultats via GitHub.
