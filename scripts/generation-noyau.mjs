/**
 * Noyau du générateur de thème, sans accès disque : sert au navigateur (generateur-theme.html)
 * et à Node (generer-theme.mjs, test-generateur.mjs).
 *
 * Méthode :
 * 1. famille : fond des textes clair → Colorful, foncé → Black ;
 * 2. modèle : le thème Colorful dont la barre de titre est la plus proche de la couleur de départ
 *    (distance dans l'espace Lab). En famille Black, la base est le thème Black et le modèle Colorful
 *    le plus proche ne fournit que les couleurs des barres et des boutons ;
 * 3. transfert de teinte : toute couleur de la famille d'accent du modèle (même teinte à ±35°,
 *    saturée) est déplacée comme la barre de titre du modèle l'est vers la couleur de départ
 *    (teinte décalée, saturation et luminosité recalées par morceaux) ;
 * 4. fond : les gris du modèle suivent le nouveau fond (produit en clair, décalage en foncé) ;
 * 5. textes de l'éditeur : gardés tels quels, ou décalés en teinte et ramenés à 7:1 (4,5:1 pour
 *    les commentaires) sur le fond ;
 * 6. contrastes : avant-plans inversés quand le fond a changé de sens, puis correcteur commun
 *    (correction-noyau.mjs), couleur de départ et fond gelés.
 *
 * Contrainte d'assemblage : imports sur une seule ligne, exports en `export function|const|let`.
 */

import { lireHex, versHex, versHsl, depuisHsl, luminance, rapport, composer, evaluerTheme, creerResolveur } from './contraste-noyau.mjs';
import { corrigerTheme } from './correction-noyau.mjs';

// --- Couleurs : Lab, distance, transfert ----------------------------------------------------

function versLab({ r, g, b }) {
	const v = x => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
	const R = v(r), G = v(g), B = v(b);
	const f = t => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
	const X = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = f(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
	return { L: 116 * Y - 16, a: 500 * (X - Y), b: 200 * (Y - Z) };
}

/** Distance perceptive (ΔE 1976) entre deux couleurs opaques. */
export function distanceCouleurs(c1, c2) {
	const p = versLab(c1), q = versLab(c2);
	return Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b);
}

const ecartTeinte = (h1, h2) => { const d = Math.abs(h1 - h2) % 360; return d > 180 ? 360 - d : d; };
/** Recalage par morceaux : v0 → v1, 0 → 0, 1 → 1 (continu, croissant). */
const recaler = (v, v0, v1) => (v <= v0 ? (v0 > 0 ? v * v1 / v0 : v1) : (v0 < 1 ? v1 + (1 - v1) * (v - v0) / (1 - v0) : v1));
const borner = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Couleur d'accent : saturée, teinte proche de celle de l'accent du modèle. */
const SAT_ACCENT = 0.2, ECART_ACCENT = 35;
export function estAccent(c, accent) {
	const h = versHsl(c), a = versHsl(accent);
	return h.s >= SAT_ACCENT && h.l > 0.03 && h.l < 0.97 && ecartTeinte(h.h, a.h) <= ECART_ACCENT;
}

/**
 * Transfert de teinte : la couleur `depuis` va sur `vers`, les couleurs voisines suivent.
 * Les teintes pâles (luminosité ≥ TEINTE_PALE : fonds de barre latérale, surlignages) gardent
 * leur luminosité : un modèle pastel ne doit pas foncer ses grandes surfaces.
 */
const TEINTE_PALE = 0.8;
export function creerTransfert(depuis, vers) {
	const a = versHsl(depuis), b = versHsl(vers);
	return c => {
		const h = versHsl(c);
		const l = h.l >= TEINTE_PALE ? h.l : borner(recaler(h.l, a.l, b.l));
		const x = depuisHsl({ h: (h.h + b.h - a.h + 360) % 360, s: borner(recaler(h.s, a.s, b.s)), l, a: h.a });
		return { r: Math.round(x.r), g: Math.round(x.g), b: Math.round(x.b), a: c.a };
	};
}

