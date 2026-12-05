const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'server');
const catDir = path.join(root, 'server/categories');
const DROP = ['es', 'mx', 'tm', 'ir'];
const files = ['_util', 'genel', 'plaka', 'araba', 'baharat', 'bayrak', 'baskent', 'matematik', 'atasozu'];
let bundle = `window.SERVER_URL=${JSON.stringify(process.env.SERVER_URL || '')};\n` + 'window.__M={};\nconst require=(p)=>window.__M[p.replace("./","")];\n';
for (const f of files) {
  let src = fs.readFileSync(path.join(catDir, f + '.js'), 'utf8');
  if (f === 'bayrak') for (const c of DROP) src = src.replace(new RegExp(`\\['${c}', '[^']+'\\],\\s*`), '');
  bundle += `{const module={exports:{}};\n${src}\nwindow.__M['${f}']=module.exports;}\n`;
}
bundle += `{const {shuffle}=window.__M._util;const cats=${JSON.stringify(files.slice(1))}.map(f=>window.__M[f]);
const mixed={id:'karisik',name:'Karışık',description:'Her kategoriden biraz.',generate(n){const q=[];for(let i=0;i<n;i++)q.push(...cats[i%cats.length].generate(1));return shuffle(q);}};
window.CATS={list:()=>[...cats,mixed].map(({id,name,description})=>({id,name,description})),get:(id)=>id==='karisik'?mixed:cats.find(c=>c.id===id)};}\n`;
const src = fs.readFileSync(path.join(catDir, 'bayrak.js'), 'utf8');
const codes = [...src.matchAll(/\['([a-z]{2})', '/g)].map((m) => m[1]).filter((c) => !DROP.includes(c));
const flags = {};
for (const c of codes) flags[c] = fs.readFileSync(path.join(root, 'node_modules/flag-icons/flags/4x3', c + '.svg'), 'utf8').replace(/\s+/g, ' ');
bundle += `window.FLAGS=${JSON.stringify(flags)};`;
let html = fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8');
html = html.replace('__BUNDLE__', () => bundle.replace(/<\/script/g, '<\\/script')).replace('__APP__', () => fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8'));
const out = process.env.OUT || path.join(__dirname, '..', 'mobile', 'www', 'index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log('bytes', html.length, 'flags', codes.length);
