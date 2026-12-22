// Preview checks are restricted to these loopback ports. No cloud calls.
import assert from 'node:assert/strict';
import {companies,records} from '../src/companies.mjs';
import {previewBase} from './configure.mjs';
const base=previewBase();

const get=async(port,path,init={})=>{
  const r=await fetch('http://127.0.0.1:'+port+path,{
    ...init,headers:{'user-agent':'Honeycheck/1.0',...init.headers},
    redirect:'error',signal:AbortSignal.timeout(4000)
  });
  return r;
};
async function dashboard(){
  const html=await (await get(base+2,'/')).text();
  const data=JSON.parse(html.split('const data=')[1].split(';\n')[0]);
  assert.equal(data.remote,false,'Stop remote mode and run the offline preview first');
  return data;
}
const before=await dashboard();
for(const [i,site] of Object.values(companies).entries()){
  const port=base+i;
  const example=records(site)[0];
  const verify=async(path)=>{const r=await get(port,path);assert.equal(r.status,200,path);return r.json()};
  assert.equal((await verify('/healthz')).service,site.name);
  assert.ok((await (await get(port,'/workspace/'+example.id)).text()).includes(example.note));
  assert.equal((await verify('/api/v1/'+site.noun+'/'+example.id)).id,example.id);
  const rpc=async(method,params)=> (await get(port,'/mcp',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})
  })).json();
  assert.equal((await rpc('tools/list')).result.tools.length,2);
  const review=await rpc('tools/call',{name:site.tool,arguments:{id:example.id}});
  assert.equal(JSON.parse(review.result.content[0].text).note,example.note);
  const build=await verify('/ci/builds/latest');
  const release=await verify(build.release);
  assert.ok((await verify(release.artifact)).ids.includes(example.id));
  assert.equal((await verify('/k8s/version')).clusterConnected,false);
  assert.equal((await verify('/k8s/api/v1/namespaces')).kind,'NamespaceList');
  assert.equal((await verify('/k8s/api/v1/namespaces/demo/pods')).kind,'PodList');
  const aws=await verify('/infra/aws/accounts.json');
  assert.equal(aws.company,site.name);
  assert.equal((await verify('/infra/aws/accounts/'+site.noun+'-sandbox.json')).simulation,true);
  assert.equal((await verify('/registry/catalog')).simulation,true);
  assert.equal((await get(port,'/signals')).status,404);
  assert.equal((await get(port,'/workspace',{method:'POST',body:'DROP_THIS_TEST_STRING'})).status,405);
  console.log(site.name+' passed 16 requests');
}
const after=await dashboard();
assert.ok(!JSON.stringify(after).includes('DROP_THIS_TEST_STRING'));
for(const site of Object.keys(companies)){
  const count=data=>data.rows.filter(r=>r.site===site&&r.client==='m1/qa').reduce((n,r)=>n+r.hits,0);
  assert.equal(count(after)-count(before),16,site+' QA delta');
}
assert.equal((await get(base+2,'/',{headers:{origin:'https://untrusted.invalid'}})).status,403);
assert.equal((await get(base+2,'/counts')).status,404);
console.log('Verified 32 additional QA counts, rejected cross-origin access and no body retention.');
