// Default mode is fully offline. Only --remote uses the local Wrangler login.
import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import worker from '../src/worker.mjs';
import {previewBase} from './configure.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const run=promisify(execFile);
const host='127.0.0.1';
const sites=['finance','health'];
const remote=process.argv.includes('--remote');
const base=previewBase();
if(process.argv.slice(2).some(x=>x!=='--remote')) throw Error('Usage: node ops/console.mjs [--remote]');
const epoch=Math.floor(Date.now()/300000)*300;
const boundary=remote?Number(await readFile(root+'local/boundary.txt','utf8')):epoch;
if(!Number.isSafeInteger(boundary)||boundary<=0||boundary%300||boundary>epoch+300) throw Error('Invalid setup cutoff');
const sql='SELECT bucket, surface, action, verb, client, status, hits FROM counts WHERE bucket >= unixepoch()-86400 ORDER BY bucket DESC LIMIT 20001';
const template=await readFile(root+'ops/dashboard.html','utf8');
const databases=new Map();
let cache, pending;
async function read(site){
  if(!remote) return databases.get(site).prepare(sql).all();
  const {stdout}=await run('wrangler',['d1','execute','DB','--config','local/'+site+'.jsonc','--remote','--command',sql,'--json'],{cwd:root,timeout:30000,maxBuffer:10*1024*1024});
  const [query]=JSON.parse(stdout);
  if(!query.success) throw Error('D1 query failed');
  return query.results;
}
async function build(){
  const rows=[];
  let truncated=false;
  for(const site of sites){
    const results=await read(site);
    if(results.length>20000) truncated=true;
    for(const row of results.slice(0,20000)) rows.push({...row,site});
  }
  rows.sort((a,b)=>b.bucket-a.bucket);
  const data={at:Date.now(),remote,boundary,truncated,rows};
  const page=template.replace('/*COUNTS*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
  return {at:data.at,page};
}
async function report(){
  if(remote && cache && Date.now()-cache.at<60000) return cache.page;
  if(!pending) pending=build().then(value=>{cache=value;return value.page}).finally(()=>{pending=null});
  return pending;
}
function listen(port,label,handler) {
  const origin='http://'+host+':'+port;
  createServer({requestTimeout:15000,headersTimeout:10000},async(req,res)=>{
    if(req.headers.host!==host+':'+port || !req.url.startsWith('/') || req.url.startsWith('//') ||
       req.headers['sec-fetch-site']==='cross-site' || (req.headers.origin&&req.headers.origin!==origin)) {
      res.writeHead(403);res.end();return;
    }
    try { await handler(req,res,origin); }
    catch { if(!res.headersSent) res.writeHead(503);res.end('Local request failed. Check configuration and access.'); }
  }).listen(port,host,()=>console.log(label+' '+origin+'/'));
}
if(!remote){
  const schema=await readFile(root+'schema.sql','utf8');
  for(const [i,site] of sites.entries()){
    const db=new DatabaseSync(':memory:');
    databases.set(site,db);
    db.exec(schema);
    const env={SITE:site,SAMPLE:{limit:async()=>({success:true})},DB:{
      prepare:sql=>({bind:(...args)=>({run:()=>db.prepare(sql).run(...args)})})
    }};
    listen(base+i,site,async(req,res,origin)=>{
      let body;
      if(!['GET','HEAD'].includes(req.method)){
        const chunks=[];let bytes=0;
        for await(const chunk of req){
          bytes+=chunk.length;
          if(bytes>4096){res.writeHead(413);res.end();return}
          chunks.push(chunk);
        }
        body=Buffer.concat(chunks);
      }
      const request=new Request(origin+req.url,{headers:req.headers,method:req.method,body});
      let task;
      const result=await worker.fetch(request,env,{waitUntil(value){task=value;}});
      await task;
      res.writeHead(result.status,Object.fromEntries(result.headers));
      res.end(Buffer.from(await result.arrayBuffer()));
    });
  }
}
listen(base+2,remote?'D1 dashboard':'Offline dashboard',async(req,res)=>{
  if(req.url!=='/' || req.method!=='GET'){res.writeHead(404);res.end();return;}
  res.setHeader('Content-Type','text/html; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'none'; base-uri 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; form-action 'none'");
  res.setHeader('X-Content-Type-Options','nosniff');
  res.end(await report());
});
