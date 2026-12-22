import {companies,records} from './companies.mjs';
import {page} from './pages.mjs';
import {mark} from './art.mjs';
import {agent,tools} from './agent.mjs';

const headers={
  'Content-Security-Policy':"default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
  'Referrer-Policy':'no-referrer','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow, noarchive'
};
const json=(surface,action,data,status=200)=>({surface,action,status,body:JSON.stringify(data,null,2),type:'application/json'});
const raw=(surface,action,body,type='text/plain',status=200)=>({surface,action,body,type,status});
const pages=new Map([['/','home'],['/company','team'],['/developers','docs'],['/status','status'],['/privacy','notice'],['/workspace','queue'],['/workspace/review','filter']]);

function classifyUnknown(path) {
  const p=path.toLowerCase();
  if(/^\/(\.env|\.aws|\.ssh|\.git|credentials|vault|secrets|v1\/sys|terraform\.tfstate)([./_-]|$)/.test(p)) return 'secret-path';
  if(/^\/(jenkins|ci|builds|registry|v2|releases|artifacts)(\/|$)/.test(p)) return 'build-path';
  if(/^\/(admin|wp-admin|wp-login\.php|manager|actuator|k8s|kubernetes|login|oauth|debug)(\/|$)/.test(p)) return 'admin-path';
  if(/^\/(api|graphql|fhir|openapi|swagger|mcp|\.well-known)([./]|$)/.test(p)) return 'api-path';
  if(/^\/(objects|backups|exports|s3|storage)(\/|$)/.test(p)) return 'storage-path';
  return 'other';
}
function classifyClient(req) {
  const ua=req.headers.get('User-Agent')||'';
  if(ua==='Honeycheck/1.0') return 'qa';
  if(/bot|crawler|spider|agent|gpt|claude/i.test(ua)) return 'bot-like';
  if(/curl|wget|python|httpclient|go-http|node|postman/i.test(ua)) return 'tool';
  return /Mozilla\//i.test(ua)?'browser':'other';
}

async function route(req,site) {
  const path=new URL(req.url).pathname;
  const read=['GET','HEAD'].includes(req.method);
  if(path==='/mcp'){
    const {action,status,data}=await agent(req,site);
    return data===null ? raw('mcp',action,null,'application/json',status) : json('mcp',action,data,status);
  }
  if(!read) return json('blocked',classifyUnknown(path),{error:'Read only'},405);
  if(path==='/icon.svg'||path==='/favicon.ico') return raw('asset','icon',mark(site.noun==='payouts'),'image/svg+xml');
  if(path==='/robots.txt') return raw('discovery','robots','User-agent: *\nDisallow: /\n');
  if(path==='/healthz') return json('infra','health',{service:site.name,build:site.build,simulation:true});
  const api='/api/v1/'+site.noun;
  const release='/releases/'+site.build+'.json';
  const manifest='/objects/'+site.artifact+'.json';
  if(path==='/.well-known/agent.json') return json('discovery','agent',{name:site.name,simulation:true,endpoint:'/mcp',protocol:'2025-06-18',tools:tools(site)});
  if(path==='/openapi.json') {
    const get=summary=>({summary,responses:{200:{description:'Synthetic data'}}});
    return json('discovery','schema',{openapi:'3.1.0',info:{title:site.name+' sandbox',version:'1.0.0'},paths:{
      [api]:{get:get('List sample '+site.noun)},[api+'/{id}']:{get:{...get('Review sample'),parameters:[{name:'id',in:'path',required:true,schema:{type:'string',enum:site.rows.map(r=>r[0])}}]}}
    }});
  }
  if(path==='/infra/services.json') return json('infra','services',{simulation:true,services:[api,'/mcp','/ci/builds/latest','/k8s/version','/registry/catalog','/healthz'],release});
  if(path==='/k8s/version') return json('infra','cluster-version',{simulation:true,component:'Kubernetes example',version:'demo',clusterConnected:false});
  if(path==='/registry/catalog') return json('infra','registry',{simulation:true,images:[{name:'example/'+site.noun,tag:site.build}],release});
  if(path==='/ci/builds/latest') return json('ci','build',{simulation:true,build:site.build,stages:['validate','test','preview'],release});
  if(path===release) return json('ci','release',{simulation:true,build:site.build,artifact:manifest});
  if(path===manifest) return json('artifact','manifest-ref',{simulation:true,format:'sample-index',ids:site.rows.map(row=>row[0])});
  if(path===api) return json('api','collection',{simulation:true,items:records(site).map(({id,name,status})=>({id,name,status,href:api+'/'+id}))});
  if(site.rows.some(([id])=>path===api+'/'+id)) return json('api','record',{simulation:true,...records(site).find(r=>path===api+'/'+r.id)});
  if(pages.has(path)) return raw('web',pages.get(path),page(site,path),'text/html');
  if(site.rows.some(([id])=>path==='/workspace/'+id)) return raw('web','detail',page(site,path),'text/html');
  const action=classifyUnknown(path);
  if(action!=='other') return json('probe',action,{error:'Not found'},404);
  return raw('unknown',action,page(site,'/missing'),'text/html',404);
}

async function count(env,req,{surface,action,status}) {
  if(surface==='asset') return;
  const {success}=await env.SAMPLE.limit({key:env.SITE+'-counts'});
  if(!success) return;
  const verb=['GET','HEAD','POST','OPTIONS','PUT','DELETE','PATCH'].includes(req.method)?req.method:'OTHER';
  const bucket=Math.floor(Date.now()/300000)*300;
  await env.DB.prepare(`INSERT INTO counts (bucket,surface,action,verb,client,status)
    VALUES (?,?,?,?,?,?) ON CONFLICT DO UPDATE SET hits=hits+1`)
    .bind(bucket,surface,action,verb,classifyClient(req),status).run();
}

export default {
  async fetch(req,env,ctx) {
    if(!Object.hasOwn(companies,env.SITE)) return new Response('Unconfigured',{status:503});
    const site=companies[env.SITE];
    const result=await route(req,site);
    ctx.waitUntil(count(env,req,result));
    return new Response(req.method==='HEAD'?null:result.body,{
      status:result.status,
      headers:{...headers,'Content-Type':result.type+'; charset=utf-8',
        ...(result.status===405?{Allow:result.surface==='mcp'?'POST':'GET, HEAD'}:{})}
    });
  },
  async scheduled(_event,env) {
    await env.DB.prepare('DELETE FROM counts WHERE bucket < ?').bind(Math.floor(Date.now()/1000)-7*86400).run();
  }
};
