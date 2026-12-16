# Logo HD et animations

Le SVG et le PNG 2048 fournis sont conservés dans artwork/brand. La géométrie, les couleurs et la transparence ne sont pas redessinées.

Le site affiche le SVG optimisé de 2 395 octets dans l’accueil, l’accueil de test, la navigation et les chargements. Le PNG 2048 sert de repli du logo principal. Les icônes de navigateur et d’application utilisent le SVG et des PNG 192/512. Les anciennes URL PNG restent compatibles et renvoient vers le nouveau visuel.

Le composant RoyalEmblem ajoute une inclinaison maximale de quatre degrés à la souris, amortie par des ressorts. Il conserve un rendu fixe sur les écrans tactiles et avec la réduction des animations. Le reflet d’entrée est unique. Les deux orbites et le reflet sont suspendus hors écran. Les vues du royaume ont un retour élastique léger au survol et à la pression. Aucun événement de clic ni défilement n’est bloqué.

Pour recompiler les images depuis les sources, utiliser python scripts/brand/prepare-brand.py avec Pillow. Les résultats sont versionnés, la compilation habituelle du site ne dépend pas de Python.

## Minecraft

Les trois mods exposent le même logo 512 dans la liste des mods. MedievalCoins utilise aussi le nouveau symbole dans le menu pause, le sceau royal, son piédestal et leurs icônes. Les textures GUI et bloc font 512 pixels, les icônes font 64 pixels. Le fichier 2048 reste dans les sources artistiques et n’est pas chargé comme texture en jeu.

Le rendu du menu pause utilise les nouvelles dimensions UV. Le compilateur tools/heraldry/royal_brand.py et son appel depuis couture.py évitent qu’une régénération réintroduise l’ancienne image ou une texture 2048 dans l’atlas.

Les fichiers JAR doivent être remplacés côté Minecraft selon le fonctionnement habituel du projet. Aucune installation sur le serveur de production n’est faite par cette passe. La livraison web concerne la préproduction.
