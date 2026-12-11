const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'hosting-public');
const files = ['index.html','admin/index.html','firebase-config.js','manifest.json','sw.js','icon-192.png','icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','.well-known/assetlinks.json'];
for (const f of files) { if (!fs.lstatSync(path.join(root,f)).isFile()) throw Error('Missing or invalid public file: '+f); }
fs.rmSync(out,{recursive:true,force:true});
for (const f of files) {const dest=path.join(out,f);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.copyFileSync(path.join(root,f),dest);}
console.log('Staged '+files.length+' explicitly allowed public files.');
