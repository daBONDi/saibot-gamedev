// Syntax-Check: Modul-Script aus spiele/klecks/index.html ziehen und parsen
const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../../spiele/klecks/index.html', 'utf8');
const m = html.match(/<script type="module">([\s\S]*?)<\/script>/);
const code = m[1].replace(/^import .*$/m, '');
try { new Function(code); console.log('✅ Syntax OK (' + code.split('\n').length + ' Zeilen)'); } catch (e) { console.log('❌', e.message); process.exit(1); }
try { new Function(fs.readFileSync(__dirname + '/../../spiele/klecks/fest.js', 'utf8')); console.log('✅ fest.js OK'); } catch (e) { console.log('❌ fest.js', e.message); process.exit(1); }
