# Table de dés — 11 décembre 2026

## Présentation

/dice reprend la DA de Character/Guide : sauge et or, titres compacts, table arrondie, commandes ouvertes sur les côtés, historique en dessous. Le dé est dessiné en SVG et animé par transformations 3D pendant une seconde, puis se pose sans rotation de retour. Le résultat apparaît avec son détail. L’ancien emoji et la pluie de particules sont remplacés. D6, D20 et D100 restent disponibles, avec bornes personnalisées entières entre 1 et 100, incluses.

L’administrateur choisit un joueur et une caractéristique facultative. Le jet naturel, le modificateur et le total sont distingués ; changer les réglages prépare le prochain jet et ne réécrit pas le précédent. Le maximum/minimum naturel n’est signalé que si le jet naturel est connu. Les joueurs ont une vue de spectateur, le direct et les dix derniers résultats de cette visite, sans commande de lancer. La mise en page s’adapte à 768/390/320 px ; prefers-reduced-motion supprime la rotation et révèle directement le jet.

## Connexion et robustesse

Le protocole Channels est conservé : envoi {type:roll,min,max,mod}, réception {type:dice_result,value}. Le serveur n’envoie ni identité ni valeur naturelle. Les résultats partagés affichent donc un total et Table commune, sans inventer de joueur ou de modificateur à partir de la sélection courante. Une évolution backend sera nécessaire pour afficher ces détails sur tous les clients.

Une seule connexion WebSocket, indépendante du réglage du son. État visible : connexion, partagé ou local non partagé, avec reconnexion manuelle. Une ouverture bloquée revient au mode local après cinq secondes, sans boucle automatique. Un lancer envoyé attend sept secondes sa confirmation ; aucune copie locale n’est générée à l’expiration. Les lancers rapides sont traités à la suite, avec au plus dix résultats en attente. Doubles clics bloqués, messages non numériques ignorés, timers/connexion/audio nettoyés à la sortie.

Le repli local existant reste disponible pour l’admin et est explicitement marqué non partagé. Quand VITE_API_URL vise localhost/127.0.0.1, le socket est dérivé de cette API pour éviter que la valeur production de .env.development reçoive des jets de test. Les WS staging/production explicitement configurés restent inchangés. Le fichier Socket.IO historique dice-server.js n’est ni lancé ni utilisé par la page.

Le son est facultatif, désactivé par défaut et mémorisé localement (renblood:dice-muted:v1). Trois impacts synthétisés via Web Audio remplacent le fichier /dice-roll.mp3 manquant, sans téléchargement. Ils n’affectent ni le nombre généré ni le partage. Les nœuds audio sont déconnectés après lecture.

## Sources et validation

DicePage.jsx : interface et sélection admin ; DiceArtwork.jsx : dessin ; useDiceTable.js : file d’animation, transport et son ; dice.css : présentation ; dice-model.mjs : bornes/URL/calcul ; dice-model.test.mjs : six tests de logique. package.json ajoute test:dice aux deux prébuilds. Contrats backend et autres pages préservés.

67 tests front réussis (61 existants + 6 dés). Builds staging puis production réussis. Quinze contrôles navigateur avec API et WebSocket simulés : séparation local/production, chargement des joueurs, modificateur admin, animation finie/pose stable/double clic/20+3=23, bornes inversées, D6 et résultat figé, son sans reconnexion, protocole partagé sans attribution inventée, file et messages invalides, absence de réponse sans jet fabriqué, écrans 768/390/320 px, mouvement réduit, ouverture bloquée, spectateur avec historique. Captures PC/mobile et lancer revues. Aucun message envoyé au WebSocket réel de production pour ces essais.

Disponible localement sur http://localhost:5173/dice. Aucun déploiement, commit ou push demandé ; backend inchangé. Les serveurs utilisateur restent actifs, la recette temporaire est arrêtée après validation. Sauvegardes, différences ciblées, archive de sources, captures et ui-results.json dans dice_style_2026_12_11 du workspace Codex.
