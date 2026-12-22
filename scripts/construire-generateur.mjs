/**
 * Assemble la page autonome du générateur : generateur/generateur-theme.html.
 *
 * Un seul fichier, sans dépendance ni réseau : les noyaux (contraste, correction, génération)
 * sont recopiés dans un script classique, avec les défauts de VS Code et les thèmes du dépôt
 * comme modèles. Sources de la page : scripts/generateur/ (page.html, page.css, page.js).
 *
 * Usage : node scripts/construire-generateur.mjs [--verifier]
 *   --verifier : n'écrit rien ; code de sortie 1 si le fichier publié n'est plus à jour
 *   (thème modifié, noyau modifié… → relancer sans option).
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { racine } from './contraste-lib.mjs';
import { chargerModeles } from './modeles-themes.mjs';

const MODULES = ['contraste-noyau.mjs', 'correction-noyau.mjs', 'generation-noyau.mjs'];
export const SORTIE = join(racine, 'generateur', 'generateur-theme.html');

/** Module ES → bloc de script classique enregistré dans `__m`. */
function convertirModule(nom) {
	const source = readFileSync(join(racine, 'scripts', nom), 'utf8').replace(/\r\n/g, '\n');
	const exports = [...source.matchAll(/^export (?:function|const|let) (\w+)/gm)].map(m => m[1]);
	if (/^export (?!function|const|let)/m.test(source)) throw new Error(`${nom} : export non pris en charge (function, const, let seulement)`);
	const corps = source
		.replace(/^import \{([^}]*)\} from '\.\/([\w-]+\.mjs)';$/gm, (m, noms, mod) => {
			if (!MODULES.includes(mod)) throw new Error(`${nom} : import de ${mod} hors noyau`);
			return `const {${noms}} = __m['${mod}'];`;
		})
		.replace(/^export /gm, '');
	if (/^import /m.test(corps)) throw new Error(`${nom} : import non pris en charge (une ligne, depuis un noyau)`);
	return `__m['${nom}'] = (() => {\n${corps}\nreturn { ${exports.join(', ')} };\n})();\n`;
}

/** Page complète. `depot` : vrai quand la page est servie par generer-theme.mjs. */
export function construirePage({ depot = false } = {}) {
	const dossier = join(racine, 'scripts', 'generateur');
	const lire = f => readFileSync(join(dossier, f), 'utf8').replace(/\r\n/g, '\n');
	const paquet = JSON.parse(readFileSync(join(racine, 'package.json'), 'utf8'));
	const donnees = {
		version: paquet.version,
		depot,
		defauts: JSON.parse(readFileSync(join(racine, 'scripts', 'defauts-vscode.json'), 'utf8')).couleurs,
		modeles: chargerModeles(),
	};
	const proteger = t => t.replace(/<\/(script)/gi, '<\\/$1');
	const moteur = 'var __m = {};\n' + MODULES.map(convertirModule).join('\n');
	return lire('page.html')
		.replace('/*@CSS@*/', () => lire('page.css'))
		.replace('/*@MOTEUR@*/', () => proteger(moteur))
		.replace('/*@DONNEES@*/', () => proteger(`var DONNEES = ${JSON.stringify(donnees)};`))
		.replace('/*@PAGE@*/', () => proteger(lire('page.js')))
		.replace(/@VERSION@/g, paquet.version);
}

// --- Programme principal (seulement lancé directement) --------------------------------------

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const page = construirePage();
	if (process.argv.includes('--verifier')) {
		const actuel = existsSync(SORTIE) ? readFileSync(SORTIE, 'utf8').replace(/\r\n/g, '\n') : '';
		if (actuel !== page) {
			console.error('generateur/generateur-theme.html n\'est plus à jour : lancer « npm run construire-generateur ».');
			process.exit(1);
		}
		console.log('Générateur : generateur/generateur-theme.html à jour.');
	} else {
		mkdirSync(dirname(SORTIE), { recursive: true });
		writeFileSync(SORTIE, page);
		console.log(`Générateur écrit : generateur/generateur-theme.html (${Math.round(page.length / 1024)} Kio).`);
	}
}
