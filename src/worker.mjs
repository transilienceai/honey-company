import {application} from './app.mjs';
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
const pages=new Map([['/','home'],['/company','team'],['/plans','plans'],['/resources','resources'],['/developers','docs'],['/status','status'],['/privacy','notice'],['/workspace','queue'],['/workspace/review','filter']]);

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
  // Weak, spoofable client hints only. Never retain the version or the raw header.
  if(/^artex-enrich\/\S/i.test(ua)) return 'artex-enrich';
  if(/^norma\/\S/i.test(ua)) return 'norma';
  if(/bot|crawler|spider|agent|gpt|claude/i.test(ua)) return 'bot-like';
  if(/curl|wget|python|httpclient|go-http|node|postman/i.test(ua)) return 'tool';
  return /Mozilla\//i.test(ua)?'browser':'other';
}

// A finite set of synthetic documents. No cluster, credentials or outbound requests.
function clusterSample(path,site,prefix='') {
  const doc=(action,data)=>json('k8s',action,{simulation:true,company:site.name,...data});
  const namespaces='/api/v1/namespaces';
  const pods=namespaces+'/demo/pods';
  if(path==='/') return doc('index',{paths:['/api',namespaces,pods].map(p=>prefix+p)});
  if(path==='/api') return doc('discovery',{kind:'APIVersions',versions:['v1']});
  if(path===namespaces) return doc('namespaces',{kind:'NamespaceList',apiVersion:'v1',
    items:[{metadata:{name:'demo'}}]});
  if(path===pods) return doc('pods',{kind:'PodList',apiVersion:'v1',items:[
    {metadata:{namespace:'demo',name:site.noun+'-sample'},status:{phase:'Running'}}
  ]});
  return json('k8s','unknown',{error:'Not found'},404);
}

// Local inventory fixtures only. Labels cannot be used as AWS account IDs or bucket names.
const accountsPath='/infra/aws/accounts.json';
function awsSample(path,site) {
  const sample=(action,data)=>json('aws',action,{simulation:true,company:site.name,...data});
  const accounts=['sandbox','archive'].map(stage=>{
    const label=site.noun+'-'+stage;
    return {label,href:'/infra/aws/accounts/'+label+'.json'};
  });
  if(path===accountsPath) return sample('accounts',{accounts});
  const account=accounts.find(a=>a.href===path);
  if(!account) return json('aws','unknown',{error:'Not found'},404);
  return sample('inventory',{label:account.label,roles:['SampleReader'],
    storage:[{label:'example/'+account.label,manifest:'/objects/'+site.artifact+'.json'}]});
}

