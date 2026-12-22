import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.mjs';
import { companies,records } from '../src/companies.mjs';

function fixture(SITE) {
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync('schema.sql','utf8'));
  const env={SITE,SAMPLE:{limit:async()=>({success:true})},DB:{
    prepare: sql=>({bind:(...values)=>({run:()=>db.prepare(sql).run(...values)})})
  }};
  const get=async (path,init)=>{
    let task;
    const req=new Request('https://example.invalid'+path,init);
    const res=await worker.fetch(req,env,{waitUntil(value){task=value;}});
    await task;
    return res;
  };
  const post=(data,headers={})=>get('/mcp',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(data)});
  return {env,db,get,post,counts:()=>db.prepare('SELECT * FROM counts').all()};
}
for(const name in companies){
  const site=companies[name], other=companies[name==='finance'?'health':'finance'];
  const api='/api/v1/'+site.noun;
  test(name+' linked pages, data isolation and content protections', async ()=>{
    const {get}=fixture(name);
    const paths=new Set(['/']);
    for(const path of paths){
      const res=await get(path);
      assert.equal(res.status,200,path);
      assert.match(res.headers.get('content-security-policy'),/form-action 'none'/);
      const data=await res.text();
      assert.ok(!data.includes(other.name) && !data.includes(other.rows[0][0]));
      assert.doesNotMatch(data,/<(script|form|input|iframe)[ >]/i);
      for(const m of data.matchAll(/href="([^"]+)"/g)){
        assert.match(m[1],/^[\/#]/);
        if(!m[1].startsWith('#')) paths.add(m[1].split('#')[0]);
      }
    }
    assert.ok(paths.size>=20);
    const list=await (await get(api)).json();
    assert.equal(list.items.length,6);
    for(const item of list.items){
      const data=await (await get(item.href)).json();
      assert.equal(data.id,item.id);
      assert.ok((await (await get('/workspace/'+item.id)).text()).includes(data.note));
    }
    assert.equal((await get('/api/v1/'+other.noun)).status,404);
    assert.equal((await get('/workspace/'+other.rows[0][0])).status,404);
    const build=await (await get('/ci/builds/latest')).json();
    const release=await (await get(build.release)).json();
    const artifact=await (await get(release.artifact)).json();
    assert.deepEqual(artifact.ids,list.items.map(i=>i.id));
  });
  test(name+' MCP tool contracts, reads and boundary checks',async()=>{
    const {post,get,counts}=fixture(name);
    const call=(method,params)=>post({id:1,jsonrpc:'2.0',method,params}).then(r=>r.json());
    assert.equal((await call('initialize')).result.serverInfo.name,site.name);
    assert.equal((await post({jsonrpc:'2.0',method:'notifications/initialized'})).status,202);
    assert.equal((await call('tools/list')).result.tools.length,2);
    const params={name:site.tool,arguments:{id:site.rows[0][0]}};
    const text=(await call('tools/call',params)).result.content[0].text;
    assert.deepEqual(JSON.parse(text),records(site)[0]);
    assert.equal((await call('tools/call',{...params,arguments:{id:other.rows[0][0]}})).error.code,-32602);
    assert.equal((await call('tools/call',{name:'send'})).error.code,-32602);
    assert.equal((await post({},{origin:'https://other.invalid'})).status,403);
    assert.equal((await post({x:'private'.repeat(3000)})).status,413);
    assert.equal((await get('/mcp')).status,405);
    assert.ok(!JSON.stringify(counts()).includes('private'));
  });
}
test('correct explanations and filter rules',async()=>{
  assert.match(records(companies.finance)[1].note,/\$100.00 short/);
  assert.match(records(companies.health)[0].note,/coverage form/);
  for(const key of Object.keys(companies)){
    const {get}=fixture(key);
    const filter=await (await get('/workspace/review')).text();
    for(const row of records(companies[key])) assert.equal(filter.includes(row.id),!['Ready','Matched'].includes(row.status));
  }
});
test('low cardinality, no user data, cleanup, write suppression and availability',async()=>{
  const {env,db,get,counts}=fixture('finance');
  const privateTag='SENSITIVE_TEST_MARKER';
  for(let i=0;i<2;i++){
    const r=await get('/.env/'+privateTag+'?x='+privateTag,{headers:{authorization:privateTag,cookie:privateTag,'user-agent':privateTag}});
    assert.equal(r.status,404);
    assert.ok(!(await r.text()).includes(privateTag));
  }
  assert.equal(counts().reduce((n,c)=>n+c.hits,0),2);
  assert.equal(counts()[0].action,'secret-path');
  assert.equal((await get('/workspace',{method:'POST',body:privateTag})).status,405);
  assert.ok(!JSON.stringify(counts()).includes(privateTag));
  assert.equal(await (await get('/',{method:'HEAD'})).text(),'');
  db.exec("INSERT INTO counts VALUES(1,'test','expired','GET','qa',200,1)");
  await worker.scheduled({},env);
  assert.ok(counts().every(c=>c.bucket>1));
  const before=counts();
  env.SAMPLE.limit=async()=>({success:false});
  assert.equal((await get('/status')).status,200);
  assert.deepEqual(counts(),before);
  const res=await worker.fetch(new Request('https://example.invalid/'),{...env,SAMPLE:{limit:async()=>{throw Error('offline')}}},{waitUntil:promise=>promise.catch(()=>{})});
  assert.equal(res.status,200);
});
test('infrastructure examples have no write operations',async()=>{
  for(const name of Object.keys(companies)) {
    const {get}=fixture(name);
    const {services}=await (await get('/infra/services.json')).json();
    for(const path of ['/k8s/version','/registry/catalog']){
      assert.ok(services.includes(path));
      assert.equal((await (await get(path)).json()).simulation,true);
      assert.equal((await get(path,{method:'PUT'})).status,405);
    }
    assert.equal((await get('/k8s/other')).status,404);
  }
});
