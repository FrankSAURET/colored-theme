/**
 * Test du générateur : quelques couleurs de départ (claires, foncées, vives, grises) sur fond
 * blanc, crème et sombre, textes gardés ou non. Chaque thème produit doit passer le contrôle
 * des contrastes (aucune paire sous le minimum) et garder la couleur de départ et le fond.
 *
 * Usage : node scripts/test-generateur.mjs [--detail]
 */

import { chargerModeles, nomsPris } from './modeles-themes.mjs';
import { genererTheme, bilanContrastes } from './generation-noyau.mjs';

const detail = process.argv.includes('--detail');
const modeles = chargerModeles();
const cas = [
	['#2266cc', '#ffffff', true], ['#e8c000', '#ffffff', true], ['#00a19a', '#fdf6e3', false], ['#c21e56', '#ffffff', false],
	['#808080', '#ffffff', true], ['#ffb38a', '#f4f4f4', true], ['#1b2a5e', '#1e1e1e', true], ['#7fbf1a', '#262626', false],
	['#ff0000', '#101010', true], ['#a78bd4', '#ffffff', false], ['#00a19a', '#1e1e1e', false], ['#c1def0', '#252526', true],
];

let echecs = 0;
for (const [couleur, fond, garderTextes] of cas) {
	const t0 = Date.now();
	const g = genererTheme({ couleur, fond, garderTextes, pris: nomsPris(modeles) }, modeles);
	const b = bilanContrastes(g.json);
	const ok = b.echecs === 0 && g.json.colors['titleBar.activeBackground'] === (g.ajustee ?? couleur) && g.json.colors['editor.background'] === fond;
	if (!ok) echecs++;
	console.log(`${ok ? 'ok   ' : 'ÉCHEC'} ${couleur} sur ${fond}${garderTextes ? '' : ' (textes recalculés)'}${g.ajustee ? ` (ajustée ${g.ajustee})` : ''} → ${g.identite.label} [${g.famille}, ${g.modele}] : ${b.paires} paires, ${b.echecs} sous le minimum, ${b.forts} au-dessus de 12, ${Date.now() - t0} ms`);
	if (detail || !ok) for (const x of b.resultats.filter(y => !y.ok)) console.log(`      ${x.r.toFixed(2)} (min ${x.min}) ${x.fg.cle} / ${x.bg.cle}`);
}
console.log(echecs ? `\n${echecs} thème(s) généré(s) en échec.` : '\nGénérateur : tous les thèmes produits passent le contrôle.');
process.exit(echecs ? 1 : 0);