async function route(req,site,domain) {
  const {pathname:path,hostname}=new URL(req.url);
  const read=['GET','HEAD'].includes(req.method);
  const api='/api/v1/'+site.noun;
  const appHost=domain && hostname==='app.'+domain;
  if(path==='/icon.svg'||path==='/favicon.ico'){
    if(!read) return json('blocked','asset',{error:'Read only'},405);
    return raw('asset','icon',mark(site.noun==='payouts'),'image/svg+xml');
  }
  if(appHost||(!domain && (path==='/app'||path.startsWith('/app/')))) return application(req,site,domain);
  const service=domain&&(hostname==='docs.'+domain?'/developers':hostname==='status.'+domain?'/status':null);
  if(service){
    if(!read) return json('blocked','service',{error:'Read only'},405);
    if(path==='/') return raw('web',pages.get(service),page(site,service,domain,true),'text/html');
    if(path==='/robots.txt') return raw('discovery','robots','User-agent: *\nDisallow: /\n');
    return json('probe',classifyUnknown(path),{error:'Not found'},404);
  }
  if(domain&&[domain,'www.'+domain].includes(hostname)&&['/login','/app'].includes(path)&&read)
    return {...raw('web','sign-in-link',null,'text/plain',302),extra:{Location:'https://app.'+domain+'/login'}};
  if(domain && hostname==='k8s.'+domain) {
    if(!read) return json('k8s','blocked',{error:'Read only'},405);
    return clusterSample(path,site);
  }
  const apiHost=domain && hostname==='api.'+domain;
  if(apiHost) {
    if(!read) return json('api','blocked',{error:'Read only'},405);
    if(path==='/') return json('api','index',{simulation:true,company:site.name,collection:api,schema:'/openapi.json'});
    if(path!=='/openapi.json' && path!=='/healthz' && path!==api && !site.rows.some(([id])=>path===api+'/'+id))
      return json('api','unknown',{error:'Not found'},404);
  }
  if(path==='/mcp'){
    const {action,status,data}=await agent(req,site);
    return data===null ? raw('mcp',action,null,'application/json',status) : json('mcp',action,data,status);
  }
  if(path.startsWith('/infra/aws/')) return read?awsSample(path,site):json('aws','blocked',{error:'Read only'},405);
  if(!read) return json('blocked',classifyUnknown(path),{error:'Read only'},405);
  if(path==='/robots.txt') return raw('discovery','robots','User-agent: *\nDisallow: /\n');
  if(path==='/healthz') return json('infra','health',{service:site.name,build:site.build,simulation:true});
  const release='/releases/'+site.build+'.json';
  const manifest='/objects/'+site.artifact+'.json';
  if(path==='/.well-known/agent.json') return json('discovery','agent',{name:site.name,simulation:true,endpoint:'/mcp',protocol:'2025-06-18',tools:tools(site)});
  if(path==='/openapi.json') {
    const get=summary=>({summary,responses:{200:{description:'Synthetic data'}}});
    return json('discovery','schema',{openapi:'3.1.0',info:{title:site.name+' sandbox',version:'1.0.0'},paths:{
      [api]:{get:get('List sample '+site.noun)},[api+'/{id}']:{get:{...get('Review sample'),parameters:[{name:'id',in:'path',required:true,schema:{type:'string',enum:site.rows.map(r=>r[0])}}]}}
    }});
  }
  if(path==='/k8s/version') return json('infra','cluster-version',{simulation:true,component:'Kubernetes example',version:'demo',clusterConnected:false});
  if(path==='/registry/catalog') return json('infra','registry',{simulation:true,images:[{name:'example/'+site.noun,tag:site.build}],release});
  if(path.startsWith('/k8s/')) return clusterSample(path.slice(4),site,'/k8s');
  if(path==='/infra/services.json') return json('infra','services',{simulation:true,services:[api,'/mcp','/ci/builds/latest','/healthz',accountsPath,'/k8s/version','/k8s/','/registry/catalog'],release,
    ...(domain?{api:'https://api.'+domain+'/',kubernetes:'https://k8s.'+domain+'/'}:{})});
  if(path==='/ci/builds/latest') return json('ci','build',{simulation:true,build:site.build,stages:['validate','test','preview'],release});
  if(path===release) return json('ci','release',{simulation:true,build:site.build,artifact:manifest});
  if(path===manifest) return json('artifact','manifest-ref',{simulation:true,format:'sample-index',ids:site.rows.map(row=>row[0])});
  if(path===api) return json('api','collection',{simulation:true,items:records(site).map(({id,name,status})=>({id,name,status,href:api+'/'+id}))});
  if(site.rows.some(([id])=>path===api+'/'+id)) return json('api','record',{simulation:true,...records(site).find(r=>path===api+'/'+r.id)});
  if(pages.has(path)) return raw('web',pages.get(path),page(site,path,domain),'text/html');
  if(site.rows.some(([id])=>path==='/workspace/'+id)) return raw('web','detail',page(site,path,domain),'text/html');
  const action=classifyUnknown(path);
  if(action!=='other') return json('probe',action,{error:'Not found'},404);
  return raw('unknown',action,page(site,'/missing',domain),'text/html',404);
}

async function count(env,req,{surface,action,status}) {
  if(surface==='asset') return;
  const client=classifyClient(req);
  const limiter=client==='artex-enrich'||client==='norma'?(env.HINTS??env.SAMPLE):env.SAMPLE;
  const {success}=await limiter.limit({key:env.SITE+'-counts'});
  if(!success) return;
  const verb=['GET','HEAD','POST','OPTIONS','PUT','DELETE','PATCH'].includes(req.method)?req.method:'OTHER';
  const bucket=Math.floor(Date.now()/60000)*60;
  await env.DB.prepare(`INSERT INTO counts (bucket,surface,action,verb,client,status)
    VALUES (?,?,?,?,?,?) ON CONFLICT DO UPDATE SET hits=hits+1`)
    .bind(bucket,surface,action,verb,'m1/'+client,status).run();
}

export default {
  async fetch(req,env,ctx) {
    if(!Object.hasOwn(companies,env.SITE)) return new Response('Unconfigured',{status:503});
    const site=companies[env.SITE];
    const result=await route(req,site,env.PUBLIC_DOMAIN);
    const appHeaders=result.surface==='app'?{
      'Content-Security-Policy':headers['Content-Security-Policy'].replace("form-action 'none'","form-action 'self'"),
      'Referrer-Policy':'same-origin'
    }:{};
    ctx.waitUntil(count(env,req,result));
    return new Response(req.method==='HEAD'?null:result.body,{
      status:result.status,
      headers:{...headers,...appHeaders,...result.extra,'Content-Type':result.type+'; charset=utf-8',
        ...(result.status===405?{Allow:result.surface==='mcp'?'POST':result.surface==='app'?'GET, HEAD, POST':'GET, HEAD'}:{})}
    });
  },
  async scheduled(_event,env) {
    // Preserve the original seven-day expiry of pre-migration five-minute counts.
    const now=Math.floor(Date.now()/1000);
    await env.DB.prepare("DELETE FROM counts WHERE bucket < ? AND (client GLOB 'm1/*' OR bucket < ?)")
      .bind(now-86400,now-7*86400).run();
  }
};
