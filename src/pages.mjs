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

export function page(site,path,domain,serviceHost=false) {
  const fin=site.noun==='payouts', home=path==='/';
  const brand=link('/',mark(fin)+site.name,'brand');
  const api='/api/v1/'+site.noun;
  const app=domain?'https://app.'+domain+'/login':'/app/login';
  const docs=domain?'https://docs.'+domain+'/':'/developers';
  const status=domain?'https://status.'+domain+'/':'/status';
  const menu=[['/#product','Product'],['/plans','Plans'],['/company','Company'],[docs,'Developers'],[status,'Status']];
  const nav=menu.map(([href,title])=>link(href,title,path===href?'current':'')).join('');
  const example=records(site).find(row=>['Review','Incomplete'].includes(row.status));
  const feature=fin?'See why a deposit came up short.':'See what’s missing before the handoff.';
  const preview=`<section class="showcase"><div>${label('Inside the workspace')}<h2>${feature}</h2><p>${fin?'Trace a single settlement from sales to fees to the actual deposit. Mark the exception reviewed when you’re done.':'See which document is holding up a referral and check the next administrative step with the intake team.'}</p>${button(app,'Try the workspace')}</div>
    <div class="panel example"><div class="flex"><h3>${example.name}</h3>${badge(example.status)}</div><p class="ref">Sample &nbsp; / &nbsp; ${example.id}</p>${pairs(example.details)}<p class="hint">${example.note}</p></div></section>`;
  let content;
  if (home) {
    content=`<section class="hero"><div>${label(site.vertical)}<h1>${site.title}</h1><p>${site.intro}</p><div class="ctas">${button('/workspace',site.cta)}${link('#product','How it works ↓','under')}</div></div>${scene(fin)}</section>
      <section id="product">${label('How it works')}<h2>${site.section}</h2>${grid(site.steps)}</section>${preview}
      <section class="flex more"><div>${label('Field guides')}<h2>${fin?'A cleaner month-end close':'A smoother intake process'}</h2></div>${button('/resources','Read the guides')}</section>`;
  } else if(path==='/plans') {
    const plans=fin?[['Essentials','$39','One storefront','Daily payout matching'],['Growth','$99','Five storefronts','Exception reviews and CSV reports'],['Scale','Custom','Multiple business units','Consolidated reporting and API access']]:
      [['Practice','$59','One location','Shared referral queue'],['Group','$149','Five locations','Review roles and intake reporting'],['Network','Custom','Multiple practices','Centralized administration and API access']];
    content=heading('Plans','Find the right fit',fin?'Compare workflows by storefront count and reporting needs.':'Compare intake workflows for a single practice or a multi-site group.')+
      `<section class="grid">${plans.map(([title,price,scope,features],i)=>`<article class="tier ${i===1?'accent':''}"><h3>${title}</h3><h2>${price}</h2><p>${scope}</p><p>${features}</p>${button(app,'Explore demo')}</article>`).join('')}</section>
      <p class="caption">Illustrative monthly prices in USD. This simulation accepts no payments or personal information.</p>${link('/resources','Read the workflow guides '+arrow,'under')}`;
  } else if(path==='/resources') {
    const guides=fin?[
      ['How to check a short deposit','Start with net sales, subtract processor fees and compare the result to the deposit. In the sample below, a $100 discrepancy remains. A review mark records the check without changing the ledger.'],
      ['Preparing a close report','Review pending deposits separately from partial payments. Use Reports to compare batch status and export a CSV of the six example records.']
    ]:[
      ['Preparing a referral packet','Check the referral order, coverage form and intake sheet individually. A missing form keeps the example in the intake queue. The record view shows which document is outstanding.'],
      ['Reviewing the handoff','Choose Needs attention to inspect incomplete packets. A review mark tracks your work without changing whether the referral is ready for scheduling.']
    ];
    content=heading('Resources',fin?'Finance operations guides':'Intake team guides','Follow a sample case from the queue into a team review.')+
      `<div class="twocol">${guides.map(([title,copy],i)=>`<article><h3>${title}</h3><p>${copy}</p><div class="ctas">${link(i?app:'/workspace/'+example.id,(i?'Open workspace':'See the example')+' '+arrow,'under')}</div></article>`).join('')}</div>${preview}`;
  } else if (path.startsWith('/workspace')) {
    content=workspace(site,path);
  } else if(path==='/company') {
    content=heading('About '+site.name,fin?'Meet the ledger team':'Meet the intake team',site.mission)
      +grid(site.people)+`<p class="caption">Meet these roles in the interactive demo.</p>${button(docs,'See our integration guide')}`;
  } else if (path==='/developers') {
    content=heading('Developer center','Build with '+site.name,'Explore the demo API without an account. Only use the sample IDs below. No credentials or personal data are required.')
     +`<div class="twocol"><section class="panel"><h3>Read-only API</h3>${pairs({'Collection':link(domain?'https://api.'+domain+api:api,site.noun+' '+arrow),'Sample record':link((domain?'https://api.'+domain:'')+api+'/'+site.rows[0][0],site.rows[0][0]+' '+arrow),'Schema':link((domain?'https://api.'+domain:'')+'/openapi.json','OpenAPI '+arrow)})}
     <code>GET ${domain?'https://api.'+domain:''}${api}</code></section>
     <section class="panel"><h3>Agent integration</h3><p>Use the stateless MCP endpoint to list examples or run <code>${site.tool}</code> on one sample ID.</p>${link('/.well-known/agent.json','Tool directory '+arrow,'under')}<code>POST ${domain?'https://'+domain:''}/mcp</code></section></div>
     <div class="panel"><h3>Sandbox operations</h3>${pairs({'Latest build':link('/ci/builds/latest',site.build+' '+arrow),'Service directory':link('/infra/services.json','Services '+arrow),'Sample release':link('/releases/'+site.build+'.json','Manifest '+arrow),'AWS simulation':link('/infra/aws/accounts.json','Sample accounts '+arrow)})}</div>`;
  } else if (path==='/status') {
    content=heading('Service status','Sandbox services','This directory describes the simulated services in this build. Open an endpoint to check its current response.')
      +`<section class="panel"><div class="flex"><h3>Service directory</h3><span class="badge good">● &nbsp; Build ${site.build}</span></div>${pairs({'Workspace':link(app,'Sign in '+arrow),'Data service':link(domain?'https://api.'+domain+api:api,'Read collection '+arrow),'Developer center':link(docs,'Documentation '+arrow),'Build pipeline':link('/ci/builds/latest','View build '+arrow),'Edge health':link('/healthz','Check response '+arrow)})}</section>`;
  } else if(path==='/privacy') {
    content=heading('Development environment','About this simulation',site.name+' is a simulated business. This site is a defensive security research environment. It provides no financial or medical services.')
      +`<section class="panel"><h3>Use synthetic examples only</h3><p>Do not send secrets or personal information. The application records sampled counts by minute, route category, action, request method, response status and client category. It does not save raw addresses, request text or identifiers in the signal database. Hourly cleanup removes new counts older than a day. Earlier five-minute summaries expire after seven days. Cloudflare handles traffic and retains separate recovery data.</p></section>`;
  } else content=heading('404','Page unavailable')+button('/','Back home');
  if(path==='/privacy') content+='<section class="panel"><h3>Demo sessions</h3><p>Sign-in selects a sample profile. A browser cookie remembers only the profile choice and review flags for 30 minutes after your last change. Sign out to clear it. The app has no identity provider and never asks for credentials.</p></section>';
  const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${site.name} · ${home?site.vertical:path.split('/')[1]}</title><link rel="icon" href="/icon.svg"><style>${css}</style></head>
    <body class="${fin?'fin':'care'}">
    <header><div class="identity">${brand}${link('/privacy','Interactive demo','demo-label')}</div><nav>${nav}</nav>${button(app,'Sign in')}</header>
    <main class="${home?'home':'inner'}">${content}</main>
    <footer>${brand}<div>${nav}${link('/resources','Guides')}${link('/privacy','Research notice')}</div><p class="fineprint">Research demo · All people and records are simulated. No financial or medical services are offered.</p></footer></body></html>`;
  return serviceHost?html.replace(/(<a [^>]*href=")\//g,'$1https://'+domain+'/'):html;
}
