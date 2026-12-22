import {records} from './companies.mjs';
import {mark,scene} from './art.mjs';
import {css} from './styles.mjs';

// This is a persona switch for public samples. It never authorizes access to private data.
const theme=`
body{background:#f5f6f6}.care{background:#f5f8f4}
form{margin:0}button{font:inherit;cursor:pointer;border:0}button:focus-visible{outline:3px solid var(--pop);outline-offset:4px}
.login{max-width:1200px;display:grid;grid-template-columns:1fr 1fr;gap:8%;align-items:center;padding:5vh 0 7vh;min-height:calc(100svh - 116px)}
.login h1{font-size:clamp(40px,4vw,60px);margin:16px 0}.login p,.quiet{color:var(--sub);font-size:15px;line-height:1.6}
.person{display:flex;align-items:center;gap:14px;width:100%;border:1px solid var(--line);border-radius:var(--rad);text-align:left;color:var(--ink);padding:18px;margin-top:14px;background:#fff}
.person:hover{border-color:var(--pop);box-shadow:0 3px 15px #192c3910}
.person:last-child strong{display:block}.person span:last-child{margin-left:auto}.person small{font-size:14px;letter-spacing:0;text-transform:none;font-weight:400;color:var(--sub)}
.avatar{flex-shrink:0;display:grid;place-items:center;width:43px;height:43px;background:var(--tint);border-radius:50%;font-weight:650;font-size:14px}
.login form+form .avatar{background:#e6edf5}
.login .scene,.care .login .scene{border-radius:var(--rad) var(--rad) 0 0}
.artnote{padding:24px 28px;background:var(--ink);color:white;border-radius:0 0 var(--rad) var(--rad);font-size:21px;letter-spacing:-.5px}
.login .fine{margin-top:20px;font-size:13px}.signed{display:flex;align-items:center;gap:14px}.signed button,.plain{background:none;color:var(--sub);font-size:14px;text-decoration:underline;text-underline-offset:4px}
.signed .avatar{height:34px;width:34px}.signed b{font-size:14px}
.app{padding:42px 0 36px}.app h1{font-size:clamp(34px,4vw,52px);margin:9px 0 12px}.app h2{font-size:28px;margin:0 0 12px}.app .flex{gap:16px;flex-wrap:wrap}
.app .tabs{flex-wrap:wrap;gap:0 25px;margin-top:16px}
.app .btn{font-size:14px;padding:12px 17px;margin:0}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:24px 0 20px}
.stat{background:white;padding:20px 24px;border:1px solid var(--line);border-radius:var(--rad)}
.stat b{font-size:32px;display:block;font-weight:550;letter-spacing:-1.1px}
.stat:first-child{background:var(--ink);color:white}.stat:first-child .quiet{color:#e1ebe9}
.mix{display:flex;gap:4px;margin-top:10px}.mix i{height:6px;flex:1;border-radius:3px;background:#ffffff40}.mix .ok{background:#ff9b63}.care .mix .ok{background:#bbde91}
.done{font-size:12px;font-weight:500;color:#186040;margin-left:8px}
.app .panel{margin-top:16px;background:white}.app .panel.accent{background:var(--tint)}.app .panel form{margin-top:22px}
.app .back{margin:0 0 26px}.app .caption{max-width:none}.app .row{font-size:15px}.app .tabs a{font-size:14px;font-weight:550}
.empty{text-align:center;padding:46px 20px}.empty a{display:block;margin:12px 0;text-decoration:underline}
@media(max-width:800px){.login{display:flex;flex-direction:column;gap:32px;min-height:0}.login>div{width:100%}.login .scene{max-height:260px;object-fit:cover}.artnote{font-size:18px}.app{padding-top:28px}.signed b{display:none}.stats{gap:8px}.stat{padding:13px}.stat b{font-size:26px}.stat .quiet{font-size:12px}.signed{gap:5px}.app .tabs{gap:0 16px}}
@media(max-width:520px){.signed .avatar{display:none}.stat{padding:10px}.stat b{font-size:22px}.app .row{font-size:14px}.app .tabs a{font-size:13px}.app .tabs{gap:0 10px}.app .row .done{margin-left:3px}.person{padding:14px}}
`;

