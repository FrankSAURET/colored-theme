/**
 * Modèles du générateur (côté Node) : les thèmes déclarés dans package.json, lus et analysés.
 * Renvoie [{ fichier: 'Colorful/x-color-theme.json', famille, label, json }].
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { racine, retirerCommentaires } from './contraste-lib.mjs';

export function chargerModeles() {
	const paquet = JSON.parse(readFileSync(join(racine, 'package.json'), 'utf8'));
	return paquet.contributes.themes.map(t => {
		const fichier = t.path.replace(/^\.\/themes\//, '');
		const json = JSON.parse(retirerCommentaires(readFileSync(join(racine, 'themes', fichier), 'utf8')));
		return { fichier, famille: fichier.split('/')[0], label: t.label, json };
	});
}

/** Noms déjà pris (libellés sans « Colored Theme ( ) » et fichiers), pour nomEvocateur. */
export function nomsPris(modeles) {
	return modeles.flatMap(m => [m.label.replace(/^Colored Theme \((.*)\)$/, '$1'), m.fichier.split('/')[1].replace(/-color-theme\.json$/, '')]);
}
