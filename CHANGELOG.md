# Change Log

## 2027.1.0 (prochaine publication)

### Modification
- Thème « Colored Theme (Fushia) » plus vif : barre de titre en fushia éclatant (`#FD3F92`) avec texte noir, au lieu du framboise foncé ; barre d'activité, boutons, liens et bordures accordés à cette teinte.

## 2026.12.0 (22 décembre 2026)

### Nouveauté
- Six nouveaux thèmes clairs, créés avec le générateur : « Colored Theme (Lime) », « Colored Theme (Blue) », « Colored Theme (Tangerine) », « Colored Theme (Mint) », « Colored Theme (Orchid) » et « Colored Theme (Sky) ».
- Générateur de thème, sur GitHub (hors extension) : une page à télécharger et ouvrir dans le navigateur, sans connexion. On choisit la couleur de la barre de titre et le fond des textes (blanc par défaut) ; un thème complet est proposé, clair ou sombre selon le fond, avec un nom qui évoque sa couleur et les mêmes règles de contraste que l'extension. Les couleurs des textes du thème le plus proche sont gardées, ou recalculées sur demande. Toutes les couleurs restent modifiables (interface, syntaxe, coloration sémantique), avec aperçu d'une fenêtre VS Code et contrastes recalculés en direct. Export en `.json` ou en lignes à coller dans `settings.json`. Un terminal coloré (fond distinct de l'éditeur) est lui aussi ajusté pour rester lisible. Lien dans le README.
- Boutons secondaires (moniteur série, notifications, boîtes de dialogue) aux couleurs de chaque thème : même teinte que les boutons principaux, en plus sobre.

### Modification
- Contrastes revus sur tous les thèmes : textes et icônes entre 7:1 et 12:1 sur leur fond (lisibles sans être agressifs), textes secondaires au moins 4,5:1, bordures au moins 3:1. Seule la luminosité change : chaque thème garde ses teintes.
- Textes principaux trop durs (blanc pur sur noir, noir sur blanc) légèrement adoucis.

### Correction
- Moniteur série, Arduino Light et autres thèmes : l'icône d'un bouton coché ne disparaît plus au survol de la souris.
- Barre d'activité, barre d'état, listes, menus, résultats de recherche, badges, info-bulles : textes et icônes peu lisibles corrigés sur tous les thèmes.

## 2026.11.0 (14 novembre 2026)

### Nouveauté
- Nouveau thème clair « Colored Theme (Pink) » : barres rose tendre, textes et icônes rose foncé.
- Arduino (C/C++) et Python / MicroPython : tous les éléments du code sont désormais colorés sur tous les thèmes (variables, attributs, `self`/`this`, constantes comme `HIGH` ou `OUTPUT`, appels de fonction Python, classes et espaces de noms, parenthèses et crochets, suffixes numériques…). Les autres langages ne changent pas.
- Coloration sémantique activée sur tous les thèmes : avec Pylance ou l'extension C/C++, les couleurs tiennent compte du sens du code (macros comme `LED_PIN` en couleur de constante, paramètres reconnus dans tout le corps de la fonction, classes importées comme `Pin` ou `Serial` en couleur de classe).
- Dossier `tests` : deux exemples (`exemple-arduino.ino`, `exemple-micropython.py`) qui montrent toutes les couleurs d'un thème.

### Modification
- Thèmes clairs : quand la fenêtre n'a pas le focus, la barre de titre, la coque et la barre d'activité prennent une version très éclaircie de la couleur du thème. Une fenêtre active se repère d'un coup d'œil parmi plusieurs. Le titre y prend une version éclaircie de sa couleur active.
- Zone de recherche de la barre de titre plus contrastée sur tous les thèmes, comme sur Ice : fond très pâle teinté de la couleur du thème, texte foncé, bordure bien visible (Amber et Yellow : bordure foncée, Arduino Dark : fond teinté).

### Correction
- Ice : les traits des tableaux affichés par Claude Code sont de nouveau visibles.

## 2026.10.0 (28 octobre 2026)

### Nouveauté
- Nouveau thème clair « Colored Theme (Ice) », basé sur « Noctis Hibernus » de Liviu Schera (licence MIT).

### Correction
- Nouvelle interface de VS Code (Modern UI) : tous les thèmes retrouvent leurs couleurs. La barre de titre, l'espace entre les panneaux, la barre d'activité et les onglets ne sont plus gris.

## 2026.9.1 (19 septembre 2026)

### Modification
- Renforcement supplémentaire du contraste du trait vertical de l'explorateur sur les 14 thèmes.
- Couleur des liens (`textLink.foreground`) très fortement contrastée sur les 14 thèmes.

### Correction
- Couleur des extraits de code dans le panneau de discussion (`textPreformat.foreground`) : elle était codée en dur en vert sur tous les thèmes colorés, désormais alignée sur l'accent de chaque thème.

## 2026.9.0 (19 septembre 2026)
- Changement de couleurs pour les thèmes arduino
- Augmentation du contraste dans certain cas pour les colored thèmes.

## 2026.8.2 (2026.8.10)
- It's ok now !
- nothing more.
- 
## 2026.8.1 (2026.8.10)
- Modernize all 14 themes with colors for Command Center, Sticky Scroll, indentation guides, Inlay Hints, Testing, Chat, and bracket highlighting.
- Remove the deprecated `welcomePage.buttonBackground` and `welcomePage.buttonHoverBackground` color keys.
- Add JSONC validation for all theme files with `npm run validate:themes`.
- Fix the missing `light` type declaration in Quiet Light.

## 2026.8.0 (2026.8.10)
- Add automatic local theme initialization: when a folder is opened or added to a workspace, the global `workbench.colorTheme` is copied to `.vscode/settings.json` if no local value exists.
- Add the `colored-theme.initializeLocalTheme` setting, enabled by default, to disable local theme initialization.
- Switch versioning to CalVer (`year.month.increment`) so releases are ordered by their release date. The increment resets to `0` each month.

## 1.4.3 (2026.7.21)
- add property focusBorder to all but quietlight.

## 1.4.2 (2026.7.20)
- Document the VS Code 1.129+ `workbench.experimental.modernUI` issue in the README: the workbench forces the activity bar, title bar and status bar to transparent, and no color theme can override it. Enabled by default from 1.130. Workaround included, tracked upstream in microsoft/vscode#326445.

## 1.4.1 (2026.7.20)
- Published before the README update below; superseded by 1.4.2.

## 1.4.0 (2026.7.20)
- Fix auburn theme: invalid hex color `#9d3eoc` (letter `o`) silently ignored by VS Code, now `#9d3e0c`.
- Fix Arduino light theme: invalid `"type": "default"`, now `"light"`.
- Add missing color keys (inactive title bar, menu, activity bar badge) on the themes that lacked them.
- Add `activityBar.border` and `titleBar.border` on all themes.

## 1.3.2 (2026.7.02)
- Amélioration mineur (contraste).

## 1.2.9 to 1.3.0 (2023.8.03)
- Change Arduino themes to those from arduino-ide.
- Functionnal version for arduino begin with 1.3.0.
## 1.2.7 (2023.6.15)
- Add color for : Input, Search, Command Center and global setting (Like huacat),
- Change terminal color for all light theme but Arduino.
- Add Arduino themes.
## 1.2.6 (2022.4.22)
- add amber and fuchia theme.
- rename with color name.
- Change terminal color for yellow.
## 1.2.3 (2022.3.19)
- Extension of yellow modifications on all models.
- Redesign of the logo..
## 1.2.2 (2022.3.16)
- Minor change in editor apparence (some bold font) just in yellow theme for now.
## 1.2.0 (2022.2.15)
- Change ref to erase reference to microsoft (logo and other) to respect copyright.
- Added yellow theme based on powerpoint theme (just bar and button background are changed)
## 1.1.4 (2022.2.11)
- Rename themes with added color name
- Added red theme based on powerpoint theme (just bar and button background are changed)

## fork from ([huacat.office-theme](https://github.com/huacat1017/huacat.office-theme))