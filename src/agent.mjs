import { records } from './companies.mjs';

export function tools(site) {
  return [
    {name: 'list_'+site.noun, description: 'List the six synthetic examples.',
      inputSchema:{type:'object',properties:{},additionalProperties:false}},
    {name: site.tool, description:'Summarize one synthetic record. Only sample IDs are valid.',
      inputSchema:{type:'object',properties:{id:{type:'string',enum:site.rows.map(row=>row[0])}},required:['id'],additionalProperties:false}}
  ];
}

// Bound the actual bytes, including requests with no Content-Length header.
async function readSmall(stream) {
  if (!stream) return null;
  const reader=stream.getReader();
  const bytes=new Uint8Array(4096);
  let length=0;
  while(true){
    const {done,value}=await reader.read();
    if(done) break;
    if(length+value.length>bytes.length) {
      await reader.cancel();
      return null;
    }
    bytes.set(value,length);
    length+=value.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0,length)));
}

// Small stateless JSON transport. No tools use the network, write records or run code.
export async function agent(req,site) {
  const reject=(status,action='rejected')=>({status,action,data:{error:'Request unavailable'}});
  const origin=req.headers.get('origin');
  if(origin && origin!==new URL(req.url).origin) return reject(403);
  if(req.method!=='POST') return reject(405,'endpoint');
  if(req.headers.get('content-type')?.split(';')[0].trim()!=='application/json') return reject(415);
  const version='2025-06-18';
  if(req.headers.has('mcp-protocol-version') && req.headers.get('mcp-protocol-version')!==version) return reject(400);
  let rpc;
  try { rpc=await readSmall(req.body); } catch { return reject(400); }
  if(!rpc) return reject(413);
  if(rpc.jsonrpc!=='2.0' || typeof rpc.method!=='string') return reject(400);
  if(rpc.id===undefined && rpc.method.startsWith('notifications/')) return {status:202,action:'notification',data:null};
  const id=rpc.id;
  if(!Number.isSafeInteger(id) && !(typeof id==='string' && /^[a-zA-Z0-9._:-]{1,80}$/.test(id))) return reject(400);
  const result=(action,result)=>({action,status:200,data:{jsonrpc:'2.0',id,result}});
  const error=(code,message)=>({action:'unknown',status:200,data:{jsonrpc:'2.0',id,error:{code,message}}});
  if(rpc.method==='initialize') return result('initialize',{protocolVersion:version,capabilities:{tools:{}},serverInfo:{name:site.name,version:'1.0.0'}});
  if(rpc.method==='ping') return result('ping',{});
  if(rpc.method==='tools/list') return result('tools',{tools:tools(site)});
  if(rpc.method!=='tools/call') return error(-32601,'Method not found');
  const name=rpc.params?.name;
  const args=rpc.params?.arguments??{};
  if(typeof args!=='object'||Array.isArray(args)) return error(-32602,'Invalid arguments');
  let data, action;
  if(name==='list_'+site.noun && !Object.keys(args).length) {
    data=records(site).map(({id,name,status})=>({id,name,status}));
    action='list';
  } else if(name===site.tool && Object.keys(args).length===1) {
    data=records(site).find(row=>row.id===args.id);
    action='review';
  }
  if(!data) return error(-32602,'Use a listed tool and its sample arguments');
  return result(action,{content:[{type:'text',text:JSON.stringify(data)}]});
}
