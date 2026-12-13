# LS-04C — Kit graphique Reborn

## Matrices originales
- acier : cadre 48 × 48, métal et rivets ;
- signal : état actif, sélection et survol ;
- ambre : commande prioritaire ;
- veille : état indisponible ;
- texture : trame métallique répétable 24 × 24.

Les cinq SVG sont des ressources vectorielles à grille pixel, non des illustrations raster HD. Les sources maîtresses sont dans `assets/ui-hd/` ; les versions encodées dans `css/style.css` permettent de conserver le build mono-CSS actuel sans modifier le système de distribution. Toute évolution des matrices doit mettre à jour les deux versions ensemble.

Le cadre est étiré par découpe à neuf zones (12 pixels), épaisseur visuelle de 6 pixels. Les libellés, les icônes du moteur et les états natifs restent indépendants des textures. La géométrie LS-04B n'est pas modifiée.

## Recette
Contrôler le contraste, le focus clavier, les états sélectionné et indisponible, les bordures à 320 × 568, 360 × 640, 390 × 844 et 430 × 932. Vérifier également l'ouverture hors ligne, le build et les fenêtres. Le titre inédit et les écrans paginés appartiennent aux lots suivants. Aucun changement de sauvegarde.