/** Gris du modèle → mêmes gris sur le nouveau fond. */
function creerSuiviFond(fondModele, fond) {
	const clair = luminance(fond) >= 0.2;
	return c => {
		const r = {};
		for (const k of ['r', 'g', 'b']) r[k] = Math.round(borner(clair ? c[k] * fond[k] / Math.max(1, fondModele[k]) : c[k] + fond[k] - fondModele[k], 0, 255));
		r.a = c.a;
		return r;
	};
}

const estNeutre = c => versHsl(c).s < SAT_ACCENT || versHsl(c).l > 0.94 || versHsl(c).l < 0.06;

// --- Noms évocateurs ------------------------------------------------------------------------

/** Noms de couleur (anglais, comme les libellés existants) : [nom, hex]. */
export const NOMS_COULEURS = [
	['Cherry', '#9b111e'], ['Crimson', '#b0102c'], ['Carmine', '#960018'], ['Scarlet', '#e0301e'], ['Vermilion', '#d9381e'], ['Poppy', '#e35335'],
	['Coral', '#f47a60'], ['Salmon', '#f08c74'], ['Terracotta', '#c4623f'], ['Rust', '#a5401f'], ['Brick', '#8b3a2b'], ['Burgundy', '#6d1a2a'],
	['Wine', '#722f37'], ['Mahogany', '#6b2e1f'], ['Chestnut', '#7b3f2a'], ['Chocolate', '#5c3317'], ['Coffee', '#4b3021'], ['Caramel', '#b06a2c'],
	['Copper', '#b4622d'], ['Tangerine', '#f28500'], ['Pumpkin', '#ff7518'], ['Apricot', '#f5a35c'], ['Peach', '#ffb38a'], ['Saffron', '#f4b400'],
	['Mustard', '#d4a017'], ['Gold', '#d4af37'], ['Honey', '#e3a21a'], ['Lemon', '#f7e43a'], ['Canary', '#ffef5f'], ['Vanilla', '#f3e5ab'],
	['Sand', '#d8c38f'], ['Khaki', '#a89a62'], ['Olive', '#6b7a2a'], ['Moss', '#5a6b2f'], ['Pistachio', '#93c572'], ['Lime', '#8fcc2c'],
	['Chartreuse', '#7fbf1a'], ['Fern', '#4f7942'], ['Emerald', '#1d8a52'], ['Jade', '#00875f'], ['Forest', '#1f4d2b'], ['Pine', '#1e4637'],
	['Mint', '#6fcf97'], ['Sage', '#87a96b'], ['Seafoam', '#71d1b3'], ['Lagoon', '#00a19a'], ['Teal', '#00777a'], ['Turquoise', '#20b2aa'],
	['Aqua', '#2ec4d6'], ['Cyan', '#00acc1'], ['Arctic', '#a8e4ef'], ['Sky', '#5ab4e5'], ['Azure', '#1e88e5'], ['Cerulean', '#1b6ca8'],
	['Cobalt', '#0047ab'], ['Sapphire', '#0f52ba'], ['Denim', '#3b5f8a'], ['Steel', '#4a6a8a'], ['Navy', '#1b2a5e'], ['Midnight', '#191970'],
	['Indigo', '#3f2a8c'], ['Ultramarine', '#2b3ab0'], ['Periwinkle', '#8c9ee8'], ['Lavender', '#a78bd4'], ['Lilac', '#c3a6e0'], ['Violet', '#7a3fbf'],
	['Grape', '#5e2a84'], ['Plum', '#7d3c6e'], ['Orchid', '#b75fbf'], ['Magenta', '#c0007a'], ['Raspberry', '#c21e56'], ['Rose', '#e0577a'],
	['Blush', '#f2a2b8'], ['Flamingo', '#f37aa0'], ['Bubblegum', '#ff8cc6'], ['Mauve', '#a7849b'], ['Taupe', '#7f6f63'], ['Slate', '#5d6d7e'],
	['Graphite', '#3c3f44'], ['Charcoal', '#2b2b2e'], ['Silver', '#a8acb0'], ['Pearl', '#e5e1d8'], ['Ivory', '#f4efd9'], ['Ebony', '#1c1a17'],
];

const enFichier = nom => nom.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Nom évocateur de la couleur, libre parmi `pris` (libellés et fichiers existants, en minuscules).
 * Préfixe « Deep » / « Light » quand la couleur est nettement plus foncée / claire que le nom.
 */
