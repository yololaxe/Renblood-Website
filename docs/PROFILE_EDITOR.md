# Édition de fiche, atelier et pictogrammes métiers — 11 décembre 2026

## Présentation et parcours

/account/profile reprend la fiche Character : fond sauge, filet or, composition ouverte, champs arrondis, titres sobres et apparitions ponctuelles. Trois accès directs : identité, portrait, comptes. Le bouton Enregistrer suit le défilement dans le formulaire ; son état distingue brouillon modifié, enregistrement et fiche à jour. Une fiche inchangée n’envoie pas de sauvegarde. L’historique, les demandes de changement de nom/Minecraft et leurs annulations, les notices d’inscription et la liaison Minecraft/Discord restent accessibles.

La personnalisation conserve les 118 choix, l’aperçu direct, l’annulation et l’export SVG. Les cinq catégories utilisent des onglets arrondis avec navigation clavier, les variantes illustrées prennent une forme en arche et les palettes sont circulaires. L’aperçu suit la page sur PC ; il se présente horizontalement au-dessus des choix sur téléphone. Les changements restent locaux jusqu’à Enregistrer. Le même atelier reste utilisé à l’inscription. Les transitions respectent prefers-reduced-motion.

Les champs d’identité peuvent être rendus séparément avec IdentityFields(showAvatar=false), ce qui évite un second atelier. Le contrat de profil et les règles backend sont inchangés. Le style body:has(.avatar-atelier) utilise overflow-x:clip pour que le défilement viewport permette position:sticky ; il est limité aux pages avec atelier. Ne pas remplacer clip par hidden sans revérifier ce comportement.

## Métiers

Vingt pictogrammes originaux SVG, plus un secours, tracés avec des formes et traits géométriques simples : hache, marteau, bateau, équerre, pioche, enclume, flacon, briques, épi, bétail, poisson, chope, chariot, bouclier, balance, boussole, maison, patte, institution et pièces. Aucune image raster générée ou source externe utilisée. Ces dessins n’utilisent pas de polices ni de requêtes externes.

Le catalogue src/data/metiers.js pointe vers public/metiers/*.svg. Character et les autres consommateurs du catalogue en bénéficient. Metiers affiche les symboles sans recadrage photographique ; TalentSelection utilise object-contain et un secours SVG protégé contre la répétition des erreurs. Les descriptions et progression restent identiques.

L’ensemble représente environ 6,6 Ko, contre 61 701 097 octets pour les vingt PNG remplacés. Les PNG ont été archivés dans before/public/metiers du dossier local de livraison puis retirés de public. Les fichiers du sous-dossier Old n’ont pas été touchés. Il n’existe plus de référence source aux anciens chemins /metiers/*.png.

## Validation

- 61 tests front : wiki 31, cadastre 10, PNJ 6, avatars/navigation 14.
- Builds staging et production réussis.
- 15 contrôles navigateur isolés avec API simulée : champs et état initial, bouton/aperçu au défilement, cinq catégories et clavier, aperçu/hasard/annulation, absence d’appel pendant l’édition, erreur de champ et reprise, sauvegarde/rechargement, historique, écrans 768/390/320 px et cibles tactiles, mouvement réduit, retour à la fiche et SVG, vingt ressources et dépliage des métiers, atelier d’inscription.
- Contrôle visuel des captures ordinateur/téléphone et des métiers. Aucun compte réel modifié pour ces vérifications.

Front local conservé sur http://localhost:5173 ; page http://localhost:5173/account/profile. Backend local port 8000, configuration existante conservée. Aucun déploiement, commit ou push demandé pour ce lot. Les serveurs de recette isolés sont arrêtés après validation.

## Fichiers et reprise

ProfileSettings.jsx ; ProfileFields.jsx ; AvatarCustomizer.jsx ; avatar.css ; nouveau profile-settings.css ; metiers.js ; histoires/Metiers.jsx ; player/TalentSelection.jsx ; vingt et un SVG dans public/metiers. Travaux avatars/Character précédents préservés.

Sources, différences ciblées, sauvegardes des PNG, captures et ui-results.json disponibles dans profile_style_2026_12_11 du workspace Codex. L’archive sources contient les fichiers de ce lot et la documentation ; les anciennes images restent dans before.
