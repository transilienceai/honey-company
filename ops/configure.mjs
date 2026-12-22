// Local generation only. No requests, credentials, DNS writes or deploys.
import {randomInt} from 'node:crypto';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

export function previewBase(value=process.env.HC_PORT_BASE){
  const base=Number(value??44171);
  if(!Number.isInteger(base)||base<1024||base>65533) throw Error('Choose three consecutive unprivileged loopback ports');
  return base;
}

export function configurations(env) {
  const prefix=env.HC_PREFIX, account=env.HC_ACCOUNT;
  const ids=[env.HC_FINANCE_DB,env.HC_HEALTH_DB];
  if(!/^[a-z][a-z0-9-]{1,24}[a-z0-9]$/.test(prefix??'')) throw Error('HC_PREFIX must be a 3-26 character lowercase slug');
  if(!/^[a-f0-9]{32}$/.test(account??'')) throw Error('Set HC_ACCOUNT to the selected Cloudflare account ID');
  if(ids.some(id=>!/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id??''))) throw Error('Set both D1 UUIDs');
  if(ids[0].toLowerCase()===ids[1].toLowerCase()) throw Error('Use two different D1 databases');
  const namespace=randomInt(10000000,450000000)*4;
  return ['finance','health'].map((site,index)=>({
    name:prefix+'-'+site, account_id:account, main:'../src/worker.mjs',
    compatibility_date:'2026-06-01', workers_dev:false, preview_urls:false, routes:[],
    observability:{enabled:false}, vars:{SITE:site},
    d1_databases:[{binding:'DB',database_name:prefix+'-'+site+'-signals',database_id:ids[index]}],
    ratelimits:[
      {name:'SAMPLE',namespace_id:String(namespace+index),simple:{limit:20,period:60}},
      {name:'HINTS',namespace_id:String(namespace+2+index),simple:{limit:5,period:60}}
    ],
    triggers:{crons:[(10+index*10)+' * * * *']}
  }));
}
export async function writeConfigs(env,dir) {
  const configs=configurations(env);
  await mkdir(dir,{mode:0o700});
  const save=(name,value)=>writeFile(resolve(dir,name),value+'\n',{flag:'wx',mode:0o600});
  for(const cfg of configs) await save(cfg.vars.SITE+'.jsonc',JSON.stringify(cfg,null,2));
  await save('boundary.txt',String(Math.ceil(Date.now()/300000)*300));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  await writeConfigs(process.env,'local');
  console.log('Created local/ with two isolated configurations and no public routes.');
}