export function nomEvocateur(couleur, pris = []) {
	const deja = new Set(pris.map(p => enFichier(p)));
	const lab = versLab(couleur);
	const tries = NOMS_COULEURS.map(([nom, hex]) => ({ nom, hex, d: distanceCouleurs(couleur, lireHex(hex)), L: versLab(lireHex(hex)).L })).sort((a, b) => a.d - b.d);
	for (const t of tries) {
		const prefixe = lab.L < t.L - 18 ? 'Deep ' : lab.L > t.L + 18 ? 'Light ' : '';
		for (const nom of [prefixe + t.nom, t.nom]) if (!deja.has(enFichier(nom))) return nom;
	}
	let i = 2;
	while (deja.has(enFichier(`${tries[0].nom} ${i}`))) i++;
	return `${tries[0].nom} ${i}`;
}

/** Libellé, nom interne et fichier d'un thème généré à partir de son nom évocateur. */
export function identite(nom) {
	const base = enFichier(nom);
	return { nom, label: `Colored Theme (${nom})`, name: `${base}-color-theme`, fichier: `${base}-color-theme.json` };
}

// --- Modèles --------------------------------------------------------------------------------

/**
 * `modeles` : [{ fichier: 'Colorful/china-blue-color-theme.json', famille, label, json }].
 * Couleur de référence d'un modèle : sa barre de titre.
 */
const barre = m => lireHex(m.json.colors?.['titleBar.activeBackground'] ?? '') ?? { r: 128, g: 128, b: 128, a: 1 };

/** Modèle Colorful le plus proche de la couleur de départ. */
export function modeleLePlusProche(modeles, couleur) {
	return modeles.filter(m => m.famille === 'Colorful').map(m => ({ m, d: distanceCouleurs(barre(m), couleur) })).sort((a, b) => a.d - b.d)[0].m;
}

export const familleDuFond = fond => (luminance(fond) >= 0.2 ? 'Colorful' : 'Black');

// Interface en famille Black : seules ces zones reprennent l'accent du modèle Colorful.
const ZONES_ACCENT_SOMBRE = /^(titleBar\.(activeBackground|border)|activityBar\.(activeBackground|activeBorder|border)|activityBarBadge\.background|modernUI\.shellBackground|modernActivityBar(Item)?\.(background|activeBackground|border)|button\.(background|hoverBackground)|extensionButton\.prominent(Hover)?Background|badge\.background|progressBar\.background|focusBorder|commandCenter\.(border|activeBorder)|statusBarItem\.prominent(Hover)?Background|panelTitle\.activeBorder|tab\.activeBorderTop|welcomePage\.progress\.foreground)$/;

const copie = o => JSON.parse(JSON.stringify(o));

// --- Couleurs des textes (tokenColors, semanticTokenColors) ----------------------------------

/** Applique `f(hex, scopeTexte)` à chaque couleur des textes ; renvoie des copies. */
function transformerTextes(json, f) {
	const tokens = (json.tokenColors ?? []).map(t => {
		const s = copie(t);
		const scope = Array.isArray(s.scope) ? s.scope.join(' ') : s.scope ?? '';
		if (s.settings?.foreground) s.settings.foreground = f(s.settings.foreground, scope);
		return s;
	});
	const sem = {};
	for (const [k, v] of Object.entries(json.semanticTokenColors ?? {})) {
		if (typeof v === 'string') sem[k] = f(v, k);
		else { sem[k] = { ...v }; if (v.foreground) sem[k].foreground = f(v.foreground, k); }
	}
	return { tokens, sem };
}

/** Luminosité HSL la plus proche donnant au moins `min` sur `fond` (teinte et saturation gardées). */
export function ajusterContraste(c, fond, min) {
	const devant = x => composer(x, fond);
	if (rapport(devant(c), fond) >= min) return c;
	const h = versHsl(c), sens = luminance(fond) >= 0.2 ? -1 : 1;
	for (let i = 1; i <= 100; i++) {
		const l = borner(h.l + sens * i / 100);
		const x = depuisHsl({ ...h, l });
		const y = { r: Math.round(x.r), g: Math.round(x.g), b: Math.round(x.b), a: c.a };
		if (rapport(devant(y), fond) >= min) return y;
		if (l === 0 || l === 1) break;
	}
	return sens < 0 ? { r: 0, g: 0, b: 0, a: c.a } : { r: 255, g: 255, b: 255, a: c.a };
}

