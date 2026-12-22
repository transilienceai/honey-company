// Build a local edition from plain data. Profile keys and service contracts stay fixed.
import {companies} from '../src/companies.mjs';

const lengths={name:26,title:64,intro:180,mission:180,vertical:42,section:64};
function checkText(value,key,max){
  const label=key==='name'||key==='team';
  const pattern=label?/^[A-Za-z]+(?:[ -][A-Za-z]+)*$/:/^[A-Za-z][A-Za-z ,.!?-]*$/;
  if(typeof value!=='string'||value.length<3||value.length>max||value.trim()!==value||
     !pattern.test(value)||/\.[a-z]/i.test(value)) throw Error('Invalid plain text for '+key);
  return value;
}

export function createEdition(brief){
  if(!brief||Array.isArray(brief)||typeof brief!=='object'||!Object.keys(brief).length)
    throw Error('Provide a finance or health profile');
  const result=structuredClone(companies);
  for(const [key,profile] of Object.entries(brief)){
    if(!Object.hasOwn(companies,key)||!profile||typeof profile!=='object'||Array.isArray(profile))
      throw Error('Expected a finance or health profile');
    const site=result[key];
    for(const field of Object.keys(profile)){
      if(field==='team'){
        const names=profile.team;
        if(!Array.isArray(names)||names.length!==3||new Set(names).size!==3)
          throw Error('Provide three different invented names');
        site.people=names.map((value,i)=>[checkText(value,'team',28),site.people[i][1]]);
      }else if(Object.hasOwn(lengths,field)){
        site[field]=checkText(profile[field],field,lengths[field]);
      }else throw Error('Unknown profile field');
    }
    if(!Object.hasOwn(profile,'name')) throw Error('Choose an invented name');
  }
  const labels=Object.values(result).map(s=>s.name.toLowerCase());
  if(labels[0].includes(labels[1])||labels[1].includes(labels[0])) throw Error('Use distinct brands');
  return result;
}

export function renderEdition(file,text,edition){
  if(file==='src/companies.mjs'){
    // Serialize data only. Keep the reviewed calculation and record functions verbatim.
    const boundary=text.indexOf('\nconst money =');
    if(!text.startsWith('export const companies =')||boundary<0) throw Error('Check the profile module structure');
    return 'export const companies = '+JSON.stringify(edition,null,2)+';\n'+text.slice(boundary);
  }
  // Restrict replacements to label slots, even when a brand is a common word.
  for(const [key,site] of Object.entries(companies)){
    const brand=edition[key].name;
    if(file==='ops/dashboard.html'){
      text=text.replace(`value="${key}">${site.name}</option>`,`value="${key}">${brand}</option>`)
        .replace(`${key}:['${site.name}',`,`${key}:['${brand}',`);
    }
    if(file==='README.md'){
      const column=key==='finance'?'Reconcile retail payouts':'Review referral paperwork';
      text=text.replace(`| ${site.name} | ${column}`,`| ${brand} | ${column}`);
    }
  }
  return text;
}
