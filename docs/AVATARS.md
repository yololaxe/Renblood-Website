# Avatars illustrés — 11 décembre 2026

Le choix de six portraits fixes est remplacé par un atelier de composition médiévale fantastique. L'atelier est intégré à l'inscription et à Mon profil. L'apparence apparaît aussi sur la fiche, le registre public, les métiers du joueur et la file de validation admin. Aucun changement de skin Minecraft.

## Données et compatibilité

`player_registration_profiles.avatar` contient un objet versionné : version 1, face, ears, skin, eyes, hair, hairColor, beard, outfit, cloth, accessory, mark, background. Valeurs exclusivement issues du catalogue. Le champ historique `portrait` reste accepté pour les anciens clients ; il sert de base déterministe lorsqu'aucun avatar n'est enregistré. Aucun balayage/migration de la base réelle.

PATCH /players/onboarding/me/ utilise l'authentification propriétaire et la révision habituelles. Exemple : {"revision": 4, "fields": {"avatar": {…objet complet…}}}. Les changements d'apparence sont libres et indépendants des demandes de nom. Le stockage de l'apparence ne touche pas aux rangs, soldes, métiers et liens Minecraft.

Le frontend lit aussi les anciens brouillons. Les modifications sont locales et immédiates, conservées sur l'appareil, puis enregistrées par le bouton du profil ou la validation d'étape. Aucun appel réseau pour chaque couleur. Annulation des 20 derniers changements et export autonome SVG.

Les listes publiques utilisent une seule requête projetée sur les profils ACTIVE. Seule l'apparence canonique est ajoutée ; aucun historique, brouillon ou champ privé du registre. Les identifiants internes restent masqués dans la réponse publique historique.

## Sources

Front : components/character/AvatarPortrait.jsx, AvatarCustomizer.jsx, avatar.css, CharacterPortrait.jsx, ProfileFields.jsx ; services/avatar.js, profileDraft.js ; data/avatar-options.js. Intégration dans Onboarding, ProfileSettings, Character, Players, PlayerJobs et RegistrationAdmin.

Backend : players/avatar.py, avatar_catalog.json, onboarding.py, views.py. Garder les catalogues front/backend identiques et incrémenter explicitement la version en cas de rupture. Les nouveaux choix nécessitent leur rendu SVG correspondant. Le rendu ne reçoit ni SVG ni URL arbitraire depuis l'utilisateur.

## Vérification

57 tests front et 34 tests backend réussis. Les tests de transaction utilisent une base rb_profiles_test_* jetable ; aucun profil existant modifié. Cas couverts : options invalides, brouillons, profils historiques, enregistrement/révision concurrente, identité/économie conservées et exposition publique projetée. Builds staging et production réussis.

Sept contrôles navigateur avec le formulaire réel et une API locale fictive : mise à jour visuelle, annulation du hasard, PATCH limité à avatar, rechargement, vues 390 et 320 px sans débordement, navigation clavier. Images dans avatar_customizer_2026_12_11/screenshots. La sauvegarde réelle est vérifiée séparément côté backend ; les contrôles UI utilisent un compte fictif. Navigateur headless isolé et serveur de recette arrêtés.

## Publication et recette

Aucun déploiement, commit ou push demandé/réalisé dans ce lot. Publier d'abord le backend, puis le front pour que le nouvel objet soit accepté. L'environnement .venv local historique pointe vers un interpréteur absent ; les tests ont utilisé C:/Users/alban/miniconda3/python.exe. L'ancien runner de tests configure l'environnement local mais crée uniquement sa base de test dédiée.

Après publication : créer ou ouvrir un profil, changer coiffure/carnation/tenue, enregistrer puis recharger ; vérifier sa présence dans le registre et sur la fiche. Tester une modification de nom soumise au staff en même temps qu'une apparence : seule l'identité doit attendre la validation. Vérifier également l'inscription sans association Minecraft obligatoire, les petits écrans et le focus clavier.

## Suite : options étendues et navigation

# Personnalisation étendue et accès au profil — 11 décembre 2026

## Parcours

Le lien de compte dans Navbar utilise profileEntry(onboarding) : un joueur prêt rejoint /character, un brouillon rejoint /welcome, un dossier sans fiche prête rejoint /account/profile. La recherche globale propose la même destination et un accès distinct Modifier ma fiche. Le bouton de la fiche en jeu ouvre /account/profile ; le titre des réglages et son lien de retour indiquent clairement Modifier ma fiche et Revenir à ma fiche. Aucune modification du contrôle d'accès PrivateRoutes.

## Choix supplémentaires

118 valeurs combinables au total, réparties en cinq onglets. Nouvelles catégories : regard, sourcils, nez, expression, âge apparent, couvre-chef, décor et motif de tenue. Nouvelles coiffures : queue haute, carré, boucles et crête. Barbes taillée/bouc, vêtements arcaniste/cuir/fourrure/pèlerin, monocle/cache-œil/anneau de nez, peintures/tatouage/constellation, longues oreilles et iris rubis. Les changements restent cosmétiques.

AvatarDetails.jsx contient les nouveaux calques, AvatarPortrait assemble le portrait, les palettes et détails restent allow-listés. Les couvre-chefs peuvent masquer la coiffure et les motifs restent des ornements, pas des attributions de maison ou de rang.

## Compatibilité des profils

Le schéma reste en version 1 : les treize champs historiques sont obligatoires, les huit nouvelles catégories sont optionnelles et ont des valeurs neutres. Les catalogues contiennent la liste required. resolveAvatar/resolve_avatar complètent sans écrire automatiquement en base ; les brouillons v1 sont conservés. Le serveur normalise le payload. À l'édition, preserve_optional_choices conserve les nouveaux choix déjà enregistrés lorsqu'un ancien client les omet. Un vieux client ne remet donc pas une couronne ou un décor à zéro en changeant seulement la coiffure. Les propriétés étrangères et options inconnues restent refusées.

## Validation

61 tests front et 36 backend : 97 tests réussis, avec transaction Mongo dans une base de test rb_profiles_test_* seulement. Builds staging et production réussis. Onze contrôles navigateur avec compte/API fictifs : options, annulation, sauvegarde/rechargement, vues mobiles 390/320 px, clavier, vrai composant Navbar → Character → ProfileSettings → retour, profils PENDING et DRAFT sans boucle de redirection. Les captures sont dans avatar_plus_2026_12_11/screenshots.

Le navigateur headless et le serveur de recette ont été arrêtés. Le vrai front local continue sur http://localhost:5173 ; le backend local a été relancé pour prendre en compte le contrat étendu. Il utilise sa base de préproduction habituelle. Aucun compte réel modifié automatiquement, aucun déploiement, commit ou push demandé/réalisé dans ce lot.

## Reprise

Fichiers clés : services/profileNavigation.js, Navbar.jsx, GlobalSearch.jsx, Character.jsx, ProfileSettings.jsx ; components/character/AvatarDetails.jsx, AvatarPortrait.jsx, AvatarCustomizer.jsx ; services/avatar.js, data/avatar-options.js ; players/avatar.py, onboarding.py, avatar_catalog.json et leurs tests. Garder les deux catalogues synchronisés ; déployer le backend avant le front.

Recette utilisateur : Mon profil → fiche en jeu → Modifier ma fiche → changer couvre-chef/tenue/expression → enregistrer → revenir à la fiche → recharger. Vérifier également l'inscription et la recherche du profil. Les travaux du premier lot sont conservés dans l'overlay complet de livraison ; le dossier before sauvegarde l'état avant cette suite.