const minTexte = scope => (/comment/.test(scope) ? 4.5 : 7);

/**
 * Couleur de départ utilisable comme fond de barre : un texte blanc ou noir doit y atteindre 7:1
 * (avec une marge). Sinon, luminosité HSL déplacée au plus près (teinte et saturation gardées).
 */
const MIN_BARRE = 7.3;
export function ajusterBarre(c) {
	const blanc = { r: 255, g: 255, b: 255, a: 1 }, noir = { r: 0, g: 0, b: 0, a: 1 };
	const ok = x => Math.max(rapport(x, blanc), rapport(x, noir)) >= MIN_BARRE;
	if (ok(c)) return c;
	const h = versHsl(c);
	for (let i = 1; i <= 1000; i++) {
		for (const s of [-1, 1]) {
			const l = h.l + s * i / 1000;
			if (l < 0 || l > 1) continue;
			const x = depuisHsl({ ...h, l });
			const y = { r: Math.round(x.r), g: Math.round(x.g), b: Math.round(x.b), a: 1 };
			if (ok(y)) return y;
		}
	}
	return c;
}

// --- Génération -----------------------------------------------------------------------------

/**
 * Génère un thème.
 * options : { couleur, fond, garderTextes = true, modele (fichier), pris = [] } — couleurs en hex.
 * Renvoie { json, famille, identite, modele, base, journal, gelees }.
 */
export function genererTheme(options, modeles) {
	const demandee = lireHex(options.couleur), fond = lireHex(options.fond ?? '#ffffff');
	if (!demandee || !fond) throw new Error('Couleur invalide');
	demandee.a = 1; fond.a = 1;
	const couleur = ajusterBarre(demandee);
	const ajustee = versHex(couleur) !== versHex(demandee) ? versHex(couleur) : null;
	const famille = familleDuFond(fond);
	const source = options.modele ? modeles.find(m => m.fichier === options.modele) ?? modeleLePlusProche(modeles, couleur) : modeleLePlusProche(modeles, couleur);
	const base = famille === 'Colorful' ? source : modeles.find(m => /black-color-theme\.json$/.test(m.fichier)) ?? modeles.find(m => m.famille === 'Black');
	const json = copie(base.json);
	const accent = barre(source);
	const transfert = creerTransfert(accent, couleur);
	const fondModele = lireHex(base.json.colors?.['editor.background'] ?? '') ?? (famille === 'Black' ? { r: 30, g: 30, b: 30, a: 1 } : { r: 255, g: 255, b: 255, a: 1 });
	const suivi = creerSuiviFond(fondModele, fond);
	const journal = [`modèle : ${source.fichier}${base !== source ? `, base ${base.fichier}` : ''}`];
	if (ajustee) journal.push(`couleur de départ ${versHex(demandee)} → ${ajustee} (aucun texte ne pouvait y atteindre 7:1)`);

	// Couleurs de l'interface.
	const colors = {};
	for (const [cle, v] of Object.entries(json.colors ?? {})) {
		const c = lireHex(v);
		if (!c) { colors[cle] = v; continue; }
		let n = c;
		if (famille === 'Colorful' && estAccent(c, accent)) n = transfert(c);
		else if (estNeutre(c) && c.a === 1) n = suivi(c);
		colors[cle] = versHex(n);
	}
	if (famille === 'Black') {
		for (const [cle, v] of Object.entries(source.json.colors ?? {})) {
			const c = lireHex(v);
			// Teintes pâles d'un modèle pastel exclues : elles éclaireraient une interface sombre.
			if (c && ZONES_ACCENT_SOMBRE.test(cle) && estAccent(c, accent) && versHsl(c).l < TEINTE_PALE) colors[cle] = versHex(transfert(c));
		}
	}
	colors['titleBar.activeBackground'] = versHex(couleur);
	colors['editor.background'] = versHex(fond);
	json.colors = colors;

	// Couleurs des textes.
	if (!options.garderTextes) {
		const t = creerTransfert(accent, couleur);
		const decalage = versHsl(couleur).h - versHsl(accent).h;
		const { tokens, sem } = transformerTextes(json, (hex, scope) => {
			const c = lireHex(hex); if (!c) return hex;
			const h = versHsl(c);
			let n = estAccent(c, accent) ? t(c) : h.s >= SAT_ACCENT ? (x => ({ r: Math.round(x.r), g: Math.round(x.g), b: Math.round(x.b), a: c.a }))(depuisHsl({ ...h, h: (h.h + decalage + 360) % 360 })) : suivi(c);
			n = ajusterContraste(n, fond, minTexte(scope));
			return versHex(n);
		});
		json.tokenColors = tokens; json.semanticTokenColors = sem;
		journal.push('textes : teinte décalée, contraste ramené à 7:1 (commentaires 4,5:1)');
	}

	const gelees = new Set(['titleBar.activeBackground', 'editor.background', ...(options.gelees ?? [])]);
	const id = identite(options.nom ?? nomEvocateur(couleur, options.pris ?? []));
	json.name = id.name;
	json.type = famille === 'Black' ? 'dark' : 'light';
	journal.push(...corrigerContrastes(json, gelees));
	return { json, famille, identite: id, modele: source.fichier, base: base.fichier, journal, gelees: [...gelees], ajustee };
}