const initials=person=>person.split(' ').map(p=>p[0]).join('').slice(0,2);
const form=(target,label,cls='btn')=>`<form method="post" action="${target}"><button type="submit" class="${cls}">${label}</button></form>`;
const ok=row=>['Matched','Ready'].includes(row.status);
const result=(action,body,status=200,extra={},type='text/html')=>({surface:'app',action,body,status,extra,type});
const redirect=(action,location,cookie)=>result(action,null,303,{Location:location,...(cookie?{'Set-Cookie':cookie}:{})});
const reject=(status=404)=>result('denied',status===404?'Page unavailable':'Request declined',status,{},'text/plain');

export function application(req,site,domain){
  const url=new URL(req.url);
  const finance=site.noun==='payouts';
  const prefix=domain?'':'/app';
  const path=url.pathname.slice(prefix.length)||'/';
  const home=domain?'https://'+domain:'';
  const actors=[site.people[0],site.people[2]];
  const rows=records(site);
  const cookieName=(url.protocol==='https:'?'__Host-':'')+'demo_'+site.noun;
  const cookie=(value,seconds=1800)=>cookieName+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+seconds+(url.protocol==='https:'?'; Secure':'');
  const state=(req.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  const parsed=/^([01])-([0-9]{1,2})$/.exec(state||'');
  const signed=parsed && Number(parsed[2])<64;
  const actor=signed?Number(parsed[1]):null;
  const mask=signed?Number(parsed[2]):0;
  const reviewed=i=>Boolean(mask & (1<<i));
  const location=key=>prefix+'/'+key;
  const urlFor=row=>location('records/'+row.id);
  const dashboard=location('dashboard'),login=location('login');
  if(req.method==='POST'){
    // Browser submits empty forms only. Credentials, request text and arbitrary return URLs have no role here.
    if(req.headers.get('Origin')!==url.origin || url.search) return reject(403);
    if(req.headers.get('Content-Type')?.split(';')[0]!=='application/x-www-form-urlencoded' ||
       (req.body!==null&&req.headers.get('Content-Length')!=='0')) return reject(415);
    if(path==='/logout') return redirect('sign-out',login,cookie('',0));
    if(path==='/session/0'||path==='/session/1') return redirect('sign-in',dashboard,cookie(path.at(-1)+'-0'));
    const index=rows.findIndex(row=>path==='/review/'+row.id);
    if(index<0) return reject(405);
    if(!signed) return reject(403);
    return redirect('review',urlFor(rows[index]),cookie(actor+'-'+(mask^(1<<index))));
  }
  if(!['GET','HEAD'].includes(req.method)) return reject(405);
  if(path==='/') return redirect('entry',signed?dashboard:login);
  if(path==='/login'&&signed) return redirect('entry',dashboard);
  const active=rows.findIndex(row=>urlFor(row)===url.pathname);
  if(active<0&&!['/login','/dashboard','/attention','/reviewed','/reports','/export.csv'].includes(path)) return reject();
  if(!signed&&path!=='/login') return redirect('gate',login);
  const badge=row=>`<span class="badge ${ok(row)?'good':''}">${row.status}</span>`;
  const org=finance?'North Quay Retail':'Meadow Ridge Clinics';
  const document=(action,title,content)=>result(action,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · ${site.name}</title><link rel="icon" href="/icon.svg"><style>${css}${theme}</style></head>
    <body class="${finance?'fin':'care'}"><div class="notice"><a href="${home}/privacy">Demo profiles · Sample data ↗</a></div><header><a href="${home}/" class="brand">${mark(finance)}${site.name}</a>
    ${signed?`<div class="signed"><span class="avatar">${initials(actors[actor][0])}</span><b>${actors[actor][0]}</b>${form(location('logout'),'Sign out','plain')}</div>`:`<a class="plain" href="${home}/">Back to website</a>`}</header>${content}</body></html>`);
  if(!signed) return document('login','Sign in',`<main class="login"><div><div class="eyebrow">${org}</div><h1>Sign in to ${site.name}</h1><p>Choose a demo profile to open the ${site.label.toLowerCase()}. No password or personal information is needed.</p>
    ${actors.map(([name,role],i)=>form(location('session/'+i),`<span class="avatar">${initials(name)}</span><span><strong>${name}</strong><small>${role}</small></span><span aria-hidden="true">→</span>`,'person')).join('')}
    <p class="fine">Review marks stay in this browser for 30 minutes after your last change. Signing out clears them.</p></div><div>${scene(finance)}<div class="artnote">${finance?'Pick up where your last payout left off.':'One place for every referral handoff.'}</div></div></main>`);
  if(path==='/export.csv'){
    const csv=fields=>fields.map(value=>'"'+String(value).replaceAll('"','""')+'"').join(',');
    const body=[csv(['Sample ID',...site.columns,'Reviewed']),...rows.map((r,i)=>csv([r.id,r.name,...r.fields,r.status,reviewed(i)?'Yes':'No']))].join('\r\n')+'\r\n';
    return result('export',body,200,{'Content-Disposition':'attachment; filename="sample-'+site.noun+'.csv"'},'text/csv');
  }
  if(active>=0){
    const row=rows[active],next=rows.find((r,i)=>!ok(r)&&!reviewed(i)&&i!==active);
    return document('detail',row.name,`<main class="app"><a class="back" href="${dashboard}">← ${site.label}</a><div class="eyebrow">${row.id}</div><div class="flex"><h1>${row.name}</h1>${badge(row)}</div>
      <section class="twocol"><article class="panel"><h2>${finance?'Settlement breakdown':'Intake checklist'}</h2><dl>${Object.entries(row.details).map(([label,value])=>`<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl></article>
      <article class="panel accent"><h2>${reviewed(active)?'Review complete':site.assistant}</h2><p>${row.note}</p>${form(location('review/'+row.id),reviewed(active)?'Undo review':'Mark as reviewed')}<p class="fine quiet">This changes your demo view only.</p></article></section>
      ${next?`<a class="under" href="${urlFor(next)}">Next exception · ${next.name} →</a>`:''}</main>`);
  }
  const pending=rows.filter((r,i)=>!ok(r)&&!reviewed(i));
  const completed=rows.filter((_,i)=>reviewed(i));
  const focus=path==='/reports';
  const visible=path==='/attention'?pending:path==='/reviewed'?completed:rows;
  const tabs=[['dashboard','All',rows.length],['attention','Needs attention',pending.length],['reviewed','Reviewed',completed.length],['reports','Reports',null]];
  const ready=rows.filter(ok).length;
  const chart=rows.map(row=>`<i class="${ok(row)?'ok':''}"></i>`).join('');
  const summary=`<div class="stats"><div class="stat"><span class="quiet">${finance?'Matched':'Ready'}</span><b>${ready} / ${rows.length}</b><div class="mix">${chart}</div></div><div class="stat"><span class="quiet">Unreviewed flags</span><b>${pending.length}</b></div><div class="stat"><span class="quiet">Reviewed</span><b>${completed.length}</b></div></div>`;
  const table=`<div class="ledger"><div class="row columns">${site.columns.map(x=>`<span>${x}</span>`).join('')}<span></span></div>${visible.map(r=>`<a class="row" href="${urlFor(r)}"><div><strong>${r.name}</strong>${reviewed(rows.indexOf(r))?'<span class="done">✓ Reviewed</span>':''}<small>${r.id}</small></div><span>${r.fields[0]}</span><span>${r.fields[1]}</span><div>${badge(r)}</div><span>→</span></a>`).join('')||`<div class="empty">${path==='/reviewed'?'No reviews yet. Open a record to get started.':'All flagged records have been reviewed.'}<a href="${dashboard}">Show all records</a></div>`}</div>`;
  const reports=`<section class="twocol"><article class="panel"><h2>${finance?'Settlement status':'Packet status'}</h2><dl>${[...new Set(rows.map(r=>r.status))].map(s=>`<div><dt>${s}</dt><dd>${rows.filter(r=>r.status===s).length}</dd></div>`).join('')}</dl></article><article class="panel"><h2>Review history</h2><p class="quiet">${completed.length} of ${rows.length} reviewed in this browser. Your CSV includes all six sample records and their review marks.</p><a class="under" href="${location('export.csv')}">Download sample CSV ↓</a></article></section>`;
  return document(focus?'reports':'queue',site.label,`<main class="app"><div class="eyebrow">${org}</div><div class="flex"><h1>${focus?'Reports':site.label}</h1><a class="btn" href="${location('export.csv')}">Export CSV ↓</a></div>
    <p class="quiet">${finance?'Reconcile deposits across your storefronts.':'Review referral packets before the scheduling handoff.'}</p>${summary}<div class="tabs">${tabs.map(([key,title,n])=>`<a class="${path==='/'+key?'selected':''}" href="${location(key)}">${title}${n===null?'':' · '+n}</a>`).join('')}</div>${focus?reports:table}
    <span class="caption">${site.name} · Training workspace · No live ${finance?'funds':'patient information'}</span></main>`);
}
