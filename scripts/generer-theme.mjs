/**
 * Générateur de thème, version dépôt : sert la page du générateur en local et ajoute le thème
 * produit à l'extension (bouton « Ajouter au dépôt »).
 *
 * Usage : npm run generer  (ou node scripts/generer-theme.mjs [--port 5177] [--sans-navigateur])
 *
 * Ajout : themes/<Colorful|Black>/<fichier>, puis entrée dans package.json (contributes.themes)
 * après la dernière de la même famille. Refusé si le fichier ou le libellé existe déjà.
 */

import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { racine } from './contraste-lib.mjs';
import { construirePage } from './construire-generateur.mjs';

const args = process.argv.slice(2);
const port = Number(args[args.indexOf('--port') + 1]) || 5177;
const FICHIER_VALIDE = /^[a-z0-9][a-z0-9-]*-color-theme\.json$/;

/** Ajoute le thème au dépôt ; renvoie { ok, message }. */
function ajouter({ famille, fichier, label, contenu }) {
	if (!['Colorful', 'Black'].includes(famille)) return { ok: false, message: `Famille inconnue : ${famille}` };
	if (!FICHIER_VALIDE.test(fichier ?? '')) return { ok: false, message: `Nom de fichier refusé : ${fichier}` };
	if (typeof label !== 'string' || !label.trim() || typeof contenu !== 'string') return { ok: false, message: 'Demande incomplète.' };
	const chemin = join(racine, 'themes', famille, fichier);
	if (existsSync(chemin)) return { ok: false, message: `themes/${famille}/${fichier} existe déjà.` };

	const cheminPaquet = join(racine, 'package.json');
	const texte = readFileSync(cheminPaquet, 'utf8');
	const paquet = JSON.parse(texte);
	const themes = paquet.contributes.themes;
	if (themes.some(t => t.label.toLowerCase() === label.toLowerCase())) return { ok: false, message: `Le libellé « ${label} » existe déjà.` };

	const entree = { label, uiTheme: famille === 'Black' ? 'vs-dark' : 'vs', path: `./themes/${famille}/${fichier}` };
	let i = themes.map(t => t.path.startsWith(`./themes/${famille}/`)).lastIndexOf(true);
	if (i < 0) i = themes.length - 1;
	themes.splice(i + 1, 0, entree);

	// Fins de ligne des thèmes du dépôt (CRLF aujourd'hui), lues sur la base de la famille.
	const voisin = readFileSync(join(racine, 'themes', famille, famille === 'Black' ? 'black-color-theme.json' : 'red-color-theme.json'), 'utf8');
	writeFileSync(chemin, contenu.replace(/\r?\n/g, voisin.includes('\r\n') ? '\r\n' : '\n'));
	const fin = texte.includes('\r\n') ? '\r\n' : '\n';
	const indent = (texte.match(/^\{\r?\n([ \t]+)"/) ?? [])[1] ?? '\t';
	writeFileSync(cheminPaquet, JSON.stringify(paquet, null, indent).replace(/\n/g, fin) + (texte.endsWith('\n') ? fin : ''));
	console.log(`Ajouté : themes/${famille}/${fichier} (${label})`);
	return { ok: true, message: `Ajouté : themes/${famille}/${fichier} et son entrée dans package.json. Il partira avec la prochaine version.` };
}

const serveur = createServer((req, rep) => {
	if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/?'))) {
		try {
			rep.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
			rep.end(construirePage({ depot: true }));
		} catch (err) { rep.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); rep.end(String(err.stack ?? err)); }
		return;
	}
	if (req.method === 'POST' && req.url === '/api/ajouter') {
		let corps = '';
		req.on('data', d => { corps += d; });
		req.on('end', () => {
			let r;
			try { r = ajouter(JSON.parse(corps)); } catch (err) { r = { ok: false, message: `Erreur : ${err.message}` }; }
			rep.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
			rep.end(JSON.stringify(r));
		});
		return;
	}
	rep.writeHead(404); rep.end();
});

// Écoute sur la boucle locale seulement : l'ajout écrit dans le dépôt.
serveur.listen(port, '127.0.0.1', () => {
	const adresse = `http://127.0.0.1:${port}/`;
	console.log(`Générateur de thème : ${adresse}  (Ctrl+C pour arrêter)`);
	if (args.includes('--sans-navigateur')) return;
	const [cmd, ...params] = process.platform === 'win32' ? ['cmd', '/c', 'start', '', adresse] : [process.platform === 'darwin' ? 'open' : 'xdg-open', adresse];
	spawn(cmd, params, { stdio: 'ignore', detached: true }).unref();
});
