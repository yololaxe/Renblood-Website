# Revue ciblée du code et des animations

Cette passe porte sur la navigation, les ressources de l’accueil, les animations partagées et le coût de vérification Firebase. Elle comprend une lecture des chemins API et des exécuteurs des trois mods. Elle ne constitue pas un audit exhaustif de tous leurs fichiers ni une mesure des TPS sur un serveur chargé.

## Changements réalisés

- Les principaux liens internes de l’accueil utilisent le routeur. Ils conservent la session et évitent de recharger tout le document et son initialisation.
- Les entrées de page durent 400 ms. La navigation n’attend plus une animation de sortie avant de monter la nouvelle page.
- Les titres partagés ont une révélation courte et les boutons un éclairage local au survol. Les contours supprimés lors de la passe précédente restent supprimés.
- L’accueil reçoit un halo et un arc doré autour du logo original, avec seize braises décoratives sur ordinateur et six sur téléphone. Aucun clic n’est intercepté.
- Les vidéos de fond et les animations décoratives sont suspendues lorsque l’accueil sort de l’écran ou que l’onglet est caché. Les vidéos sont également mises en pause avec la préférence de réduction des animations. La musique choisie par le joueur garde ses commandes.
- Les demandes de qualité vidéo forcée sont retirées. Les vidéos locales utilisent un préchargement metadata.
- La navigation normale revient en haut. Les navigations Retour et les liens avec ancre conservent leur comportement.
- Les titres déjà observés ne sont plus rescannés à chaque mutation du document. Les nouveaux sous-arbres sont regroupés par image avec requestAnimationFrame et un WeakSet évite d’observer plusieurs fois le même élément.
- Les réponses tardives de l’accueil ne peuvent plus réafficher le profil Patreon d’un ancien compte. Un compteur réellement nul n’est plus remplacé par des chiffres inventés.
- Le chargement reprend les tons dorés du site et expose un seul statut accessible.
- Le bandeau conserve son cycle de trente secondes, même avec la règle globale de réduction des animations. Dans ce cas il apparaît et disparaît sans déplacement.

Sur téléphone, le sélecteur de fonds est placé horizontalement en bas du héros pour libérer le texte. Le bouton du son vidéo est également décalé à droite pour libérer le panneau de musique. Le test visuel a confirmé la pause du fond vidéo en quittant l’accueil et la navigation vers le guide.

Les configurations Hosting de production et de staging définissent désormais explicitement le cache des pages de démarrage, du service worker, de la version et de la page Sécurité. La configuration de production est préparée sur la branche et n’est pas republiée dans cette passe.

## Backend

Le middleware MFA et plusieurs contrôles de vue validaient le même jeton dans la même requête. Le résultat est désormais réutilisé uniquement sur l’objet de cette requête et pour la même chaîne de jeton. Il n’existe aucun cache de session global et aucune conservation entre utilisateurs ou entre requêtes. Les vérifications d’expiration, de signature, de projet et de facteur TOTP restent faites par Firebase.

Les tests vérifient une seule validation pour middleware et vue combinés, la séparation entre requêtes, le changement de jeton et l’absence de cache après une erreur.

## Points à approfondir

- Les trois mods sont inchangés. La lecture a repéré des reprises HTTP avec attente dans ApiHttpClient et un rafraîchissement du catalogue de quêtes qui attend trois tâches. Les emplacements appelants et leur charge doivent être mesurés avant toute modification des exécuteurs, pour éviter de créer un interblocage.
- Certains appels join du paiement concernent des futures déjà terminées par une opération locale d’inventaire. Leur seule présence ne démontre pas un blocage réseau.
- Mesurer les temps de réponse des grands catalogues et la taille des données avant de généraliser pagination ou cache.
- Les médias statiques représentent une grande part du paquet Hosting. Le poids transféré réellement par un parcours ne correspond pas au poids total de l’archive. Préparer ensuite un inventaire des vidéos, formats et résolutions effectivement utilisés.
- Les anciennes traces console de services API restent à harmoniser. Elles peuvent contenir trop de détails et gêner le diagnostic.
- Aucun gain de FPS, de TPS ou de latence en production n’est chiffré sans mesure représentative.

## Livraison

Cette passe est destinée à la préproduction. La production publiée précédemment reste inchangée. Les nouveaux secrets MFA et les données de joueurs ne sont pas modifiés.
