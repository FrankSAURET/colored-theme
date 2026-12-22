/*
 * Interface du générateur de thème. Moteur : __m (noyaux recopiés), données : DONNEES
 * (version, depot, defauts, modeles). Génération dans un fil d'exécution séparé (Worker)
 * quand le navigateur l'accepte, sinon directement.
 */
(function () {
	'use strict';
	const N = __m['contraste-noyau.mjs'], G = __m['generation-noyau.mjs'];
	N.definirDefauts(DONNEES.defauts);
	const $ = id => document.getElementById(id);
	const HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
	const echapper = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

	// Noms déjà pris : libellés et fichiers des thèmes du dépôt.
	const PRIS = DONNEES.modeles.flatMap(m => [m.label.replace(/^Colored Theme \((.*)\)$/, '$1'), m.fichier.split('/')[1].replace(/-color-theme\.json$/, '')]);
	const FICHIERS_PRIS = new Set(DONNEES.modeles.map(m => m.fichier.split('/')[1].toLowerCase()));
	const LABELS_PRIS = new Set(DONNEES.modeles.map(m => m.label.toLowerCase()));

	const etat = { g: null, json: null, modifiees: new Set(), onglet: 'interface', repere: [] };

	// --- Moteur dans un Worker ---------------------------------------------------------------

	let worker = null, compteur = 0;
	const attentes = new Map();
	try {
		const code = $('moteur').textContent + `
self.onmessage = e => {
	const d = e.data;
	if (d.init) { __m['contraste-noyau.mjs'].definirDefauts(d.defauts); self.modeles = d.modeles; return; }
	try {
		const G = __m['generation-noyau.mjs'];
		let r;
		if (d.op === 'generer') r = G.genererTheme(d.options, self.modeles);
		else { const journal = G.corrigerContrastes(d.json, new Set(d.gelees)); r = { json: d.json, journal }; }
		postMessage({ id: d.id, ok: true, r });
	} catch (err) { postMessage({ id: d.id, ok: false, erreur: String(err && err.message || err) }); }
};`;
		worker = new Worker(URL.createObjectURL(new Blob([code], { type: 'text/javascript' })));
		worker.onmessage = e => { const a = attentes.get(e.data.id); attentes.delete(e.data.id); e.data.ok ? a.ok(e.data.r) : a.ko(new Error(e.data.erreur)); };
		worker.onerror = () => { worker = null; for (const a of attentes.values()) a.ko(new Error('fil d\'exécution indisponible')); attentes.clear(); };
		worker.postMessage({ init: true, defauts: DONNEES.defauts, modeles: DONNEES.modeles });
	} catch (e) { worker = null; }

	function direct(msg) {
		return new Promise((ok, ko) => setTimeout(() => {
			try {
				if (msg.op === 'generer') ok(G.genererTheme(msg.options, DONNEES.modeles));
				else { const journal = G.corrigerContrastes(msg.json, new Set(msg.gelees)); ok({ json: msg.json, journal }); }
			} catch (err) { ko(err); }
		}, 30));
	}
	function moteur(msg) {
		if (!worker) return direct(msg);
		const id = ++compteur;
		return new Promise((ok, ko) => { attentes.set(id, { ok, ko }); worker.postMessage({ ...msg, id }); })
			.catch(err => (worker ? Promise.reject(err) : direct(msg)));
	}

	// --- Réglages de départ --------------------------------------------------------------------

	function lierCouleur(idCouleur, idHex) {
		const c = $(idCouleur), h = $(idHex);
		c.addEventListener('input', () => { h.value = c.value; h.classList.remove('invalide'); });
		h.addEventListener('input', () => {
			const v = h.value.trim();
			if (/^#[0-9a-f]{6}$/i.test(v)) c.value = v.toLowerCase();
			h.style.borderColor = /^#[0-9a-f]{6}$/i.test(v) ? '' : '#b3261e';
		});
	}
	lierCouleur('couleur', 'couleurHex');
	lierCouleur('fond', 'fondHex');
	for (const m of DONNEES.modeles.filter(m => m.famille === 'Colorful')) {
		const o = document.createElement('option');
		o.value = m.fichier; o.textContent = m.label.replace(/^Colored Theme \((.*)\)$/, '$1');
		$('modele').append(o);
	}

	$('generer').addEventListener('click', async () => {
		const couleur = $('couleurHex').value.trim(), fond = $('fondHex').value.trim();
		if (!/^#[0-9a-f]{6}$/i.test(couleur) || !/^#[0-9a-f]{6}$/i.test(fond)) { $('etatGen').textContent = 'Couleurs attendues au format #rrggbb.'; return; }
		occupe(true, 'Génération en cours…');
		try {
			const g = await moteur({ op: 'generer', options: { couleur, fond, garderTextes: $('garder').checked, modele: $('modele').value || undefined, pris: PRIS } });
			etat.g = g; etat.json = g.json; etat.modifiees = new Set(); etat.ajoute = null;
			$('nom').value = g.identite.nom;
			$('famille').value = g.famille;
			$('journal').textContent = g.journal.join('\n');
			const modele = DONNEES.modeles.find(m => m.fichier === g.modele);
			$('etatGen').innerHTML = `Modèle : <b>${echapper(modele ? modele.label : g.modele)}</b>${g.base !== g.modele ? ` (base ${echapper(g.base)})` : ''}`
				+ (g.ajustee ? `<br>Couleur de départ ajustée en <b>${g.ajustee}</b> : aucun texte ne pouvait y atteindre 7:1.` : '');
			$('resultat').hidden = false; $('edition').hidden = false;
			majIdentite(); toutRafraichir();
		} catch (err) { $('etatGen').textContent = 'Échec : ' + err.message; }
		occupe(false);
	});

	function occupe(oui, texte) {
		for (const id of ['generer', 'corriger', 'depot']) $(id).disabled = oui;
		$('etatGen').classList.toggle('attente', oui);
		if (oui) $('etatGen').textContent = texte;
		else if (etat.json) majIdentite();	// bouton du dépôt : suit la collision de nom
	}

	// --- Identité, famille --------------------------------------------------------------------

	function identiteCourante() { return G.identite($('nom').value.trim() || 'Sans nom'); }
	function majIdentite() {
		const id = identiteCourante(), fam = $('famille').value;
		etat.json.name = id.name;
		const collision = FICHIERS_PRIS.has(id.fichier.toLowerCase()) || LABELS_PRIS.has(id.label.toLowerCase());
		// Thème que cette page vient d'ajouter : pas une collision, un succès.
		const ajoute = collision && etat.ajoute === `${fam}/${id.fichier}`;
		$('identite').innerHTML = `Libellé : <b>${echapper(id.label)}</b><br>Fichier : themes/${fam}/${echapper(id.fichier)}`
			+ (ajoute ? '<br><span style="color:#12703d">Ajouté au dépôt.</span>'
				: collision ? '<br><span style="color:#b3261e">Ce nom existe déjà dans l\'extension : en choisir un autre.</span>' : '');
		$('depot').disabled = collision;
	}
	$('nom').addEventListener('input', majIdentite);
	$('famille').addEventListener('change', () => {
		etat.json.type = $('famille').value === 'Black' ? 'dark' : 'light';
		majIdentite(); toutRafraichir();
	});

	// --- Bilan et correction ------------------------------------------------------------------

	function bilan() { return G.bilanContrastes(etat.json); }
	function majBilan(b) {
		const el = $('bilan');
		el.className = 'bilan ' + (b.echecs ? 'ko' : 'ok');
		el.innerHTML = `${b.paires} paires contrôlées : ${b.echecs ? `<b>${b.echecs} sous le minimum</b>` : 'toutes au minimum'}`
			+ (b.forts ? ` · ${b.forts} texte${b.forts > 1 ? 's' : ''} principa${b.forts > 1 ? 'ux' : 'l'} au-delà de 12:1` : '');
	}
	$('corriger').addEventListener('click', async () => {
		occupe(true, 'Correction des contrastes…');
		try {
			const gelees = [...etat.g.gelees, ...etat.modifiees];
			const r = await moteur({ op: 'corriger', json: etat.json, gelees });
			etat.json = r.json;
			$('journal').textContent += '\n— correction —\n' + (r.journal.join('\n') || 'rien à corriger');
			toutRafraichir();
			$('etatGen').textContent = r.journal.length ? `${r.journal.length} retouche${r.journal.length > 1 ? 's' : ''}.` : 'Rien à corriger.';
		} catch (err) { $('etatGen').textContent = 'Échec : ' + err.message; }
		occupe(false);
	});

	// --- Enregistrement -----------------------------------------------------------------------

	function texteTheme() {
		const id = identiteCourante();
		return G.serialiserTheme(etat.json, `${id.label} — généré par le générateur Colored Theme ${DONNEES.version} (départ ${$('couleurHex').value}, fond ${$('fondHex').value})`);
	}
	$('telecharger').addEventListener('click', () => {
		const a = document.createElement('a');
		a.href = URL.createObjectURL(new Blob([texteTheme()], { type: 'application/json' }));
		a.download = identiteCourante().fichier;
		a.click();
		setTimeout(() => URL.revokeObjectURL(a.href), 2000);
	});
	$('settings').addEventListener('click', async () => {
		const j = etat.json, o = {
			'workbench.colorCustomizations': j.colors,
			'editor.tokenColorCustomizations': { textMateRules: j.tokenColors ?? [] },
		};
		if (j.semanticTokenColors) o['editor.semanticTokenColorCustomizations'] = { enabled: true, rules: j.semanticTokenColors };
		const texte = JSON.stringify(o, null, '\t').replace(/^\{\n|\n\}$/g, '') + ',';
		let ok = false;
		try { await navigator.clipboard.writeText(texte); ok = true; } catch (e) {
			const t = document.createElement('textarea'); t.value = texte; document.body.append(t); t.select();
			try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
			t.remove();
		}
		$('etatEnr').textContent = ok ? 'Copié : coller ces lignes dans settings.json (elles s\'appliquent au thème actif).' : 'Copie refusée par le navigateur.';
	});
	if (DONNEES.depot) {
		$('depot').hidden = false;
		$('depot').addEventListener('click', async () => {
			const id = identiteCourante();
			try {
				const rep = await fetch('/api/ajouter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ famille: $('famille').value, fichier: id.fichier, label: id.label, contenu: texteTheme() }) });
				const r = await rep.json();
				$('etatEnr').textContent = r.message;
				if (r.ok) { etat.ajoute = `${$('famille').value}/${id.fichier}`; PRIS.push(id.nom, id.fichier.replace(/-color-theme\.json$/, '')); FICHIERS_PRIS.add(id.fichier.toLowerCase()); LABELS_PRIS.add(id.label.toLowerCase()); majIdentite(); }
			} catch (err) { $('etatEnr').textContent = 'Échec : ' + err.message; }
		});
	}

	// --- Aperçu -------------------------------------------------------------------------------

	// Code d'exemple : [texte, portées TextMate, type sémantique].
	const C = 'source.cpp';
	const CODE = [
		[['// Clignotement de la DEL intégrée', 'comment.line.double-slash.cpp']],
		[['#include', 'keyword.control.directive.include.cpp'], [' '], ['<Arduino.h>', 'string.quoted.other.lt-gt.include.cpp']],
		[['const', 'storage.modifier.specifier.const.cpp'], [' '], ['int', 'storage.type.primitive.cpp'], [' '], ['BROCHE_DEL', 'variable.other.constant.cpp', 'variable'], [' '], ['=', 'keyword.operator.assignment.cpp'], [' '], ['13', 'constant.numeric.decimal.cpp'], [';', 'punctuation.terminator.statement.cpp']],
		[['unsigned long', 'storage.type.primitive.cpp'], [' '], ['dernier', 'variable.other.cpp', 'variable'], [' = '], ['0', 'constant.numeric.decimal.cpp'], [';']],
		[],
		[['void', 'storage.type.primitive.cpp'], [' '], ['setup', 'entity.name.function.definition.cpp', 'function'], ['() {']],
		[['  '], ['pinMode', 'entity.name.function.call.cpp support.function.arduino', 'function'], ['('], ['BROCHE_DEL', 'variable.other.constant.cpp', 'variable'], [', '], ['OUTPUT', 'support.constant.arduino variable.other.constant', 'macro'], [');']],
		[['  '], ['Serial', 'entity.name.type.class.cpp support.class.arduino', 'class'], ['.'], ['begin', 'entity.name.function.member.cpp', 'method'], ['('], ['9600', 'constant.numeric.decimal.cpp'], [');']],
		[['}']],
		[],
		[['void', 'storage.type.primitive.cpp'], [' '], ['loop', 'entity.name.function.definition.cpp', 'function'], ['() {']],
		[['  '], ['if', 'keyword.control.if.cpp'], [' ('], ['millis', 'entity.name.function.call.cpp support.function.arduino', 'function'], ['() '], ['-', 'keyword.operator.arithmetic.cpp'], [' '], ['dernier', 'variable.other.cpp', 'variable'], [' '], ['>=', 'keyword.operator.comparison.cpp'], [' '], ['500', 'constant.numeric.decimal.cpp'], [') {']],
		[['    '], ['digitalWrite', 'entity.name.function.call.cpp support.function.arduino', 'function'], ['('], ['BROCHE_DEL', 'variable.other.constant.cpp', 'variable'], [', '], ['!', 'keyword.operator.logical.cpp'], ['digitalRead', 'entity.name.function.call.cpp support.function.arduino', 'function'], ['('], ['BROCHE_DEL', 'variable.other.constant.cpp', 'variable'], ['));']],
		[['    '], ['Serial', 'entity.name.type.class.cpp support.class.arduino', 'class'], ['.'], ['println', 'entity.name.function.member.cpp', 'method'], ['('], ['"bascule"', 'string.quoted.double.cpp'], [');'], ['  '], ['/* TODO : délai réglable */', 'comment.block.cpp']],
		[['    '], ['dernier', 'variable.other.cpp', 'variable'], [' = '], ['millis', 'entity.name.function.call.cpp support.function.arduino', 'function'], ['();']],
		[['  }']],
		[['}']],
	];

	/** Règle TextMate la plus spécifique pour des portées ; premier plan et style séparément. */
	function styleToken(portees) {
		const res = { foreground: null, fontStyle: null }, score = { foreground: -1, fontStyle: -1 };
		const liste = portees ? portees.split(' ') : [];
		for (const r of etat.json.tokenColors ?? []) {
			if (!r.settings) continue;
			const sels = r.scope === undefined ? [''] : (Array.isArray(r.scope) ? r.scope : String(r.scope).split(',')).map(s => s.trim());
			for (const s of sels) {
				const dernier = s.split(/\s+/).pop();
				const vaut = dernier === '' ? 0 : liste.some(p => p === dernier || p.startsWith(dernier + '.')) ? dernier.split('.').length : -1;
				if (vaut < 0) continue;
				for (const k of ['foreground', 'fontStyle']) if (r.settings[k] !== undefined && vaut >= score[k]) { score[k] = vaut; res[k] = r.settings[k]; }
			}
		}
		return res;
	}
	function styleSemantique(type) {
		if (!type || !etat.json.semanticHighlighting) return null;
		const v = (etat.json.semanticTokenColors ?? {})[type];
		if (!v) return null;
		return typeof v === 'string' ? { foreground: v } : { foreground: v.foreground, fontStyle: [v.bold && 'bold', v.italic && 'italic', v.underline && 'underline'].filter(Boolean).join(' ') || v.fontStyle };
	}

	function majApercu() {
		const theme = { type: etat.json.type === 'dark' ? 'dark' : 'light', colors: etat.json.colors };
		const res = N.creerResolveur(theme);
		const css = ch => { const x = res.chaine(ch); return x ? N.versHex(x.c) : ''; };
		for (const el of $('vsc').querySelectorAll('[data-bg],[data-fg],[data-bd]')) {
			if (el.dataset.bg) el.style.background = css(el.dataset.bg) || 'transparent';
			if (el.dataset.fg) el.style.color = css(el.dataset.fg);
			if (el.dataset.bd) el.style.borderColor = css(el.dataset.bd) || 'transparent';
		}
		const avant = css('editorLineNumber.foreground'), actif = css('editorLineNumber.activeForeground');
		const ligneActive = css('editor.lineHighlightBackground');
		$('vCode').innerHTML = CODE.map((ligne, i) => {
			const spans = ligne.map(([t, p, sem]) => {
				if (!p) return echapper(t);
				const s = styleSemantique(sem) || styleToken(C + ' ' + p);
				const st = (s.foreground ? `color:${s.foreground};` : '') + (s.fontStyle && /italic/.test(s.fontStyle) ? 'font-style:italic;' : '') + (s.fontStyle && /bold/.test(s.fontStyle) ? 'font-weight:bold;' : '') + (s.fontStyle && /underline/.test(s.fontStyle) ? 'text-decoration:underline;' : '');
				return `<span style="${st}" title="${echapper(sem ? `${p} · ${sem}` : p)}">${echapper(t)}</span>`;
			}).join('');
			const courante = i === 12;
			return `<div class="lg"${courante && ligneActive ? ` style="background:${ligneActive}"` : ''}><span class="num" style="color:${courante ? actif || avant : avant}">${i + 1}</span><span>${spans || ' '}</span></div>`;
		}).join('');
	}

	// Clic sur une zone de l'aperçu : ses clés dans le tableau.
	$('vsc').addEventListener('click', e => {
		const el = e.target.closest('[data-bg],[data-fg],[data-bd]');
		if (!el || !etat.json) return;
		if (e.target.closest('#vCode') && e.target.title) {
			ouvrirOnglet('textes');
			$('filtre').value = e.target.title.split(' · ')[0].split(' ').pop().split('.').slice(0, 2).join('.');
			rendrePanneau(); return;
		}
		const cles = ['bg', 'fg', 'bd'].map(k => el.dataset[k]).filter(Boolean).map(ch => {
			const x = N.creerResolveur({ type: etat.json.type, colors: etat.json.colors }).chaine(ch);
			return x ? x.cle : ch.split('|')[0];
		});
		etat.repere = cles;
		ouvrirOnglet('interface');
		$('tout').checked = $('tout').checked || cles.some(c => etat.json.colors[c] === undefined);
		$('filtre').value = cles.join(' ');
		rendrePanneau();
		$('edition').scrollIntoView({ behavior: 'smooth', block: 'start' });
	});

	// --- Tableaux d'édition -------------------------------------------------------------------

	function ouvrirOnglet(nom) {
		etat.onglet = nom;
		for (const b of document.querySelectorAll('.onglets-ed button')) b.classList.toggle('actif', b.dataset.onglet === nom);
		$('caseTout').hidden = nom !== 'interface';
		$('ajouterRegle').hidden = nom !== 'textes' && nom !== 'semantique';
	}
	for (const b of document.querySelectorAll('.onglets-ed button')) b.addEventListener('click', () => { ouvrirOnglet(b.dataset.onglet); etat.repere = []; $('filtre').value = ''; rendrePanneau(); });
	let minuteur = 0;
	$('filtre').addEventListener('input', () => { clearTimeout(minuteur); minuteur = setTimeout(rendrePanneau, 150); });
	$('tout').addEventListener('change', rendrePanneau);
	$('ajouterRegle').addEventListener('click', () => {
		if (etat.onglet === 'textes') { (etat.json.tokenColors = etat.json.tokenColors ?? []).push({ name: 'Nouvelle règle', scope: '', settings: { foreground: etat.json.colors['editor.foreground'] ?? '#000000' } }); }
		else {
			const cle = prompt('Type sémantique (ex. variable.readonly, function, *.declaration) :');
			if (!cle) return;
			(etat.json.semanticTokenColors = etat.json.semanticTokenColors ?? {})[cle] = etat.json.colors['editor.foreground'] ?? '#000000';
		}
		$('filtre').value = ''; rendrePanneau(); rafraichirLeger();
	});

	const correspond = (texte) => {
		const termes = $('filtre').value.toLowerCase().split(/\s+/).filter(Boolean);
		return !termes.length || termes.some(t => texte.toLowerCase().includes(t));
	};
	const classeRatio = (r, min, max = Infinity) => (r < min - 1e-9 ? 'ko' : r > max + 1e-9 ? 'fort' : 'ok');
	const formatRatio = r => r.toFixed(2).replace('.', ',') + ':1';

	/** Pire paire (rapport au minimum le plus faible) par clé de l'interface. */
	function piresParCle(b) {
		const pires = new Map();
		for (const x of b.resultats) for (const cle of [x.fg.cle, x.bg.cle]) {
			const p = pires.get(cle);
			if (!p || x.r / x.min < p.r / p.min) pires.set(cle, x);
		}
		return pires;
	}

	/** Cellule couleur : sélecteur + hex (l'alpha éventuel est gardé). */
	function celluleCouleur(valeur, changer) {
		const td = document.createElement('td');
		const c = document.createElement('input'); c.type = 'color';
		const h = document.createElement('input'); h.className = 'hex'; h.spellcheck = false;
		const poser = v => { h.value = v ?? ''; const x = v && N.lireHex(v); c.value = x ? N.versHex({ ...x, a: 1 }).slice(0, 7) : '#000000'; };
		poser(valeur);
		c.addEventListener('input', () => {
			// Le sélecteur ignore l'alpha : on garde celui de la valeur en cours.
			const v = h.value.trim();
			h.value = c.value + (HEX.test(v) && v.length === 9 ? v.slice(7) : ''); h.classList.remove('invalide'); changer(h.value);
		});
		h.addEventListener('input', () => {
			const v = h.value.trim(), ok = HEX.test(v);
			h.classList.toggle('invalide', !ok);
			if (ok) { const x = N.lireHex(v); c.value = N.versHex({ ...x, a: 1 }).slice(0, 7); changer(N.versHex(x)); }
		});
		td.append(c, ' ', h);
		return td;
	}

	function rendrePanneau() {
		if (!etat.json) return;
		const p = $('panneau');
		p.innerHTML = '';
		const table = document.createElement('table');
		p.append(table);
		({ interface: rendreInterface, textes: rendreTextes, semantique: rendreSemantique, contrastes: rendreContrastes })[etat.onglet](table);
	}

	function rendreInterface(table) {
		const pires = piresParCle(bilan());
		const cles = new Set(Object.keys(etat.json.colors));
		if ($('tout').checked) for (const k of Object.keys(DONNEES.defauts)) cles.add(k);
		const liste = [...cles].filter(correspond).sort((a, b) => a.localeCompare(b));
		table.innerHTML = '<thead><tr><th>Clé</th><th>Couleur</th><th>Pire contraste</th><th></th></tr></thead>';
		const corps = document.createElement('tbody');
		for (const cle of liste.slice(0, 1500)) {
			const defini = etat.json.colors[cle] !== undefined;
			const tr = document.createElement('tr');
			tr.className = (defini ? '' : 'defaut') + (etat.modifiees.has(cle) ? ' modifiee' : '') + (etat.repere.includes(cle) ? ' repere' : '');
			tr.innerHTML = `<td class="cle" title="${defini ? 'valeur du thème' : 'défaut de VS Code'}">${echapper(cle)}</td>`;
			tr.append(celluleCouleur(defini ? etat.json.colors[cle] : G.couleurEffective(etat.json, cle), v => {
				etat.json.colors[cle] = v; etat.modifiees.add(cle); tr.className = 'modifiee'; rafraichirLeger();
			}));
			const td = document.createElement('td'); td.className = 'ratio-cellule'; td.dataset.cle = cle;
			td.innerHTML = celluleRatio(pires.get(cle));
			tr.append(td);
			const tdS = document.createElement('td');
			if (defini) {
				const s = document.createElement('button'); s.className = 'suppr'; s.title = 'Retirer la clé (retour au défaut de VS Code)'; s.textContent = '×';
				s.addEventListener('click', () => { delete etat.json.colors[cle]; etat.modifiees.delete(cle); rendrePanneau(); rafraichirLeger(); });
				tdS.append(s);
			}
			tr.append(tdS);
			corps.append(tr);
		}
		table.append(corps);
		if (liste.length > 1500) table.insertAdjacentHTML('afterend', `<p class="note">${liste.length - 1500} clés de plus : affiner le filtre.</p>`);
	}
	function celluleRatio(x) {
		if (!x) return '<span class="note">—</span>';
		return `<span class="ratio ${classeRatio(x.r, x.min, x.max)}" title="minimum ${String(x.min).replace('.', ',')}:1">${formatRatio(x.r)}</span> <span class="note">${echapper(x.fg.cle)} sur ${echapper(x.bg.cle)}</span>`;
	}

	function fondEditeur() {
		const c = N.lireHex(G.couleurEffective(etat.json, 'editor.background') ?? '#ffffff');
		return N.composer(c, etat.json.type === 'dark' ? { r: 30, g: 30, b: 30, a: 1 } : { r: 255, g: 255, b: 255, a: 1 });
	}
	function ratioTexte(hex, nom) {
		const c = hex && N.lireHex(hex); if (!c) return '<span class="note">—</span>';
		const fond = fondEditeur(), r = N.rapport(N.composer(c, fond), fond), min = /comment/i.test(nom) ? 4.5 : 7;
		return `<span class="ratio ${classeRatio(r, min)}" title="sur editor.background, minimum ${String(min).replace('.', ',')}:1">${formatRatio(r)}</span>`;
	}

	function rendreTextes(table) {
		table.innerHTML = '<thead><tr><th>Nom</th><th>Portées</th><th>Couleur</th><th>Style</th><th>Contraste</th><th></th></tr></thead>';
		const corps = document.createElement('tbody');
		(etat.json.tokenColors ?? []).forEach((r, i) => {
			const scope = Array.isArray(r.scope) ? r.scope.join(', ') : r.scope ?? '';
			if (!correspond(`${r.name ?? ''} ${scope} ${r.settings?.foreground ?? ''}`)) return;
			r.settings = r.settings ?? {};
			const tr = document.createElement('tr');
			const champ = (valeur, changer) => { const td = document.createElement('td'), x = document.createElement('input'); x.className = 'texte'; x.spellcheck = false; x.value = valeur; x.addEventListener('change', () => { changer(x.value); rafraichirLeger(); }); td.append(x); return td; };
			tr.append(champ(r.name ?? '', v => { r.name = v; }));
			tr.append(champ(scope, v => { const l = v.split(',').map(s => s.trim()).filter(Boolean); r.scope = l.length > 1 ? l : l[0] ?? ''; }));
			const tdR = document.createElement('td');
			tr.append(celluleCouleur(r.settings.foreground, v => { r.settings.foreground = v; tdR.innerHTML = ratioTexte(v, scope); rafraichirLeger(); }));
			tr.append(champ(r.settings.fontStyle ?? '', v => { if (v) r.settings.fontStyle = v; else delete r.settings.fontStyle; }));
			tdR.innerHTML = ratioTexte(r.settings.foreground, scope);
			tr.append(tdR);
			const tdS = document.createElement('td'), s = document.createElement('button');
			s.className = 'suppr'; s.textContent = '×'; s.title = 'Retirer la règle';
			s.addEventListener('click', () => { etat.json.tokenColors.splice(i, 1); rendrePanneau(); rafraichirLeger(); });
			tdS.append(s); tr.append(tdS);
			corps.append(tr);
		});
		table.append(corps);
	}

	function rendreSemantique(table) {
		const sem = etat.json.semanticTokenColors = etat.json.semanticTokenColors ?? {};
		table.innerHTML = '<thead><tr><th>Type</th><th>Couleur</th><th>Gras / italique / souligné</th><th>Contraste</th><th></th></tr></thead>';
		const corps = document.createElement('tbody');
		const tr0 = document.createElement('tr');
		tr0.innerHTML = '<td class="cle">semanticHighlighting</td><td colspan="4"></td>';
		const caseSem = document.createElement('input'); caseSem.type = 'checkbox'; caseSem.checked = !!etat.json.semanticHighlighting;
		caseSem.addEventListener('change', () => { etat.json.semanticHighlighting = caseSem.checked; rafraichirLeger(); });
		tr0.children[1].append(caseSem, ' coloration sémantique activée');
		corps.append(tr0);
		for (const [cle, v] of Object.entries(sem)) {
			const fg = typeof v === 'string' ? v : v.foreground;
			if (!correspond(`${cle} ${fg ?? ''}`)) continue;
			const tr = document.createElement('tr');
			tr.innerHTML = `<td class="cle">${echapper(cle)}</td>`;
			const tdR = document.createElement('td');
			tr.append(celluleCouleur(fg, x => {
				if (typeof sem[cle] === 'string') sem[cle] = x; else sem[cle].foreground = x;
				tdR.innerHTML = ratioTexte(x, cle); rafraichirLeger();
			}));
			const tdStyle = document.createElement('td');
			for (const k of ['bold', 'italic', 'underline']) {
				const l = document.createElement('label'), c = document.createElement('input'); c.type = 'checkbox';
				c.checked = typeof sem[cle] === 'object' && !!sem[cle][k];
				c.addEventListener('change', () => {
					if (typeof sem[cle] === 'string') sem[cle] = { foreground: sem[cle] };
					if (c.checked) sem[cle][k] = true; else delete sem[cle][k];
					rafraichirLeger();
				});
				l.append(c, ' ' + { bold: 'G', italic: 'I', underline: 'S' }[k] + ' ');
				tdStyle.append(l);
			}
			tr.append(tdStyle);
			tdR.innerHTML = ratioTexte(fg, cle);
			tr.append(tdR);
			const tdS = document.createElement('td'), s = document.createElement('button');
			s.className = 'suppr'; s.textContent = '×'; s.title = 'Retirer';
			s.addEventListener('click', () => { delete sem[cle]; rendrePanneau(); rafraichirLeger(); });
			tdS.append(s); tr.append(tdS);
			corps.append(tr);
		}
		table.append(corps);
	}

	function rendreContrastes(table) {
		const b = bilan();
		const liste = b.resultats.filter(x => correspond(`${x.fg.cle} ${x.bg.cle} ${x.paire.cat}`))
			.sort((x, y) => (x.ok - y.ok) || (x.r / x.min - y.r / y.min));
		table.innerHTML = '<thead><tr><th>Avant-plan</th><th>Fond</th><th>Catégorie</th><th>Aperçu</th><th>Rapport</th><th>Minimum</th></tr></thead>';
		const corps = document.createElement('tbody');
		for (const x of liste) {
			const tr = document.createElement('tr');
			tr.innerHTML = `<td class="cle"><span class="lien" data-cle="${echapper(x.fg.cle)}">${echapper(x.fg.cle)}</span></td>`
				+ `<td class="cle"><span class="lien" data-cle="${echapper(x.bg.cle)}">${echapper(x.bg.cle)}</span></td>`
				+ `<td>${x.paire.cat}${x.paire.principal ? ' (principal)' : ''}</td>`
				+ `<td><span class="echantillon" style="background:${N.versHex(x.fondFinal)};color:${N.versHex(x.devant)}">Texte</span></td>`
				+ `<td><span class="ratio ${classeRatio(x.r, x.min, x.max)}">${formatRatio(x.r)}</span></td>`
				+ `<td>${String(x.min).replace('.', ',')}:1${x.max < Infinity ? ` à ${x.max}:1` : ''}</td>`;
			corps.append(tr);
		}
		corps.addEventListener('click', e => {
			const l = e.target.closest('.lien'); if (!l) return;
			etat.repere = [l.dataset.cle]; ouvrirOnglet('interface');
			$('tout').checked = $('tout').checked || etat.json.colors[l.dataset.cle] === undefined;
			$('filtre').value = l.dataset.cle; rendrePanneau();
		});
		table.append(corps);
	}

	// --- Rafraîchissements --------------------------------------------------------------------

	let minuteurLeger = 0;
	/** Après une retouche : aperçu, bilan et colonnes de contraste, sans reconstruire le tableau. */
	function rafraichirLeger() {
		clearTimeout(minuteurLeger);
		minuteurLeger = setTimeout(() => {
			const b = bilan();
			majBilan(b); majApercu();
			if (etat.onglet === 'interface') {
				const pires = piresParCle(b);
				for (const td of document.querySelectorAll('td.ratio-cellule')) td.innerHTML = celluleRatio(pires.get(td.dataset.cle));
			}
		}, 60);
	}
	function toutRafraichir() { majBilan(bilan()); majApercu(); ouvrirOnglet(etat.onglet); rendrePanneau(); }
})();
