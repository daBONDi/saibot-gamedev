// 🏆 Erfolge und Bestzeiten aus allen Spielen auf der Startseite. Liest nur, was die Spiele auf DIESEM Gerät gespeichert haben (nichts wird verschickt).
(() => {
  const lies = (k, sonst = {}) => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : sonst; } catch (e) { return sonst; } };
  const zahl = k => { try { return Math.max(0, Number(localStorage.getItem(k)) || 0); } catch (e) { return 0; } };
  const n = x => Math.max(0, Math.floor(Number(x) || 0)), viele = o => Object.values(o || {}).filter(Boolean).length, z = x => n(x).toLocaleString(window.Sprache && Sprache.sprache === 'en' ? 'en' : 'de'), T = t => window.Sprache ? Sprache.T(t) : t;
  const uhr = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;
  // werte: was man geschafft hat · pokale: [Zeichen, Name, wie viel hat man, wie viel braucht man]
  const SPIELE = [
    { ort: 'affenfangen', name: '🐒 Affen-Fangen', lesen() { const s = lies('affenfangen-stat'), r = lies('affenfangen-speedrun'), gold = n(r['🥇']);
      return { werte: [['Affen gefangen', z(s.gefangen)], ['Überlebt', z(s.ueberlebt)], ['Speedruns im Ziel', z(r.ziele)], ...(r.zeit ? [['⏱️ Schnellster Speedrun', uhr(r.zeit)]] : [])], pokale: [['👹', 'Monster-Meister: 20 Affen fangen', n(s.gefangen), 20], ['🐒', 'Überlebens-Affe: 10-mal überleben', n(s.ueberlebt), 10], ['🏁', 'Zisch: 5 Speedruns schaffen', n(r.ziele), 5], ['🥇', 'Gold im Speedrun', gold, 1]] }; } },
    { ort: 'klecks', name: '🎨 Klecks-Krieg', lesen() { const k = lies('klecks3d-konten', []), l = Array.isArray(k) ? k : [], sum = f => l.reduce((a, x) => a + n(f(x)), 0), max = f => l.reduce((a, x) => Math.max(a, n(f(x))), 0), story = max(x => ((x.story || {}).fertig || []).length);
      return { werte: [['Runden', z(sum(x => x.runden))], ['Siege', z(sum(x => x.siege))], ['Punkte-Rekord', z(max(x => x.rekord))], ['Story', `${story} / 20`]], pokale: [['💦', 'Klecks-Profi: 10 Siege', sum(x => x.siege), 10], ['📖', 'Wo ist Tini? – alle 20 Level', story, 20], ['🐟', 'Kabeljau Run: 5 Schichten gewinnen', sum(x => (x.kabStats || {}).siege), 5]] }; } },
    { ort: 'schafspelz', name: '🐺 Wolf im Schafspelz', lesen() { const k = lies('schafspelz-kosmetik'), s = k.stats || {}, e = (k.erfolge || []).length;
      return { werte: [['Spiele', z(s.spiele)], ['Siege als Schaf', z(s.siegeSchaf)], ['Siege als Wolf', z(s.siegeWolf)], ['Aufgaben', z(s.aufgaben)]], pokale: [['🐑', 'Braves Schaf: 5 Siege als Schaf', n(s.siegeSchaf), 5], ['🐺', 'Böser Wolf: 3 Siege als Wolf', n(s.siegeWolf), 3], ['🏅', 'Alle 12 Erfolge im Spiel', e, 12]] }; } },
    { ort: 'farming', name: '🚜 Farming Game', lesen() { const h = lies('farming-spielstand'), a = viele(lies('farming-fischalbum')), p = (lies('farming-fest').pokale || []).length, f = zahl('farming-kunstflug');
      return { werte: [['Geld', z(h.money) + ' €'], ['Hof-Tage', z(h.tagNr)], ['Fischarten', `${a} / 11`], ['Kunstflug-Rekord', z(f)]], pokale: [['💶', 'Reicher Bauer: 100000 € auf dem Konto', n(h.money), 100000], ['🎣', 'Angel-Meister: alle 11 Fische', a, 11], ['🏆', 'Dorffest: einen Pokal gewinnen', p, 1]] }; } },
    { ort: 'heldensturm', name: '⚡ Heldensturm', lesen() { const p = lies('heldensturm-profil'), e = viele(p.erfolge);
      return { werte: [['Spiele', z(p.spiele)], ['Siege', z(p.siege)], ['Beste Serie', z(p.besteSerie)], ['Erfolge', `${e} / 27`]], pokale: [['🛡️', 'Held: 10 Siege', n(p.siege), 10], ['🔥', 'Serie von 5', n(p.besteSerie), 5], ['🏅', 'Alle 27 Erfolge im Spiel', e, 27]] }; } },
    { ort: 'turbotor', name: '⚽ Turbo-Tor', lesen() { const s = lies('turbotor-statistik'), p = lies('turbotor-profil'), e = viele(p.erfolge);
      return { werte: [['Spiele', z(s.spiele)], ['Siege', z(s.siege)], ['Eigene Tore', z(s.tore)], ['Erfolge', `${e} / 25`]], pokale: [['⚽', 'Torjäger: 25 Tore', n(s.tore), 25], ['👑', 'Turbo-Champion: 1200 Rang-Punkte', n(p.rang), 1200], ['🏅', 'Alle 25 Erfolge im Spiel', e, 25]] }; } },
    { ort: 'oberwelt', name: '🛗 Oberwelt', lesen() { const o = lies('oberwelt-v1'), s = o.stats || {};
      return { werte: [['Stufe', z(o.stufe || 1)], ['Ausflüge', z(s.raids)], ['Heil zurück', z(s.erfolg)], ['Roboter besiegt', z(s.robos)]], pokale: [['🎒', 'Sammler: 10-mal heil zurück', n(s.erfolg), 10], ['🤖', 'Roboter-Schreck: 100 Roboter', n(s.robos), 100], ['⭐', 'Stufe 10 erreichen', n(o.stufe), 10]] }; } },
    { ort: 'kaempfer', name: '🤖 Kämpfer aus Stahl', lesen() { const k = lies('kaempfer-karriere'), st = zahl('kaempfer-story'), r = n(k.fortschritt);
      return { werte: [['Story-Missionen', `${Math.min(5, st)} / 5`], ['Rache-Kapitel', `${Math.min(5, r)} / 5`], ['Geld', z(k.geld)], ['Kampfroboter', z((k.mechs || []).length)]], pokale: [['📖', 'Alle 5 Story-Missionen', st, 5], ['🔥', 'Rache-Karriere geschafft', r, 5]] }; } },
    { ort: 'arag', name: '📦 ARAG', lesen() { const r = zahl('arag-rekord'); return { werte: [['Konto-Rekord', z(r)]], pokale: [['📦', 'Fleißiger Roboter: 1000 verdienen', r, 1000], ['💰', 'Schatz-Roboter: 5000 verdienen', r, 5000]] }; } },
    { ort: 'farbversteck', name: '🦎 Farbversteck', lesen() { const s = lies('farbversteck-stat');
      return { werte: [['Runden', z(s.runden)], ['Als Verstecker gewonnen', z(s.versteckt)], ['Als Sucher gewonnen', z(s.gesucht)], ['Punkte-Rekord', z(s.rekord)]], pokale: [['🙈', 'Unsichtbar: 5-mal als Verstecker gewinnen', n(s.versteckt), 5], ['👀', 'Adlerauge: 5-mal als Sucher gewinnen', n(s.gesucht), 5]] }; } },
  ];
  const ziel = document.getElementById('erfolge'); let da = 0, alle = 0;
  const karten = SPIELE.map(s => { const d = s.lesen(), hat = d.pokale.filter(p => p[2] >= p[3]).length; da += hat; alle += d.pokale.length; const neu = d.werte.every(w => /^[01]?( |$)/.test(w[1]) && !/[2-9]/.test(w[1].split(' ')[0])) && !hat;
    const zeile = document.querySelector(`li a[href="spiele/${s.ort}/"]`); if (zeile && hat) { const k = document.createElement('small'); k.textContent = `🏆 ${hat} / ${d.pokale.length}`; zeile.appendChild(k); }
    return `<details class="erfolg"${''}><summary><b>${T(s.name)}</b><span>🏆 ${hat} / ${d.pokale.length}</span></summary><div class="werte">${d.werte.map(w => `<div><b>${w[1]}</b><small>${T(w[0])}</small></div>`).join('')}</div>${d.pokale.map(p => { const q = Math.min(1, p[2] / p[3]); return `<div class="pokal${q >= 1 ? ' ja' : ''}"><i>${q >= 1 ? p[0] : '🔒'}</i><div>${T(p[1])}<div class="balken"><u style="width:${Math.round(q * 100)}%"></u></div></div><small>${z(Math.min(p[2], p[3]))}/${z(p[3])}</small></div>`; }).join('')}<a href="spiele/${s.ort}/">▶ ${T(neu ? 'Jetzt ausprobieren' : 'Weiterspielen')}</a></details>`; });
  const RANG = [['🥚', 'Neuling'], ['🥉', 'Spiele-Entdecker'], ['🥈', 'Spiele-Profi'], ['🥇', 'Spiele-Meister'], ['👑', 'Saibot-Legende']], r = RANG[da >= alle ? 4 : da >= 18 ? 3 : da >= 9 ? 2 : da >= 3 ? 1 : 0];
  ziel.innerHTML = `<h2>🏆 ${T('Meine Erfolge')}</h2><p><b class="gross">${r[0]} ${T(r[1])}</b><br>${da} / ${alle} ${T('Pokale')}</p><div class="balken dick"><u style="width:${Math.round(da / alle * 100)}%"></u></div>${karten.join('')}<p class="leer">${T('Die Erfolge gelten nur für dieses Gerät und diesen Browser.')}</p>`;
  window.ERFOLGE = { da, alle };
})();
