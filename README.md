# TP 16 — Gérer des comptes et des transactions avec React et GraphQL

## Préparer le client et son API

Le sujet indique Node.js 16 ou supérieur avec npm. Le verrou de dépendances du projet `gestion-comptes` demande au moins Node.js 18 et l’exemple a été testé sous Node.js 24. L’interface utilise React, React Scripts, Apollo Client 3, GraphQL et Tailwind CSS 3.

Avec un JDK compatible, démarrer l’API depuis `banque-service`. Depuis le répertoire du client, installer ensuite les dépendances verrouillées et lancer React.

```bash
bash mvnw spring-boot:run -Dspring-boot.run.arguments="--server.port=8083 --server.address=127.0.0.1"
```

```bash
npm ci
npm start
```

L’interface écoute sur le port 3000. Le proxy de développement redirige les requêtes Apollo envoyées à `/graphql` vers l’API du port 8083. [Ouvrir le client](http://localhost:3000)

## Vérifier les opérations dans l’interface

Après validation du formulaire de compte courant, `saveCompte` renvoie un identifiant. Le compte de 1 500 € apparaît dans la liste rechargée par Apollo.

![Création du compte courant dans React](captures/01-creation-compte.png)

Avec un second compte de 650,50 € en épargne, `allComptes` affiche les deux entrées. Un clic sur l’identifiant du compte courant déclenche `compteById` et ouvre ses détails.

![Liste des deux comptes et détails de la sélection](captures/02-liste-et-details.png)

L’opération `addTransaction` applique un dépôt de 500 €. Le compte courant atteint 2 000 € et l’historique affiche le mouvement.

![Dépôt enregistré et nouveau montant visible](captures/03-depot.png)

Un retrait de 120 € ramène le montant à 1 880 €. Pour lire l’historique, le filtre utilise `compteTransactions` pour le compte sélectionné et `allTransactions` pour la vue d’ensemble.

![Retrait et historique affichés dans le client](captures/04-retrait-et-historique.png)

`findCompteByType` alimente le filtre Épargne, qui ne présente que le compte d’essai dans cet exemple.

![Résultat du filtre par type de compte](captures/05-filtre-par-type.png)

`deleteCompte` retire le compte d’essai. L’API conserve les comptes qui possèdent déjà des transactions.

![Résultat filtré après la suppression](captures/06-suppression-compte.png)

## Accorder la mutation au contrat du TP 15

L’API utilisée pour les captures se trouve dans `banque-service` et fournit `deleteCompte`. Pour `addTransaction`, le client garde la variable GraphQL `$transactionRequest` et la passe à l’argument `transaction` attendu par le service. Les formulaires suivent le type d’entrée du sujet, qui ne comporte pas de date à saisir.
