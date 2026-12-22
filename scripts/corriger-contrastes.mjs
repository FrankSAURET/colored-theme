/**
 * Correcteur des contrastes des thèmes (outil ponctuel, à relancer si un thème change).
 *
 * Usage : node scripts/corriger-contrastes.mjs [--ecrire] [--theme <morceau du nom>]
 *   sans --ecrire : simulation, affiche les modifications prévues.
 *
 * La méthode est dans correction-noyau.mjs (partagée avec le générateur de thème).
 * Les clés modifiées sont remplacées sur place ; les clés absentes sont ajoutées en tête de
 * `colors`, sous un commentaire.
 */

import { writeFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fichiersThemes, lireTheme, evaluerTheme, versHex, racine } from './contraste-lib.mjs';
import { corrigerTheme } from './correction-noyau.mjs';

const args = process.argv.slice(2);
const ecrire = args.includes('--ecrire');
const filtre = args.includes('--theme') ? args[args.indexOf('--theme') + 1] : null;

// --- Écriture dans le fichier JSONC ----------------------------------------------------------

/** Bornes [début, fin] du bloc `"colors": { … }` (chaînes et commentaires respectés). */
function blocColors(texte) {
	const debut = texte.indexOf('{', texte.search(/"colors"\s*:/));
	let prof = 0, chaine = false, echap = false;
	for (let i = debut; i < texte.length; i++) {
		const c = texte[i];
		if (chaine) { if (echap) echap = false; else if (c === '\\') echap = true; else if (c === '"') chaine = false; continue; }
		if (c === '"') chaine = true;
		else if (c === '/' && texte[i + 1] === '/') { i = texte.indexOf('\n', i); if (i < 0) break; }
		else if (c === '{') prof++;
		else if (c === '}' && --prof === 0) return [debut, i];
	}
	throw new Error('bloc colors non fermé');
}

function ecrireTheme(theme, surch) {
	let texte = theme.texte;
	const fin = texte.includes('\r\n') ? '\r\n' : '\n';
	const [d, f] = blocColors(texte);
	let bloc = texte.slice(d, f);
	const ajouts = [];
	for (const [cle, c] of Object.entries(surch)) {
		const hex = versHex(c);
		const echappe = cle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		const motif = new RegExp(`("${echappe}"\\s*:\\s*)"[^"]*"`, 'g');
		let trouve = false;
		bloc = bloc.split(fin).map(l => (l.trim().startsWith('//') ? l : l.replace(motif, (m, p) => { trouve = true; return `${p}"${hex}"`; }))).join(fin);
		if (!trouve) ajouts.push([cle, hex]);
	}
	if (ajouts.length) {
		const indent = /\{\s*?\r?\n([ \t]*)/.exec(bloc)?.[1] ?? '    ';
		const lignes = [`${indent}// Contrastes 7:1 à 12:1 — clés ajoutées par scripts/corriger-contrastes.mjs`, ...ajouts.sort().map(([k, v]) => `${indent}"${k}": "${v}",`)];
		const premiereLigne = bloc.indexOf(fin) + fin.length;
		bloc = bloc.slice(0, premiereLigne) + lignes.join(fin) + fin + bloc.slice(premiereLigne);
	}
	texte = texte.slice(0, d) + bloc + texte.slice(f);
	writeFileSync(theme.chemin, texte);
}

// --- Programme principal ---------------------------------------------------------------------

for (const chemin of fichiersThemes()) {
	if (filtre && !chemin.toLowerCase().includes(filtre.toLowerCase())) continue;
	const theme = lireTheme(chemin);
	const avant = evaluerTheme(theme);
	const { surch, journal } = corrigerTheme(theme);
	const apres = evaluerTheme(theme, surch);
	const n = l => l.filter(x => !x.ok).length, forts = l => l.filter(x => x.ok && x.tropFort).length;
	console.log(`\n=== ${theme.nom} (${relative(racine, chemin).replace(/\\/g, '/')}) : sous le minimum ${n(avant)} → ${n(apres)}, au-dessus de 12 ${forts(avant)} → ${forts(apres)}, ${Object.keys(surch).length} clés modifiées`);
	for (const l of journal) console.log('  ' + l);
	for (const x of apres.filter(y => !y.ok)) console.log(`  RESTE ${x.r.toFixed(2)} (min ${x.min}) ${x.fg.cle} / ${x.bg.cle}`);
	for (const x of apres.filter(y => y.ok && y.tropFort)) console.log(`  FORT ${x.r.toFixed(2)} ${x.fg.cle} / ${x.bg.cle}`);
	if (ecrire) ecrireTheme(theme, surch);
}
