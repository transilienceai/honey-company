// Construct a reviewable tree without copying the caller's config or history.
import {lstat,readFile,mkdir,writeFile} from 'node:fs/promises';
import {join,dirname,relative,resolve} from 'node:path';

const files=[
  'README.md','LICENSE','SECURITY.md','.gitignore','schema.sql',
  ...['companies','pages','styles','art','agent','worker'].map(k=>'src/'+k+'.mjs'),
  'ops/dashboard.html','ops/console.mjs','ops/configure.mjs','ops/check.mjs','ops/release.mjs',
  'tests/worker.test.mjs','tests/configure.test.mjs',
  ...['setup','customize','operate','release'].map(k=>'runbooks/'+k+'.md'),
  ...['setup','operations'].flatMap(k=>['SKILL.md','agents/openai.yaml'].map(f=>'.agents/skills/honey-company-'+k+'/'+f))
];
const reject=[
  /\b[0-9a-f]{32}\b/i,
  /\b[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\b/i,
  /[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev/i,
  /-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/,
  /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i,
  /(?:\/Users\/|\/Volumes\/|\/home\/|[a-z]:\\Users\\)/i,
  /(?:gh[pousr]_|github_pat_|sk-)[A-Za-z0-9_-]{16,}/,
  /(?:api[_-]?token|api[_-]?key|authorization|password)\s*[:=]\s*["']?(?:bearer\s+)?[\w.-]{16,}/i
];
async function ensureRegular(path,directory=false) {
  const st=await lstat(path);
  if(directory?!st.isDirectory():!st.isFile()) throw Error('Unexpected source type: '+path);
}
const source=new Map();
for(const file of files){
  const parts=file.split('/');
  for(let i=1;i<parts.length;i++) await ensureRegular(parts.slice(0,i).join('/'),true);
  await ensureRegular(file);
  const text=await readFile(file,'utf8');
  if(!text.trim()||text.includes('\0')||reject.some(rule=>rule.test(text)))
    throw Error('Review sensitive or invalid content in '+file);
  source.set(file,text);
}
for(const [file,body] of source){
  if(!file.endsWith('.md')) continue;
  for(const [,href] of body.matchAll(/\]\(([^)]+)\)/g)){
    if(/^https?:\/\//.test(href)) continue;
    const target=relative('.',resolve(dirname(file),href.split('#')[0]));
    if(!source.has(target)) throw Error('Unpackaged document link in '+file+': '+target);
  }
}
await mkdir('release',{recursive:true});
await ensureRegular('release',true);
const destination=join('release','honey-company');
await mkdir(destination);
for(const [path,text] of source) {
  const dest=join(destination,path);
  await mkdir(dirname(dest),{recursive:true});
  await writeFile(dest,text,{flag:'wx'});
}
console.log('Ready for inspection: '+source.size+' files in '+destination);
