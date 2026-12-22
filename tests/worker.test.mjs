import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import worker from '../src/worker.mjs';
import { companies,records } from '../src/companies.mjs';
import { runInNewContext } from 'node:vm';
// Exercise the exact pure classification logic used by both live and offline dashboards.
const reviewSource=readFileSync('ops/dashboard.html','utf8').split('<script id="review">')[1].split('</script>')[0];
const review=runInNewContext(reviewSource+'\nreview');

function fixture(SITE) {
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync('schema.sql','utf8'));
  const env={SITE,SAMPLE:{limit:async()=>({success:true})},DB:{
    prepare: sql=>({bind:(...values)=>({run:()=>db.prepare(sql).run(...values)})})
  }};
  const get=async (path,init,host='example.invalid')=>{
    let task;
    const req=new Request('https://'+host+path,init);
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
  test(name+' synthetic AWS inventories have no connection or account credentials', async()=>{
    const {get,counts}=fixture(name);
    const index=await (await get('/infra/aws/accounts.json')).json();
    assert.equal(index.simulation,true);
    assert.equal(index.accounts.length,2);
    for(const item of index.accounts){
      assert.ok(item.href.startsWith('/infra/aws/accounts/'+site.noun+'-'));
      const inventory=await (await get(item.href)).json();
      assert.equal(inventory.company,site.name);
      assert.equal(inventory.simulation,true);
      assert.equal(inventory.storage[0].manifest,'/objects/'+site.artifact+'.json');
      assert.doesNotMatch(JSON.stringify(inventory),/https?:|\d{12}|AKIA|secret|credential|arn:aws/i);
      assert.equal((await get(item.href.replace(site.noun,other.noun))).status,404);
    }
    assert.equal((await get('/infra/aws/accounts.json',{method:'POST',body:'PRIVATE_MARKER'})).status,405);
    assert.ok(!JSON.stringify(counts()).includes('PRIVATE_MARKER'));
  });
  test(name+' domain bindings and read-only service hosts', async ()=>{
    const domain=name+'.example.invalid';
    const {env,get,counts}=fixture(name);
    env.PUBLIC_DOMAIN=domain;
    const localIndex=await (await get('/k8s/')).json();
    for(const path of localIndex.paths) assert.equal((await (await get(path)).json()).company,site.name);
    const directory=await (await get('/infra/services.json',{},domain)).json();
    for(const prefix of ['api','k8s']){
      const host=prefix+'.'+domain;
      const read=(path,init)=>get(path,init,host);
      assert.equal(directory[prefix==='api'?'api':'kubernetes'],'https://'+host+'/');
      const index=await (await read('/')).json();
      assert.equal(index.simulation,true);
      assert.equal(index.company,site.name);
      assert.equal(await (await read('/',{method:'HEAD'})).text(),'');
      const marker='PRIVATE_MARKER';
      for(const path of ['/workspace','/mcp','/signals','/api/v1/namespaces/demo/secrets','/'+marker]){
        const response=await read(path);
        assert.equal(response.status,404);
        assert.deepEqual(await response.json(),{error:'Not found'});
      }
      const denied=await read('/mcp',{method:'POST',body:marker});
      assert.equal(denied.status,405);
      assert.equal(denied.headers.get('Allow'),'GET, HEAD');
      if(prefix==='api'){
        assert.equal(index.collection,api);
        assert.equal((await (await read(api)).json()).items.length,6);
        assert.equal((await read('/api/v1/'+other.noun)).status,404);
        assert.equal((await read(api+'/'+other.rows[0][0])).status,404);
      }else{
        for(const path of index.paths){
          const resource=await (await read(path)).json();
          assert.equal(resource.simulation,true);
          assert.equal(resource.company,site.name);
        }
        assert.equal((await read(api)).status,404);
      }
      assert.ok(counts().some(row=>row.surface===prefix && row.action==='blocked'));
      assert.ok(!JSON.stringify(counts()).includes(marker));
    }
  });
  test(name+' service links and browser-only demo sessions',async()=>{
    const {env,get,counts}=fixture(name);
    const domain=env.PUBLIC_DOMAIN='demo.example';
    const host='app.'+domain;
    const request=(path,init)=>get(path,init,host);
    const home=await (await get('/',{},domain)).text();
    const login='https://'+host+'/login';
    assert.ok(home.includes(login));
    assert.equal((await get('/login',{},domain)).headers.get('Location'),login);
    for(const service of ['docs','status']){
      const serviceHost=service+'.'+domain;
      assert.ok(home.includes('https://'+serviceHost+'/'));
      const page=await (await get('/',{},serviceHost)).text();
      assert.ok(page.includes(login)&&page.includes('https://api.'+domain+api));
      assert.doesNotMatch(page,/<a [^>]*href="\//);
      assert.equal((await get('/workspace',{},serviceHost)).status,404);
    }
    const loginPage=await request('/login');
    const html=await loginPage.text();
    assert.ok(html.includes('Sign in to '+site.name));
    assert.doesNotMatch(html,/<(input|script|iframe|textarea)[ >]/i);
    assert.equal((html.match(/<form /g)||[]).length,2);
    assert.equal(loginPage.headers.get('Set-Cookie'),null);
    for(const path of ['/dashboard','/reports','/export.csv','/records/'+site.rows[0][0]]){
      assert.equal((await request(path)).headers.get('Location'),'/login');
    }
    const headers={'Content-Type':'application/x-www-form-urlencoded',Origin:'https://'+host};
    const post=(path,overrides={},body)=>request(path,{method:'POST',headers:{...headers,...overrides},body});
    assert.equal((await post('/session/1',{Origin:'https://elsewhere.example'})).status,403);
    assert.equal((await post('/session/0',{},'PRIVATE_MARKER')).status,415);
    assert.equal((await post('/session/0?x=PRIVATE_MARKER')).status,403);
    const id=site.rows[0][0];
    assert.equal((await post('/review/'+id)).status,403);
    const session=await post('/session/1');
    assert.equal(session.status,303);
    assert.equal(session.headers.get('Location'),'/dashboard');
    const cookie=res=>res.headers.get('Set-Cookie').split(';')[0];
    assert.match(session.headers.get('Set-Cookie'),/^__Host-demo_\w+=1-0; Path=\/; HttpOnly; SameSite=Lax; Max-Age=1800; Secure$/);
    const signed={Cookie:cookie(session)};
    const view=async(path,h=signed)=>(await request(path,{headers:h})).text();
    assert.ok((await view('/dashboard')).includes(site.people[2][0]));
    assert.ok((await view('/reviewed')).includes('No reviews yet'));
    assert.ok((await view('/records/'+id)).includes('Mark as reviewed'));
    assert.equal((await request('/records/'+other.rows[0][0],{headers:signed})).status,404);
    const marked={Cookie:cookie(await post('/review/'+id,signed))};
    assert.ok((await view('/records/'+id,marked)).includes('Undo review'));
    assert.ok((await view('/reviewed',marked)).includes(id));
    assert.ok((await view('/reports',marked)).includes('1 of 6 reviewed'));
    const lines=(await view('/export.csv',marked)).trim().split('\r\n');
    assert.equal(lines.length,7);
    assert.ok(lines[1].endsWith('"Yes"'));
    assert.equal(cookie(await post('/review/'+id,marked)),signed.Cookie);
    assert.match((await post('/logout',marked)).headers.get('Set-Cookie'),/Max-Age=0/);
    assert.ok(!JSON.stringify(counts()).includes('PRIVATE_MARKER'));
  });
  test(name+' linked pages, data isolation and content protections', async ()=>{
    const {get}=fixture(name);
    const paths=new Set(['/']);
    for(const path of paths){
      const res=await get(path);
      assert.equal(res.status,200,path);
      assert.match(res.headers.get('content-security-policy'),path==='/app/login'?/form-action 'self'/:/form-action 'none'/);
      const data=await res.text();
      assert.ok(!data.includes(other.name) && !data.includes(other.rows[0][0]));
      assert.doesNotMatch(data,/<(script|input|iframe)[ >]/i);
      if(path!=='/app/login') assert.doesNotMatch(data,/<form[ >]/i);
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
test('client hint sampling is independent and raw markers never reach counts',async()=>{
  const {get,env,counts}=fixture('health');
  env.SAMPLE.limit=async()=>({success:false});
  env.HINTS={limit:async()=>({success:true})};
  for(const ua of ['ARTEX-enrich/PRIVATE_MARKER','norma/PRIVATE_MARKER','not-norma/PRIVATE_MARKER','other','norma/']){
    await get('/',{headers:{'user-agent':ua}});
  }
  const rows=review(counts(),0);
  assert.equal(rows.length,2);
  assert.deepEqual(rows.map(r=>r.client).sort(),['artex-enrich','norma']);
  assert.ok(rows.every(r=>r.hint && !r.burst && r.seconds===60 && r.bucket%60===0));
  assert.ok(!JSON.stringify(counts()).includes('PRIVATE_MARKER'));
});
test('burst threshold, category diversity, time, QA and client isolation',()=>{
  const base={site:'finance',bucket:300,client:'m1/browser',surface:'probe',action:'api-path',hits:4};
  const extra={...base,action:'admin-path',hits:1};
  const run=(updates={})=>review([base,{...extra,...updates}],0);
  assert.ok(run().every(r=>r.burst));
  for(const mismatch of [{site:'health'},{bucket:360},{client:'m1/qa'},{client:'m1/tool'},{hits:0},{action:'api-path'},{surface:'web'}]){
    assert.ok(run(mismatch).every(r=>!r.burst));
  }
  const legacy=review([{...base,client:'browser'},{...extra,client:'browser'}],0);
  assert.ok(legacy.every(r=>!r.burst&&r.seconds===300));
});
test('hourly cleanup respects both old and new retention windows',async()=>{
  const {env,db,counts}=fixture('finance');
  for(const [client,age] of [['m1/browser',2],['browser',2],['browser',8],['m1/qa',0]]){
    db.prepare("INSERT INTO counts VALUES(unixepoch()-?,'test','test','GET',?,200,1)").run(age*86400,client);
  }
  await worker.scheduled({},env);
  assert.deepEqual(counts().map(r=>r.client).sort(),['browser','m1/qa']);
});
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
