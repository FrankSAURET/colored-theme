# Colored Theme — consignes du projet

Extension `electropol-fr.coloredtheme` (thèmes colorés + Arduino), publiée sur le Visual Studio Marketplace et sur Open VSX. Suivi du travail : [todo.md](todo.md).

## Publication — Trusted Publishing, AUCUN PAT (depuis le 02/12/2026)
Les PAT Marketplace et Open VSX sont **supprimés** : plus de publication depuis le poste. La seule voie : une étiquette `v<version>` déclenche [publier.yml](.github/workflows/publier.yml) (GitHub Actions, OIDC), qui publie sur le Marketplace PUIS sur Open VSX.
1. « On prépare la publication » : version calver du jour dans package.json et le lock, CHANGELOG daté (titre de tête = cette version), todo, `npm test` + `npm run compile`, enregistrement + envoi sur `master`.
2. « Publie » : `npm run publier` (vérifie CHANGELOG, enregistrement envoyé, étiquette libre, puis pose et envoie `v<version>`). `npm run publier -- --dry-run` construit le `.vsix` sans rien poser (refusé tant que la tête du CHANGELOG ne porte pas la version de package.json).
3. Frank approuve : Actions → le travail → **Review deployments** → `marketplace`. Je surveille (`gh run watch <id>`), puis vérifie en ligne : `curl https://open-vsx.org/api/electropol-fr/coloredtheme/<version>` (200) et `npx @vscode/vsce show electropol-fr.coloredtheme`. Compter ~12 min entre « Published » et l'affichage.
4. Échec avant toute publication → corriger, retirer l'étiquette (`git push origin :v<version>` + `git tag -d`) et la reposer. Open VSX seul en échec → « Re-run jobs » (`--skip-duplicate` saute le Marketplace).
- **`@vscode/vsce` ≥ 4.1.1** obligatoire : la 4.0.0 envoie l'échange OIDC sans `api-version` (400 de la Marketplace). Version figée exacte dans package.json (`4.1.1`), comme `ovsx` (`1.3.0`, gère `--trusted-publishing`).
- Politiques à enregistrer une fois sur les deux sites : dépôt `FrankSAURET/colored-theme`, flux `publier.yml`, environnement `marketplace`.
- `.vsix` de développement (buildNumber) : `npm run package` (inchangé, sans rapport avec la publication).
