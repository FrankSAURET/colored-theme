# À faire

1. ✅ Publier `2026.12.0` (22/12/2026).
2. ✅  Vérifier à l'écran les 15 thèmes sous modernUI (coque, poignée, onglets), surtout Quietlight, Black et Arduino.
3. ✅  Vérifier à l'écran les contrastes corrigés (v2026.11.0.19) : survols et surlignages (voir la liste dans la section v2026.11.0.19).
4. ⏳ README : pas de capture des thèmes Ice, Pink, Lime, Blue, Tangerine, Mint, Orchid et Sky (cités dans la section « Themes », sans image).
5. ✅ Fushia : `"name": "auburn-color-theme"` → `"fushia-color-theme"` (v2026.11.0.21).
6. ⏳ Contrastes non couverts par le contrôle : couleurs ANSI du terminal, `tokenColors` / `semanticTokenColors` de l'éditeur.
7. ✅  Essayer le générateur : `npm run generer` (bouton « Ajouter au dépôt ») et la page autonome [generateur-theme.html](generateur/generateur-theme.html) ouverte depuis le disque (copie pour settings.json, téléchargement).
8. ⏳ Générateur : page en français seulement ; traduction anglaise avant publication si voulue.

---

# v2026.12.0.25

1. ✅ Fushia (Frank) : barre de titre et coque modernUI `#ff00ff` → `#fd3f92`, texte noir. Roses de l'interface repris du thème d'avant v2026.12.0.24 et ramenés à la teinte de cette couleur (334°), puis correcteur de contrastes. Barre d'activité `#ff75b1`, boutons `#af004c`, survol de la barre d'outils `#ffb3d466`.
2. ℹ️ Sur `#fd3f92`, le noir pur plafonne à 6,30:1 : `MIN_FOND_IMPOSE` vaut 6,25 pour ce fond exact (l'exception `#ff00ff` est retirée). Page du générateur reconstruite.
3. ✅ `buildNumber` `2026.12.0.25`.

---

# v2026.12.0.24

1. ✅ Fushia plus fushia (Frank) : barre de titre et coque modernUI `#a30056` → `#ff00ff`, texte du titre `#f3f3f3` → `#000000`. Barre d'activité `#ff75bd` → `#ff75ff`. Tous les roses de l'interface ramenés à la teinte 300° (boutons, liens, bordures, centre de commandes, sélection), puis correcteur de contrastes. Terminal et couleurs du code inchangés.
2. ✅ Survol de la barre d'outils : voile gris → voile fushia clair `#ffb3ff66` (le gris assombrissait la barre, icônes à 5,93:1).
3. ℹ️ Sur `#ff00ff`, le maximum possible est 6,70:1 (noir pur), sous le seuil de 7:1. [contraste-noyau.mjs](scripts/contraste-noyau.mjs), `MIN_FOND_IMPOSE` : minimum 6,65 pour ce fond exact seulement. Page du générateur reconstruite.
4. ✅ `buildNumber` `2026.12.0.24`.

---

# v2026.12.0.23

1. ✅ Thèmes Mint, Orchid, Sky (générateur, Frank) contrôlés et enregistrés. Mint : entrée de `package.json` partie dans v2026.11.0.22 sans son fichier, rattrapé ici.
2. ✅ Orchid : bouton principal rose vif à texte noir mais boutons secondaires sombres à texte blanc (repris d'Amethyst) → icône du bouton coché survolé à 2,97:1. Boutons secondaires passés en clair, même teinte, saturation × 0,4 : fond `#d091c2` (8,51:1), survol `#ca84bb` (7,53:1), texte `#000000`.
3. ✅ Sky : `terminal.background` `#0059e0` → `#004ec5` (texte blanc 5,99 → 7,25:1).
4. ✅ README : section « Themes » (liste des thèmes clairs et sombres, ceux faits au générateur).
5. ✅ Générateur, test Lavender (modèle Sky) en échec : texte blanc sur terminal bleu, fond du terminal intouchable. `correction-noyau.mjs` : `terminal.background` n'est intouchable que s'il vaut le fond de l'éditeur ou du panneau ; un terminal coloré se corrige comme une barre.
6. ✅ Préparation de la publication : version `2026.12.0`, CHANGELOG daté du 22 décembre 2026, `buildNumber` `2026.12.0.23`.

---

# v2026.11.0.22

1. ✅ Générateur, « Ajouter au dépôt » : après un ajout réussi, la page affichait « Ce nom existe déjà » (le nom venait d'entrer dans la liste des noms pris). Elle affiche maintenant « Ajouté au dépôt ».
2. ✅ Générateur : le bouton du dépôt n'est plus réactivé en fin de génération ou de correction quand le nom est pris ; une nouvelle génération ne repropose plus un nom qu'on vient d'ajouter.
3. ✅ Thèmes Lime, Blue et Tangerine (Colorful) ajoutés par Frank avec le générateur : 0 paire sous le minimum. Page du générateur reconstruite (ils servent de modèles).
4. ✅ `buildNumber` `2026.11.0.22`.

---

# v2026.11.0.21

1. ✅ Générateur de thème. Page autonome [generateur/generateur-theme.html](generateur/generateur-theme.html) (versionnée, exclue du `.vsix`), assemblée par [construire-generateur.mjs](scripts/construire-generateur.mjs) (`npm run construire-generateur`) depuis [scripts/generateur/](scripts/generateur/) (page.html, page.css, page.js) : noyaux recopiés, défauts VS Code et thèmes du dépôt embarqués. Même page servie par [generer-theme.mjs](scripts/generer-theme.mjs) (`npm run generer`, 127.0.0.1:5177) avec le bouton « Ajouter au dépôt » : écrit `themes/<famille>/<fichier>` et insère l'entrée dans `package.json` après la dernière de la famille ; refus si fichier ou libellé déjà pris.
2. ✅ Noyaux sans accès disque, partagés Node / navigateur : [contraste-noyau.mjs](scripts/contraste-noyau.mjs) (contraste-lib.mjs n'en garde que la lecture des fichiers), [correction-noyau.mjs](scripts/correction-noyau.mjs) (`corrigerTheme(theme, gelees)` ; corriger-contrastes.mjs n'en garde que la ligne de commande), [generation-noyau.mjs](scripts/generation-noyau.mjs). Sorties du correcteur et du contrôle identiques avant/après.
3. ✅ Méthode : modèle Colorful le plus proche (ΔE Lab sur la barre de titre) ; fond clair → Colorful, foncé → Black (base Black, zones d'accent du modèle, teintes pâles exclues) ; transfert de teinte ±35° ; gris qui suivent le fond ; couleur de départ ajustée si ni blanc ni noir n'y atteint 7,3:1 ; avant-plans inversés puis correcteur commun (couleur de départ, fond et retouches gelés), jusqu'à 4 passages ; nom anglais évocateur libre.
4. ✅ Interface : couleur de départ, fond (blanc), case « Garder les couleurs des textes », modèle (automatique), aperçu cliquable d'une fenêtre VS Code (code Arduino coloré par les `tokenColors`), onglets Interface (toutes les clés, défauts compris), Textes, Sémantique, Contrastes, bouton « Corriger les contrastes », export `.json` et `settings.json`. Génération dans un Worker (repli direct).
5. ✅ [test-generateur.mjs](scripts/test-generateur.mjs) : 12 cas, 0 paire sous le minimum. `npm test` = validation + contrastes + générateur + page à jour (`construire-generateur.mjs --verifier`).
6. ✅ README : section « Make your own theme » avec le lien de téléchargement. CHANGELOG : tête renommée `2026.12.0` (mois changé).
7. ✅ `buildNumber` `2026.11.0.21`.

---

# v2026.11.0.20

1. ✅ Publication par Trusted Publishing (OIDC), plus aucun PAT : [publier.yml](.github/workflows/publier.yml) recopié de Kablix (étiquette `v<version>`, environnement `marketplace`, garde-fous étiquette = version et tête du CHANGELOG datée, `npm test`, Marketplace puis Open VSX avec `--skip-duplicate`).
2. ✅ [publier.mjs](scripts/publier.mjs) recopié de Kablix (`OPTIONS_PAQUET = []`) : ne publie plus, vérifie puis pose et envoie l'étiquette ; `--dry-run` construit le `.vsix`.
3. ✅ `@vscode/vsce` `4.1.1` et `ovsx` `1.3.0` en devDependencies exactes (la 4.0.0 de vsce échoue en OIDC).
4. ✅ [CLAUDE.md](CLAUDE.md) créé : section « Publication — Trusted Publishing, AUCUN PAT ». `.vscodeignore` : `.github/**` et `CLAUDE.md` exclus du `.vsix`.
5. ⏳ Frank : enregistrer la politique Trusted Publishing sur la Marketplace (éditeur electropol-fr) et sur open-vsx.org — dépôt `FrankSAURET/colored-theme`, flux `publier.yml`, environnement `marketplace`.
6. ✅ `buildNumber` `2026.11.0.20`.

---

# v2026.11.0.19

1. ✅ Cause de l'icône invisible du moniteur série (Arduino Light) : bouton coché + survolé = icône `button.foreground` `#f7f9f9` sur `button.secondaryHoverBackground`. Aucun thème ne définissait cette clé ; défaut VS Code `lighten(list.hoverBackground, 0.2)` = `#ffffff` → 1,06:1. Correction : boutons secondaires dérivés des boutons principaux (même teinte, saturation × 0,4), puis contraste ajusté. Arduino Light : survol `#1c4143`, 10,53:1.
2. ✅ `scripts/extraire-defauts-vscode.mjs` → `scripts/defauts-vscode.json` : 980 couleurs par défaut de VS Code 1.147 (arbres `darken`, `transparent`, références…), évaluées thème par thème.
3. ✅ `scripts/contraste-lib.mjs` + `scripts/controle-contrastes.mjs` (`npm run contrastes`) : 2470 paires avant-plan/fond, transparence composée sur la pile de calques, éléments désactivés exclus. Seuils : texte et icônes 7:1 à 12:1, secondaires ≥ 4,5:1, bordures ≥ 3:1. Code de sortie 1 sous le minimum.
4. ✅ `scripts/corriger-contrastes.mjs` (`--ecrire`) : une clé par tour, luminosité HSL seule (teinte et saturation d'origine), surfaces de base intouchables (`editor`, `sideBar`, `panel`, `terminal`), survols et sélections gardés visibles, fonds bornés à ±0,3 de luminosité (±0,55 pour les défauts VS Code et les fonds de fenêtre inactive). Clés absentes ajoutées en tête de `colors` sous un commentaire.
5. ✅ Résultat par thème (paires sous le minimum avant → après, clés modifiées ou ajoutées) : Arduino Dark 43 → 0 (42) ; Black 46 → 0 (45) ; Arduino Light 86 → 0 (68) ; Amber 79 → 0 (65) ; Amethyst 58 → 0 (54) ; Auburn 73 → 0 (65) ; China Blue 67 → 0 (60) ; Cognac 68 → 0 (62) ; Fushia 72 → 0 (69) ; Green Malachite 73 → 0 (64) ; Ice 113 → 0 (89) ; Peacock 73 → 0 (64) ; Pink 71 → 0 (65) ; Quiet Light 91 → 0 (55) ; Red 75 → 0 (70) ; Yellow 66 → 0 (60). Textes principaux au-dessus de 12:1 : 58 → 0.
6. ℹ️ Exceptions assumées : textes secondaires (descriptions, désaccentués, indices) à 4,5:1 minimum ; bordures à 3:1 minimum.
7. ℹ️ Couleurs vives retouchées : Fushia barre d'activité `#db0073` → `#ff75bd` (icônes violet foncé conservées) ; Red barre d'activité `#ff3300` → `#991f00` ; Ice survol des boutons `#00cccc` → `#005a5a` ; barre d'état « débogage » `#cc6633` → `#e1a485` (11 thèmes colorés) ; fonds de barre d'activité « fenêtre inactive » foncés sur les thèmes colorés ; bannière (défaut VS Code) éclaircie ou foncée selon le thème.
8. ⏳ À vérifier à l'écran : Red survol de la barre d'activité presque transparent (`#a1a1a103`) ; Black `toolbar.activeBackground` `#03030458` ; Arduino Light résultats de recherche `#efefeb` / `#ffc7a359` ; Ice `findMatchHighlightBackground` `#3ed3e740` ; Amber/Yellow boutons secondaires très pâles.
9. ✅ `npm test` = validation JSONC + contrôle des contrastes. `.vscodeignore` : `scripts/**`, `A Examiner/**`, `Archives/**` exclus du `.vsix`.
10. ℹ️ `scripts/_dbg.mjs` (mise au point) déplacé dans `A Examiner/scripts/`.
11. ✅ `buildNumber` `2026.11.0.19`.

---

# v2026.11.0.18

1. ✅ Publication préparée : CHANGELOG `2026.11.0` daté du 14 novembre 2026.
2. ✅ `version` `2026.11.0`, `buildNumber` `2026.11.0.18`.
3. ✅ `2026.10.0` confirmée en ligne sur la place de marché (`vsce show`).
4. ⏳ README anglais : pas de mention des thèmes Ice/Pink ni de la coloration Arduino/Python — traduction sur demande.

---

# v2026.10.0.17

1. ✅ Coloration sémantique activée (`"semanticHighlighting": true`) dans les 16 thèmes ; Quietlight l'avait déjà.
2. ✅ `semanticTokenColors` ajoutés partout, limités aux langages `python`, `cpp`, `c` (sélecteurs `type:langage`) : 32 jetons × 3 langages. Types standard + Pylance (`selfParameter`, `clsParameter`, `module`) + C/C++ (`macro`, `templateType`, `operatorOverload`…). Couleurs relevées sur la coloration TextMate actuelle de chaque thème (couleur, gras, italique) : `macro`, `enumMember`, `variable.readonly` → constante (`LED_PIN` enfin en couleur de constante) ; `parameter` → paramètre ; `selfParameter` → couleur de `self`.
3. ✅ Arduino Light/Dark : l'entrée `"macro"` existante est conservée ; le bloc s'ajoute à la suite.
4. ℹ️ L'activation vaut pour tous les langages : ailleurs qu'en Python/C/C++, VS Code se rabat sur les scopes TextMate équivalents, donc à peu près les mêmes couleurs qu'avant. À surveiller à l'écran (TypeScript, JavaScript).
5. ℹ️ Non vérifiable par script (il faut Pylance / C/C++ en marche) : contrôle à l'écran avec `Developer: Inspect Editor Tokens and Scopes` sur `tests/`.
6. ✅ `buildNumber` `2026.10.0.17`.

---

# v2026.10.0.16

1. ✅ Coloration complète Arduino (C/C++) et Python/MicroPython. Mesure faite avec le moteur TextMate de VS Code (`vscode-textmate` + grammaires `cpp` et `MagicPython` de l'installation) sur les deux exemples : jetons à la couleur par défaut avant → après : colorés 11 thèmes 530 → 0, Black 530 → 0, Arduino Light/Dark 601 → 0, Quietlight 179 → 0, Ice déjà 0 (inchangé).
2. ✅ Bloc `// --- Compléments Arduino (C/C++) et Python / MicroPython ---` en fin de `tokenColors`. Toutes les règles sont préfixées `source.cpp` / `source.c` / `source.python` : aucun effet sur les autres langages. Racine `source.python`/`source.cpp` = couleur des variables (noms nus que la grammaire ne qualifie pas).
3. ✅ Couleurs reprises de la palette de chaque thème (fonctions, types, constantes, ponctuation…). Teintes nouvelles seulement là où le thème n'avait rien : clairs variables `#375623`, attributs `#548235`, `self`/`this`/noms magiques `#c00000` italique ; Black `#9cdcfe`, `#a9d18e`, `#ff7c80` (ses variables `#ffffff` étaient indiscernables du défaut `#f6f6f6`).
4. ✅ Filtre : une règle (ou un scope) qui changeait la couleur d'un jeton déjà coloré a été écartée. Contrôle final : 0 jeton déjà coloré modifié.
5. ℹ️ Limite TextMate : `LED_PIN` (MAJUSCULES avec `_`) reste en couleur variable — la grammaire C++ le classe `snake-case` comme `ma_variable`. `HIGH`, `OUTPUT`, `A0` (MAJUSCULES sans `_`) prennent la couleur des constantes.
6. ℹ️ Coloration sémantique (Pylance, C/C++) non activée dans les thèmes : inchangé.
7. ✅ `tests/exemple-arduino.ino` et `tests/exemple-micropython.py` ; `tests/**` exclu du `.vsix`.
8. ✅ CHANGELOG : section `2026.10.1` renommée `2026.11.0` (mois courant = novembre).
9. ✅ `buildNumber` `2026.10.0.16`.

---

# v2026.10.0.15

1. ✅ Ice : traits des tableaux de Claude Code invisibles. Leur CSS lit `inlineChatInput.border` → `input.border` → `widget.border` ; Ice avait `input.border` `#e0eff1` (quasi blanc). Ajout de `inlineChatInput.border` `#8fb5bb`, `input.border` laissé tel quel.
2. ℹ️ Autres thèmes non concernés : `input.border` `#ababab` ou valeur par défaut `#7f7f7f66`, visibles.
3. ✅ `buildNumber` `2026.10.0.15`.

---

# v2026.10.0.14

1. ✅ Zone de recherche (Command Center) façon Ice sur les 11 thèmes colorés clairs : `commandCenter.background` = 12 % de la bordure + 88 % de blanc, `commandCenter.foreground` foncé jusqu'à 7:1 minimum (Yellow `#d6ab00` → `#675200`, Amber `#675300`), `inactiveForeground` ≥ 4,5:1 (déjà le cas partout).
2. ✅ Amber et Yellow : bordures du Command Center `#ffcb00` → `#a68500` (2,1:1 sur la barre au lieu de 1,1).
3. ✅ Arduino Dark : fond du Command Center `#171e21` (identique à la barre) → `#163235`, teinté sarcelle.
4. ℹ️ Black, Arduino Light, Quietlight et Ice inchangés : fond déjà distinct de la barre et texte contrasté.
5. ✅ `buildNumber` `2026.10.0.14`.

---

# v2026.10.0.13

1. ✅ Pink : retouches de Frank enregistrées (barres `#ffa7c4`, barre d'état `#fd7fb6`, fond du terminal `#f2e7ed`).
2. ✅ Pink : terminal accordé au fond pâle. Texte `#3a0a24`, 16 couleurs ANSI foncées dans leur teinte jusqu'à 4,5:1 minimum (`ansiWhite`/`ansiBrightWhite` en gris lisible), curseur `#c2185b`, sélection `#d81b6033`.
3. ℹ️ Les variantes « bright » sont presque identiques aux normales : sur fond pâle, la marge entre lisible et clair est étroite.
4. ✅ `buildNumber` `2026.10.0.13`.

---

# v2026.10.0.12

1. ✅ Nouveau thème `pink-color-theme.json` (« Colored Theme (Pink) »), création originale : Light Pink (`mgwg.light-pink-theme`) n'a aucune licence, donc rien n'en est repris. Structure copiée de Fushia, palette rose tendre : fond des barres `#f48fb1`, accent `#c2185b`, texte sur barres `#6d0b3f` (contraste 5,3), bouton blanc sur accent (5,9).
2. ✅ Fonds inactifs et textes inactifs calculés avec les mêmes règles que les autres thèmes clairs (`#fbd8e4`, titre inactif `#f171b5`).
3. ✅ `buildNumber` `2026.10.0.12`.

---

# v2026.10.0.11

1. ✅ `activityBar.inactiveForeground` remis partout à sa valeur d'origine (celle de v2026.10.0.6), à la demande de Frank. `titleBar.inactiveForeground` garde la version éclaircie.
2. ✅ `buildNumber` `2026.10.0.11`.

---

# v2026.10.0.10

1. ✅ Correction de v2026.10.0.9 (Frank voulait l'inverse) : `titleBar.inactiveForeground` et `activityBar.inactiveForeground` = teinte et saturation de l'équivalent actif, luminosité HSL rapprochée du blanc de 60 % (`l + (1 − l) × 0,6`). Effet pâle : contraste 1,1 à 2,5 sur le fond inactif.
2. ✅ `buildNumber` `2026.10.0.10`.

---

# v2026.10.0.9

1. ✅ 13 thèmes clairs : `titleBar.inactiveForeground` et `activityBar.inactiveForeground` = teinte et saturation de leur équivalent actif (`titleBar.activeForeground`, `activityBar.foreground`), luminosité HSL divisée par 2. Les blancs `#ededed`/`#f3f3f3` deviennent gris `#777777`/`#7a7a7a`.
2. ℹ️ `activityBar.inactiveForeground` colore aussi les icônes non sélectionnées de la fenêtre active.
3. ✅ `buildNumber` `2026.10.0.9`.

---

# v2026.10.0.8

1. ✅ Lot v2026.10.0.7 annulé à la demande de Frank : `titleBar.inactiveForeground` et `activityBar.inactiveForeground` reviennent aux valeurs de v2026.10.0.6. Modifications de Frank sur yellow (`#ffee00`) conservées.
2. ✅ `buildNumber` `2026.10.0.8`.

---

# v2026.10.0.7

1. ✅ 13 thèmes clairs : `titleBar.inactiveForeground` estompé (teinte du thème, saturation × 0,6, contraste 2:1 sur le fond inactif). Choix de Frank : pâle plutôt que lisible.
2. ✅ `activityBar.inactiveForeground` : même teinte, contraste ≥ 2:1 à la fois sur la barre active et sur la barre inactive pastel. Les icônes non sélectionnées deviennent foncées sur auburn, cognac, fushia, green malachite, peacock et red (au lieu de `#ededed`).
3. ✅ `buildNumber` `2026.10.0.7`.

---

# v2026.10.0.6

1. ✅ 13 thèmes clairs : `titleBar.inactiveBackground`, `modernUI.inactiveShellBackground`, `modernActivityBar.inactiveBackground` = `titleBar.activeBackground` mélangé à 65 % de blanc (même teinte, pastel). Script ponctuel, non conservé.
2. ✅ `titleBar.inactiveForeground` et `commandCenter.inactiveForeground` foncés (même teinte) jusqu'à un contraste ≥ 4,5:1 sur le nouveau fond.
3. ℹ️ Thèmes sombres (Black, Arduino dark) non modifiés : un fond inactif clair y casserait le thème.
4. ✅ `buildNumber` `2026.10.0.6`.

---

# v2026.10.0.5

1. ✅ `npm run package` (`scripts/paquet.mjs`) : construit `coloredtheme-<buildNumber>.vsix` et l'installe dans VS Code (`--no-install` pour construire seulement).
2. ✅ `buildNumber` `2026.10.0.5`.

---

# v2026.10.0.4

1. ✅ Préparation de la publication : version publique `2026.10.0`, CHANGELOG daté du 28 octobre 2026.
2. ✅ `buildNumber` `2026.10.0.4`.

---

# v2026.9.1.3

1. ✅ Ice : clés du panneau et du terminal regroupées sous des commentaires.
2. ✅ Ice : terminal sur fond bleu `#164aaa`, texte blanc, curseur jaune, sélection en voile blanc, 16 couleurs ANSI claires (contraste ≥ 4,5:1 sauf `ansiBlack`).
3. ℹ️ Command Center en Modern UI : fond forcé à transparent par VS Code (`.modern-ui .agent-status-pill … !important`), aucune clé de remplacement. Seuls `commandCenter.border` et les couleurs de texte agissent. Contournement : `chat.agentsControl.enabled: false` (non testé).
4. ✅ `buildNumber` `2026.9.1.3`, `.vsix` construit sur demande.

---

# v2026.9.1.2

1. ✅ 30 clés Modern UI ajoutées aux 14 thèmes, calculées depuis les couleurs classiques : coque = `titleBar.activeBackground`, cartes = fond de l'éditeur, barre d'activité = `activityBar.*`, onglets = `tab.*`, poignée et `sash.hoverBorder` = `titleBar.activeForeground` (visible sur la coque). Script ponctuel, non conservé dans le projet.
2. ✅ Ice : `sash.hoverBorder` ajouté, barre de menu (`titleBar.activeBackground`) alignée sur la coque.
3. ✅ `buildNumber` `2026.9.1.2`.
4. ✅ Ice : 15 clés manquantes ajoutées (Command Center, Sticky Scroll, Inlay Hints, Testing, Chat, brackets) — `npm run validate:themes` passe sur les 15 thèmes.
5. ℹ️ Correction de l'analyse v1.4.1 : modernUI SE corrige depuis le thème, via les clés `modernUI.*`, `modernActivityBar*`, `surface.*` (doc Theme Color, section « Modern UI colors »).

---

# v2026.9.1.1 (en cours)

1. ✅ Ajout du thème `ice-color-theme` (copie de Noctis Hibernus, MIT, crédit Liviu Schera dans le JSON et le README).
2. ✅ `buildNumber` `2026.9.1.1` ajouté au manifeste.
3. ⏳ Capture d'écran du thème Ice pour le README.
4. ✅ Ice : clés abandonnées corrigées (`activityBar.dropBackground` → `dropBorder`, `welcomePage.button*` retirées, `editorIndentGuide.*` → `*1`).
5. ℹ️ modernUI actif : `activityBar.foreground` et `activityBar.border` sont aussi ignorés (constaté le 26/10/2026), pas seulement les fonds. Essais de thème à faire avec `workbench.experimental.modernUI: false`.

---

# v2026.9.1 (en cours)

1. ✅ Coloration syntaxique Arduino light/dark alignée sur l'IDE officiel (theme.txt).
2. ✅ Macros `HIGH`/`OUTPUT`/etc. forcées en teal via `semanticTokenColors`.
3. ✅ Trait vertical de l'explorateur : contraste renforcé une nouvelle fois (14 thèmes).
4. ✅ Couleur des liens très fortement contrastée (14 thèmes).
5. ✅ `npm run publier` : [publier.mjs](scripts/publier.mjs) construit un `.vsix` puis l'envoie au Marketplace et à Open VSX. Garde-fou CHANGELOG, `OVSX_PAT` exigé, `--dry-run`. `"private": true` ajouté.
5. ✅ Correction `textPreformat.foreground` codé en dur en vert → aligné sur l'accent de chaque thème.
6. ✅ Bump de version `2026.9.1`.

---

# v2026.8.1 (2026.8.10)

1. ✅ Retrait des 12 clés `welcomePage.button*` dépréciées.
2. ✅ Ajout des couleurs Command Center, Sticky Scroll, guides, Inlay Hints, Testing, Chat et brackets dans les 14 thèmes.
3. ✅ Ajout de la validation JSONC des thèmes via `npm run validate:themes`.
4. ✅ Correction de Quietlight : type `light` manquant.
5. ✅ Bump de version `2026.8.1`.

# v2026.8.0 (2026.8.10)

1. ✅ Ajout de l'initialisation de `.vscode/settings.json` à l'ouverture ou l'ajout d'un dossier workspace.
2. ✅ Ajout du réglage `colored-theme.initializeLocalTheme`, activé par défaut.
3. ✅ Bump de version `2026.8.0`.
4. ✅ Documentation du réglage dans le README.
5. ✅ CHANGELOG : ajout des notes de version et de l'explication CalVer.

# v1.4.2 (2026.7.20)

1. ✅ Bump 1.4.2 : la 1.4.1 avait été publiée avant la mise à jour du README, la version au Marketplace n'avait donc pas la section modernUI. Republication nécessaire.

# v1.4.1 (2026.7.20)

1. ✅ Bordures `activityBar.border` / `titleBar.border` validées visuellement — conservées.
2. ✅ README : section « Known issue » sur `workbench.experimental.modernUI`, avec la règle CSS en cause et le contournement.
3. ✅ Signalé sur `microsoft/vscode` — pas d'issue créée, le problème était **déjà ouvert** sous [#326445](https://github.com/microsoft/vscode/issues/326445) (« workbench.colorCustomizations stop working after update to V1.130 »). Commentaire technique ajouté avec la règle CSS en cause : [#issuecomment-5019785750](https://github.com/microsoft/vscode/issues/326445#issuecomment-5019785750). Peacock (4M+ utilisateurs) est touché de la même façon.
4. ✅ Remote git corrigé : `huacat.office-theme` → `colored-theme`. Plus de redirection GitHub. (`package.json` pointait déjà sur la bonne URL.)
5. ⚠️ **En 1.130, `modernUI` est activé PAR DÉFAUT** (constaté sur 1.130.0-insider dans #326445). À la sortie stable, tous les utilisateurs verront les barres grises sans avoir rien activé. La section README devient essentielle.

# v1.4.0 (2026.7.20)

1. ✅ Correction `auburn` : `#9d3eoc` → `#9d3e0c`. Le `o` n'est pas hexadécimal, VS Code ignorait silencieusement la couleur — 13 occurrences dans le fichier, tout le thème était touché.
2. ✅ Correction `Arduino-light` : `"type": "default"` → `"light"` (valeur non supportée par VS Code).
3. ✅ Ajout des clés absentes, dérivées des couleurs existantes : `titleBar.inactiveBackground` / `inactiveForeground`, `menu.background` / `foreground`, `menubar.selection*`, `activityBarBadge.*`, `activityBar.inactiveForeground`.
4. ✅ Ajout `activityBar.border` + `titleBar.border` sur les 14 thèmes (commit isolé `5a53840`, annulable seul).
5. ✅ Garde-fou de contraste WCAG sur toutes les couleurs générées : le ratio texte/fond ne descend jamais sous le seuil (3.0 normal, 2.2 pour les états inactifs). Contraste identique à l'état d'origine après modification.
6. ℹ️ `contrastBorder` volontairement non ajouté : réservé aux thèmes haut contraste.
7. ℹ️ **modernUI (VS Code 1.129+)** : la demande initiale était de rendre les thèmes compatibles. Analyse du bundle `workbench.desktop.main.css` — une règle CSS force `background-color: transparent !important` sur `.part.activitybar`, `.part.titlebar` et `.part.statusbar` sous `.floating-panels`. Aucune clé de couleur n'a changé, aucune nouvelle clé n'existe. **Non corrigeable depuis un fichier de thème.** Contournement utilisateur : `workbench.experimental.modernUI: false`.

# v1.3.2 (2026.7.02)

1. ✅ Amélioration mineure du contraste.
