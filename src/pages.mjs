import {mark,scene} from './art.mjs';
import {records} from './companies.mjs';
import {css} from './styles.mjs';

const arrow = '<span aria-hidden="true">↗</span>';
const link = (href,text,cls='')=>`<a class="${cls}" href="${href}">${text}</a>`;
const label = text=>`<div class="eyebrow">${text}</div>`;
const button = (href,text)=>link(href,text+' '+arrow,'btn');
const badge = status=>`<span class="badge ${['Matched','Ready','Available'].includes(status)?'good':''}">${status}</span>`;
const heading = (category,h,body='')=>`<section class="head">${label(category)}<h1>${h}</h1>${body?'<p>'+body+'</p>':''}</section>`;
const grid = cards=>`<div class="grid">${cards.map(([title,text],i)=>`<article><small>0${i+1}</small><h3>${title}</h3><p>${text}</p></article>`).join('')}</div>`;
const pairs = obj=>`<dl>${Object.entries(obj).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

function workspace(site,path) {
  const rows=records(site);
  const active=rows.find(r=>path==='/workspace/'+r.id);
  if (active) {
    return `${link('/workspace','← '+site.label,'back')}${heading(active.id,active.name)}
      <div class="twocol"><section class="panel"><div class="flex"><h3>Record details</h3>${badge(active.status)}</div>${pairs(active.details)}</section>
      <section class="panel accent">${label('Rule-based review')}<h2>${site.assistant}</h2><p>${active.note}</p>${link('/api/v1/'+site.noun+'/'+active.id,'View JSON '+arrow,'under')}</section></div>`;
  }
  const review=path==='/workspace/review';
  const open=rows.filter(r=>!['Matched','Ready'].includes(r.status));
  return `${heading('Demo workspace',site.label)}
    <div class="tabs">${link('/workspace','All records · '+rows.length,review?'':'selected')}${link('/workspace/review','Needs attention · '+open.length,review?'selected':'')}</div>
    <div class="ledger"><div class="row columns">${site.columns.map(col=>'<b>'+col+'</b>').join('')}<span></span></div>
    ${(review?open:rows).map(r=>link('/workspace/'+r.id,`<div><strong>${r.name}</strong><small>${r.id}</small></div><span>${r.fields[0]}</span><span>${r.fields[1]}</span><div>${badge(r.status)}</div>${arrow}`,'row')).join('')}</div>
    <p class="caption">Select a record for a rule-based summary. All examples are synthetic.</p>`;
}

export function page(site,path) {
  const fin=site.noun==='payouts', home=path==='/';
  const brand=link('/',mark(fin)+site.name,'brand');
  const api='/api/v1/'+site.noun;
  const menu=[['/#product','Product'],['/company','Company'],['/developers','Developers'],['/status','Status']];
  const nav=menu.map(([href,title])=>link(href,title,path===href?'current':'')).join('');
  let content;
  if (home) {
    content=`<section class="hero"><div>${label(site.vertical)}<h1>${site.title}</h1><p>${site.intro}</p><div class="ctas">${button('/workspace',site.cta)}${link('#product','How it works ↓','under')}</div></div>${scene(fin)}</section>
      <section id="product">${label('How it works')}<h2>${site.section}</h2>${grid(site.steps)}</section>`;
  } else if (path.startsWith('/workspace')) {
    content=workspace(site,path);
  } else if(path==='/company') {
    content=heading('About '+site.name,fin?'Meet the ledger team':'Meet the intake team',site.mission)
      +grid(site.people)+`<p class="caption">Fictional team profiles for this development environment.</p>${button('/developers','See our integration guide')}`;
  } else if (path==='/developers') {
    content=heading('Developer center','Build with '+site.name,'Explore the demo API without an account. Only use the sample IDs below. No credentials or personal data are required.')
     +`<div class="twocol"><section class="panel"><h3>Read-only API</h3>${pairs({'Collection':link(api,site.noun+' '+arrow),'Sample record':link(api+'/'+site.rows[0][0],site.rows[0][0]+' '+arrow),'Schema':link('/openapi.json','OpenAPI '+arrow)})}
     <code>GET ${api}</code></section>
     <section class="panel"><h3>Agent integration</h3><p>Use the stateless MCP endpoint to list examples or run <code>${site.tool}</code> on one sample ID.</p>${link('/.well-known/agent.json','Tool directory '+arrow,'under')}<code>POST /mcp</code></section></div>
     <div class="panel"><h3>Sandbox operations</h3>${pairs({'Latest build':link('/ci/builds/latest',site.build+' '+arrow),'Service directory':link('/infra/services.json','Services '+arrow),'Sample release':link('/releases/'+site.build+'.json','Manifest '+arrow),'AWS simulation':link('/infra/aws/accounts.json','Fictional accounts '+arrow)})}</div>`;
  } else if (path==='/status') {
    content=heading('Service status','Sandbox services','This directory describes the simulated services in this build. Open an endpoint to check its current response.')
      +`<section class="panel">${pairs({'Workspace':link('/workspace','Open workspace '+arrow),'Data service':link(api,'Read collection '+arrow),'Build pipeline':link('/ci/builds/latest','View build '+arrow),'Edge health':link('/healthz','Check response '+arrow)})}</section>`;
  } else if(path==='/privacy') {
    content=heading('Development environment','About this simulation',site.name+' is fictional. This site is a defensive security research environment. It provides no financial or medical services.')
      +`<section class="panel"><h3>Use synthetic examples only</h3><p>Do not send secrets or personal information. The application records sampled counts by minute, route category, action, request method, response status and client category. It does not save raw addresses, request text or identifiers in the signal database. Hourly cleanup removes new counts older than a day. Earlier five-minute summaries expire after seven days. Cloudflare handles traffic and retains separate recovery data.</p></section>`;
  } else content=heading('404','Page unavailable')+button('/','Back home');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${site.name} · ${home?site.vertical:path.split('/')[1]}</title><link rel="icon" href="/icon.svg"><style>${css}</style></head>
    <body class="${fin?'fin':'care'}"><div class="notice">${link('/privacy','Development simulation · Fictional company and data '+arrow)}</div>
    <header>${brand}<nav>${nav}</nav>${button('/workspace','Open demo')}</header>
    <main class="${home?'home':'inner'}">${content}</main>
    <footer>${brand}<div>${nav}${link('/privacy','Research notice')}</div></footer></body></html>`;
}