/**
 * Contrastes d'un thème (modifié sur place) : avant-plans inversés quand leur fond a changé de
 * sens, puis correcteur commun. Les clés `gelees` ne bougent pas. Renvoie le journal.
 */
export function corrigerContrastes(json, gelees = new Set()) {
	const theme = () => ({ type: json.type === 'dark' ? 'dark' : 'light', colors: json.colors });
	const journal = [];
	const echecs = () => evaluerTheme(theme()).filter(x => !x.ok).length;
	// Plusieurs passages : chacun recentre les bornes du correcteur sur les valeurs atteintes.
	for (let passage = 0; passage < 4; passage++) {
		// Inversion : un texte clair sur un fond devenu clair (ou l'inverse) passe de l'autre côté.
		for (const x of evaluerTheme(theme())) {
			if (x.ok) continue;
			const cle = x.paire.fg.split('|')[0];
			if (gelees.has(cle) || json.colors[cle] === undefined) continue;
			const c = lireHex(json.colors[cle]); if (!c) continue;
			const h = versHsl(c);
			const inv = depuisHsl({ ...h, l: 1 - h.l });
			const y = { r: Math.round(inv.r), g: Math.round(inv.g), b: Math.round(inv.b), a: c.a };
			const r2 = rapport(composer(y, x.fondFinal), x.fondFinal);
			if (r2 > x.r * 1.5) { json.colors[cle] = versHex(y); journal.push(`${cle} ${versHex(c)} → ${versHex(y)} (inversé)`); }
		}
		const { surch, journal: j } = corrigerTheme(theme(), gelees);
		for (const [k, c] of Object.entries(surch)) json.colors[k] = versHex(c);
		journal.push(...j);
		if (!echecs() || !Object.keys(surch).length) break;
	}
	return journal;
}

/** Bilan des contrastes d'un thème : { paires, echecs, forts, resultats }. */
export function bilanContrastes(json) {
	const res = evaluerTheme({ type: json.type === 'dark' ? 'dark' : 'light', colors: json.colors ?? {} });
	return { paires: res.length, echecs: res.filter(x => !x.ok).length, forts: res.filter(x => x.ok && x.tropFort).length, resultats: res };
}

/** Couleur effective d'une clé (valeur du thème, sinon défaut de VS Code), en hex. */
export function couleurEffective(json, cle) {
	const c = creerResolveur({ type: json.type === 'dark' ? 'dark' : 'light', colors: json.colors ?? {} }).obtenir(cle);
	return c ? versHex(c) : null;
}

/** Texte JSONC du thème, indenté de 4 espaces comme les thèmes du dépôt, avec un en-tête. */
export function serialiserTheme(json, entete = '') {
	const ordre = ['name', 'type', 'colors', 'tokenColors', 'semanticHighlighting', 'semanticTokenColors'];
	const o = {};
	for (const k of ordre) if (json[k] !== undefined) o[k] = json[k];
	for (const k of Object.keys(json)) if (!(k in o)) o[k] = json[k];
	return (entete ? `// ${entete}\n` : '') + JSON.stringify(o, null, 4) + '\n';
}
