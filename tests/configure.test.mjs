import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {configurations,writeConfigs,previewBase} from '../ops/configure.mjs';

test('loopback preview reserves room for three valid ports',()=>{
  assert.equal(previewBase('45171'),45171);
  for(const value of ['0','1023','65534','42100.1','other']) assert.throws(()=>previewBase(value));
});

const settings={HC_PREFIX:'demo-workspace',HC_ACCOUNT:'a'.repeat(32),
  HC_FINANCE_DB:randomUUID(),HC_HEALTH_DB:randomUUID()};

test('generated Workers start private and have separate storage and rate limits',()=>{
  const [finance,health]=configurations(settings);
  assert.notEqual(finance.name,health.name);
  assert.notEqual(finance.ratelimits[0].namespace_id,health.ratelimits[0].namespace_id);
  assert.equal(new Set([...finance.ratelimits,...health.ratelimits].map(r=>r.namespace_id)).size,4);
  for(const cfg of [finance,health]){
    assert.deepEqual(cfg.ratelimits.map(r=>[r.name,r.simple.limit,r.simple.period]),[['SAMPLE',20,60],['HINTS',5,60]]);
    assert.match(cfg.triggers.crons[0],/^(10|20) \* \* \* \*$/);
    assert.equal(cfg.account_id,settings.HC_ACCOUNT);
    assert.equal(cfg.d1_databases[0].database_id,settings['HC_'+cfg.vars.SITE.toUpperCase()+'_DB']);
    assert.equal(cfg.workers_dev,false);
    assert.equal(cfg.preview_urls,false);
    assert.equal(cfg.observability.enabled,false);
    assert.deepEqual(cfg.routes,[]);
  }
});
test('reject absent or malformed inputs and shared databases',()=>{
  for(const key of Object.keys(settings)) {
    assert.throws(()=>configurations({...settings,[key]:undefined}));
    assert.throws(()=>configurations({...settings,[key]:'../../bad'}));
  }
  assert.throws(()=>configurations({...settings,HC_HEALTH_DB:settings.HC_FINANCE_DB}),/different/);
});
test('running setup twice preserves the initial config',async t=>{
  const parent=await mkdtemp(join(tmpdir(),'honey-fixture-'));
  t.after(()=>rm(parent,{recursive:true,force:true}));
  const dir=join(parent,'local');
  await writeConfigs(settings,dir);
  const first=await readFile(join(dir,'finance.jsonc'),'utf8');
  await assert.rejects(writeConfigs({...settings,HC_PREFIX:'changed'},dir),{code:'EEXIST'});
  assert.equal(await readFile(join(dir,'finance.jsonc'),'utf8'),first);
  assert.equal(Number(await readFile(join(dir,'boundary.txt'),'utf8'))%300,0);
});
