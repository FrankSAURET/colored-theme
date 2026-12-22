/**
 * Bibliothèque commune au contrôle et à la correction des contrastes des thèmes (côté Node).
 *
 * Le calcul est dans contraste-noyau.mjs (partagé avec le générateur de thème du navigateur) ;
 * ce fichier ajoute l'accès disque : défauts de VS Code, liste et lecture des thèmes.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { definirDefauts, analyserTheme } from './contraste-noyau.mjs';

export * from './contraste-noyau.mjs';

export const racine = resolve(dirname(fileURLToPath(import.meta.url)), '..');
definirDefauts(JSON.parse(readFileSync(join(racine, 'scripts', 'defauts-vscode.json'), 'utf8')).couleurs);

/** Liste des thèmes (chemins absolus), triés. */
export function fichiersThemes() {
	const res = [];
	for (const sous of ['Black', 'Colorful']) {
		const d = join(racine, 'themes', sous);
		for (const f of readdirSync(d)) if (f.endsWith('-color-theme.json')) res.push(join(d, f));
	}
	return res.sort();
}

export function lireTheme(chemin) {
	return analyserTheme(readFileSync(chemin, 'utf8'), chemin);
}
