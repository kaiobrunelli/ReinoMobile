// Junta os módulos de src/ num único script comum (reino.js, na raiz),
// para o index.html abrir com duplo clique, direto do disco (file://), sem servidor.
// Uso: npm run build:reino   (rode de novo sempre que mudar algo em src/)
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const OUT = path.join(__dirname, '..', 'reino.js');
const IMPORT_RE = /import\s*\{([^}]*)\}\s*from\s*'\.\/([\w-]+)\.js';?/g;

const modules = new Map();   // nome → { code, deps }
function load(name) {
  if (modules.has(name)) return;
  const code = fs.readFileSync(path.join(SRC, name + '.js'), 'utf8');
  const deps = [...code.matchAll(IMPORT_RE)].map(m => m[2]);
  modules.set(name, { code, deps });
  deps.forEach(load);
}
load('main');

// ordem topológica: dependências antes de quem as usa
const order = [], seen = new Set();
(function visit(n, stack = []) {
  if (seen.has(n)) return;
  if (stack.includes(n)) throw new Error('Importação circular: ' + [...stack, n].join(' → '));
  for (const d of modules.get(n).deps) visit(d, [...stack, n]);
  seen.add(n); order.push(n);
})('main');

function transform(name, code) {
  const exported = new Set();
  // import { a, b as c } from './x.js'  →  const { a, b: c } = __m.x;
  code = code.replace(IMPORT_RE, (_, names, from) => {
    const list = names.split(',').map(s => s.trim()).filter(Boolean)
      .map(s => s.replace(/^(\w+)\s+as\s+(\w+)$/, '$1: $2'));
    return `const { ${list.join(', ')} } = __m['${from}'];`;
  });
  // export { a, b };  →  (só registra os nomes)
  code = code.replace(/^export\s*\{([^}]*)\};?\s*$/gm, (_, names) => {
    names.split(',').map(s => s.trim()).filter(Boolean).forEach(n => exported.add(n));
    return '';
  });
  // export const/let/function/class X  →  sem "export", registrando X (e "Y" em "const X = 1, Y = 2;")
  code = code.replace(/^export\s+((?:async\s+)?(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*))(.*)$/gm, (line, decl, n, rest) => {
    exported.add(n);
    if (/^\s*(const|let|var)/.test(decl) && /;\s*(\/\/.*)?$/.test(rest) && !/[({[]/.test(rest))
      for (const m of rest.matchAll(/,\s*([A-Za-z_$][\w$]*)\s*=/g)) exported.add(m[1]);
    return decl + rest;
  });
  if (/^\s*(import|export)\b/m.test(code)) throw new Error(`${name}.js: import/export não reconhecido`);
  return `/* ===== ${name}.js ===== */\n__m['${name}'] = (() => {\n${code.trim()}\n${exported.size ? `return { ${[...exported].join(', ')} };` : ''}\n})();\n`;
}

const out = `/* reino.js — GERADO por tools/bundle-reino.js a partir de src/. Não edite aqui: edite src/ e rode "npm run build:reino". */
(() => {
'use strict';
const __m = {};
${order.map(n => transform(n, modules.get(n).code)).join('\n')}
})();
`;
fs.writeFileSync(OUT, out);
console.log(`reino.js gerado: ${order.length} módulos (${order.join(' → ')}), ${(out.length / 1024).toFixed(0)} KB`);
