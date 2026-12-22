import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {companies,records} from '../src/companies.mjs';
import {createEdition,renderEdition} from '../ops/create.mjs';

test('local edition updates one company and preserves all service calculations',async()=>{
  const name='Pinefold Ledger';
  const team=['Reese Fenn','Oli Park','Cam Grey'];
  const edition=createEdition({finance:{name,team,title:'Check a payout in one view.'}});
  assert.deepEqual(edition.health,companies.health);
  assert.deepEqual(edition.finance.people.map(p=>p[0]),team);
  const render=file=>renderEdition(file,readFileSync(file,'utf8'),edition);
  const source=render('src/companies.mjs');
  const generated=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(source));
  assert.equal(generated.companies.finance.name,name);
  assert.deepEqual(generated.records(generated.companies.finance),records(companies.finance));
  assert.ok(render('README.md').includes('| '+name+' | Reconcile retail payouts'));
  assert.ok(render('ops/dashboard.html').includes('value="finance">'+name+'</option>'));
  assert.ok(render('ops/dashboard.html').includes("finance:['"+name+"',"));
  assert.equal(render('schema.sql'),readFileSync('schema.sql','utf8'));
  assert.throws(()=>renderEdition('src/companies.mjs','unknown',edition));
});

test('two profiles can be generated in one pass with only plain-text settings',()=>{
  const edition=createEdition({finance:{name:'Oakpath'},health:{name:'Silverpond Health'}});
  assert.equal(edition.health.name,'Silverpond Health');
  assert.equal(edition.finance.noun,'payouts');
  for(const brief of [null,{},[],{other:{}},{finance:{title:'No name'}},{health:{name:'Test',rows:[]}},
    {finance:{name:'One'},health:{name:'One Care'}},JSON.parse('{"__proto__":{}}'),
    ...['<svg>','invalid.example','../home','one@two','bad\nline','Bank 1234',[],42,'A'.repeat(27)].map(name=>({health:{name}})),
    ...[{team:['Sam']},{team:['Ash','Ash','Finn']},{team:['Anne','Boone','<input>']},{title:'Go to a.example'}, {intro:'<script>'},
      {name:'Mint',account:'test'},{mission:'A'.repeat(181)}].map(fields=>({finance:{name:'Riverbend',...fields}}))]){
    assert.throws(()=>createEdition(brief));
  }
});
