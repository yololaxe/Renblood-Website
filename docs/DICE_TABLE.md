# Table de dés commune Renblood

La page `/dice` utilise le même registre de jets que Minecraft. Le backend de chaque environnement continue d’authentifier ses propres utilisateurs et ses serveurs Minecraft. Seuls les événements des dés sont placés dans la base dédiée `renblood_dice_shared`, collection `dice_stream`, document `global`.

## Utilisation

- **ALL** affiche le même résultat à tous les spectateurs de la table et aux joueurs connectés en jeu.
- **Joueur** requiert un compte Minecraft lié. Le joueur ciblé et l’administrateur émetteur voient le résultat sur le site. En jeu, seul l’UUID du joueur ciblé le reçoit.
- Les caractéristiques sélectionnées sont recalculées côté serveur avec les bonus de talent, de trait et d’administration. Le site et le mod affichent le jet naturel, son modificateur et son total. Chaque jet possède un identifiant unique.
- Une table indisponible désactive le lancer. La page conserve sa file d’animation et se reconnecte progressivement. Seuls les jets en direct sont diffusés.

## Configuration

`DICE_SHARED_MONGO_URI` utilise par défaut `MONGO_URI`. Tous les environnements doivent pouvoir lire et écrire dans la même base de dés. `DICE_SHARED_DB_NAME` permet de choisir une autre base dédiée et identique dans chaque environnement. Les trois connexions configurées ont été testées sur un flux temporaire isolé.

Minecraft utilise l’URL et la clé API habituelles de MedievalCoins. Les jets privés nécessitent en plus une paire `playerLinkServerId` / `playerLinkKey` autorisée dans la base de l’environnement du serveur. Ces paramètres existent déjà pour l’association des comptes. Une clé API générale seule donne accès aux jets ALL. Les profils Test Mods RP et localhost_server1.20.1 ont une preuve staging valide.

Déployer le backend avant le nouveau front. Installer le JAR MedievalCoins correspondant sur le serveur de jeu et dans le profil solo. Les anciennes pages peuvent encore lancer un jet ALL sur le nouveau backend. Chaque environnement doit utiliser son propre backend pour l’authentification, même si les jets sont communs.

## Performances et confidentialité

Le journal est atomique, limité à 128 événements et 120 secondes de diffusion. Un cache par processus limite les lectures MongoDB. Les sockets d’observation existent uniquement lorsque la page est ouverte. Minecraft effectue une requête groupée asynchrone environ toutes les deux secondes, uniquement avec des joueurs connectés, et espace les tentatives en cas de panne. Les jets privés vérifient l’identité web et le destinataire Minecraft, puis le mod applique un second filtrage UUID. Les jetons restent sur le backend de l’environnement et les réponses publiques ne contiennent pas l’identité de l’administrateur ni l’UUID du destinataire.

## Recette

1. Ouvrir la page côté admin et côté spectateur sur deux environnements différents. Connecter deux joueurs à Minecraft.
2. Lancer ALL. Les deux pages et les deux joueurs affichent le même total.
3. Choisir le premier joueur avec une caractéristique. L’administrateur et ce joueur voient le même jet, et le second joueur ne reçoit rien.
4. Reconnecter les clients et vérifier qu’un ancien jet n’est pas rejoué. Tester une coupure réseau puis la reconnexion. Vérifier les logs serveur si le mode privé est indisponible.
