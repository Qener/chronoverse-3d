#!/usr/bin/env node
// Składa aplikację w jeden plik chronoverse-3d.html. Bez zależności: node tools/buduj.mjs
import { readFileSync as r, writeFileSync as w } from 'node:fs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('..', import.meta.url)), S = R + 'src/';
const obr = n => 'data:image/webp;base64,' + r(S + 'tekstury/' + n + '.webp', 'base64');
const tex = Object.fromEntries(['ziemia', 'lady', 'noc'].map(n => [n, 'data:image/webp;base64,' + r(S + 'tekstury/' + n + '.webp', 'base64')]));
w(S + 'dane.js', '// Plik tworzony przez tools/buduj.mjs: tekstury jako tekst, dzięki czemu aplikacja działa z jednego pliku.\nexport const TEKSTURY = ' + JSON.stringify(tex, null, 1) + ';\n');
export const KOLEJNOSC = ['dane', 'rdzen', 'zrodla', 'czas', 'katalog', 'os', 'lab', 'ustawienia', 'modele', 'kule', 'shadery', 'silnik', 'skala', 'dzwiek', 'lektor', 'panele', 'labui', 'ui'];
const zloz = kol => kol.map(n => {
  let s = r(S + n + '.js', 'utf8'); const out = [];
  const im = []; s = s.replace(/^import\s+(.+?)\s+from\s+'\.\/(\w+)\.js';\s*$/gm, (_, c, m) => { im.push(c.startsWith('*') ? `const ${c.split(' as ')[1]} = M_${m};` : `const ${c.replace(/ as /g, ': ')} = M_${m};`); return ''; });
  s = s.replace(/^export\s+(const|function|class)\s+(\w+)/gm, (_, t, x) => { out.push(x); return t + ' ' + x; });
  return `const M_${n} = (() => {\n${im.join('\n')}\n${s}\nreturn { ${out.join(', ')} };\n})();`;
}).join('\n');
w(S + 'rdzen.js', '// Plik tworzony przez tools/buduj.mjs: kod modeli jako tekst, uruchamiany w osobnym wątku.\nexport const RDZEN = ' + JSON.stringify(zloz(['modele'])) + ';\n');
const js = zloz(process.env.KOL ? process.env.KOL.split(',') : KOLEJNOSC);
if (process.env.PROBA) { w(process.env.PROBA, js); process.exit(0); }
const v = JSON.parse(r(R + 'package.json', 'utf8')).version;
const html = r(S + 'index.html', 'utf8').replace('/*STYL*/', () => r(R + 'styles/chronoverse-theme.css', 'utf8') + r(S + 'styl.css', 'utf8')).replace('/*LOGO*/', () => r(S + 'karlbyte.svg', 'utf8')).replace('/*SKRYPT*/', () => '{\n' + js.replace(/%WERSJA%/g, v).replace(/<\/script/g, '<\\/script') + '\n}').replace(/%WERSJA%/g, v).replace(/%ZNAK%/g, obr('znak')).replace(/%NAPIS%/g, obr('napis'));
w(R + 'chronoverse-3d.html', html); console.log('chronoverse-3d.html', v, (html.length / 1024).toFixed(0) + ' KB');
