# Portrait vivant de la fiche personnage — 11 décembre 2026

Sur /character uniquement, le portrait illustré respire doucement (6,4 s), cligne brièvement des yeux deux fois par cycle de 8,6 s et réagit au pointeur (inclinaison maximale 4° horizontalement / 2,5° verticalement). Le cadre, le fond et les informations de la fiche restent fixes. Le mouvement de survol de l’ancienne figure a été remplacé par cette réaction localisée.

Le bouton Pause/Animer conserve le choix localement sous renblood:portrait-motion:v1. En pause, les yeux restent ouverts. La préférence système de réduction des mouvements désactive les effets. IntersectionObserver suspend les animations lorsque moins de 15 % du portrait reste visible ; visibilitychange les arrête lorsque l’onglet est masqué. Aucun intervalle ni appel réseau ajouté. Les événements du pointeur utilisent une mesure à l’entrée puis requestAnimationFrame et des variables CSS ; les mouvements tactiles n’inclinent pas le portrait.

LivingPortrait est le composant de contrôle dédié à Character. CharacterPortrait/AvatarPortrait acceptent animated=false par défaut. Le groupe SVG avatar-figure réunit le personnage ; FaceDetails sépare les yeux et les paupières pour permettre le clignement. Les paupières fermées portent opacity=0 dans le SVG lui-même : l’éditeur, les vignettes et un export SVG sans feuille CSS restent statiques et corrects. Le schéma d’avatar et ses choix ne changent pas.

Sources : src/pages/Character.jsx ; src/components/character/{LivingPortrait.jsx,living-portrait.css,CharacterPortrait.jsx,AvatarPortrait.jsx,AvatarDetails.jsx}.

Validation : 61 tests front, builds staging/production ; 14 contrôles navigateur avec API simulée : activation de la respiration et des deux yeux, mouvement du personnage sans déplacement du cadre, fermeture simultanée des yeux, pause persistée/rechargement, reprise, inclinaison limitée et retour au repos, absence d’appel API pour les effets, arrêt hors écran, arrêt en arrière-plan, écrans 768/390/320 px et bouton de 44 px, réduction des mouvements, atelier/vignettes/SVG statiques. Captures yeux ouverts/fermés et mobile revues visuellement.

Test navigateur isolé du compte utilisateur : aucun compte réel modifié. Disponible sur http://localhost:5173/character ; front et backend locaux conservés actifs. Aucun déploiement, commit ou push demandé. Le serveur et le navigateur de recette temporaires sont arrêtés après validation.

Sauvegardes, différences ciblées, archive des sources, captures et ui-results.json dans living_portrait_2026_12_11 du workspace Codex. Les travaux précédents de fiche, atelier et guide sont préservés.
