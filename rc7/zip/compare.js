// Only names and offsets from a local archive listing participate in the audit.
(function () {
  'use strict';
  const audit = typeof module === 'object' ? require('../audit.js') : window.PairAudit;
  // Lowercasing alone keeps final sigma distinct on some names. Treat both
  // Greek sigma forms as possible collisions, never as exact matches.
  const fold = name => name.normalize('NFC').toLowerCase().replace(/ς/g,'σ').normalize('NFC');
  function parse(name) {
    const match = /^takeout-(\d{8}T\d{6}Z)-(?:([0-9]{1,6})-)?([0-9]{1,6})\.zip$/i.exec(name);
    if (!match || !Number(match[3]) || Number(match[2]) === 0) return null;
    return {stamp:match[1].toUpperCase(),series:match[2] ? Number(match[2]) : 0,part:Number(match[3])};
  }
  function selection(names) {
    const files=names.map(parse), known=files.filter(Boolean);
    const series=new Map(), gaps=[];
    let state=known.length===files.length ? 'same' : 'confirm';
    for (const f of known) {
      if (!series.has(f.series)) series.set(f.series,new Set());
      const parts=series.get(f.series);
      if (parts.has(f.part)) state='duplicate';
      parts.add(f.part);
    }
    if (new Set(names.map(fold)).size<names.length) state='duplicate';
    if (new Set(known.map(f=>f.stamp)).size>1) state='separate';
    for (const id of [...series.keys()].sort((a,b)=>a-b)) {
      let prev=0;
      for (const current of [...series.get(id)].sort((a,b)=>a-b)) {
        if (current>prev+1) gaps.push({series:id,start:prev+1,end:current-1});
        prev=current;
      }
    }
    return {state,files,gaps,seriesCount:series.size,unknown:known.length!==files.length};
  }

  // Keep all entries from one directory in the same batch. The global map
  // remains available for warnings about related paths in other albums.
  function bucket(path) {
    let n=0;
    const end=path.lastIndexOf('/');
    for(let j=0;j<end;j++) n=(Math.imul(n,31)+path.charCodeAt(j))|0;
    return n & 63;
  }
  function* steps(groups,names,consume=false) {
    const plan=selection(names||[]);
    if (names && (groups.length!==names.length || !['same','confirm'].includes(plan.state))) throw Error('Incompatible selection');
    const locations=new Map(), first=new Map(), variants=new Map();
    const batches=Array.from({length:64},()=>[]);
    const repeated={media:[],json:[]}, within=new Set();
    let visited=0;
    for (let i=0;i<groups.length;i++) {
      const members=groups[i];
      members.forEach(({path,size,ordinal,crc32},j) => {
        if (!locations.has(path)) {
          locations.set(path,[]);
          batches[bucket(path)].push(path);
        }
        locations.get(path).push({part:i+1,position:ordinal||j+1,size,crc32});
        const key=fold(path);
        if (!first.has(key)) first.set(key,path);
        if (first.get(key)!==path) {
          if (!variants.has(key)) variants.set(key,new Set([first.get(key)]));
          variants.get(key).add(path);
        }
      });
      visited+=members.length;
      if(consume)groups[i]=null;
      yield {stage:'indexing',done:i+1,total:groups.length};
    }
    first.clear();
    // Some target volumes treat case and NFC variants as the same path.
    // Preserve exact names and exact-repeat counts even for orphan JSON.
    const variantPaths=[];
    for(const group of variants.values()){
      const byPart=new Map(), collisions=new Set();
      for(const path of group){
        if(!audit.isMedia(path)&&!/[.]json$/i.test(path))continue;
        for(const {part} of locations.get(path)){
          if(!byPart.has(part))byPart.set(part,path);
          const other=byPart.get(part);
          if(other!==path){collisions.add(other);collisions.add(path);}
        }
      }
      for(const path of collisions)variantPaths.push(path);
    }
    for(const [path,copies] of locations){
      if(copies.length<2)continue;
      if(audit.isMedia(path))repeated.media.push(path);
      else if(/\.json$/i.test(path))repeated.json.push(path);
      else continue;
      // Members are indexed in archive order, so copies in one ZIP are adjacent.
      if(copies.some((loc,i)=>i>0 && copies[i-1].part===loc.part))within.add(path);
    }
    repeated.media.sort();repeated.json.sort();
    const counts={hold:0,split:0,unmatched:0,local:0};
    const rows=[];
    let done=0;
    for (const batch of batches) {
     if(!batch.length)continue;
     for (const {path,candidates,kind,shared,nearby} of audit.audit(batch,locations).rows) {
      const hits=candidates.map(c=>c.path);
      const all=[path,...hits], related=new Set(nearby), reasons=[];
      const found=new Set(), parts=new Set();
      let zero=false, spelling=false, unknown=false;
      for (const name of all) {
        const aliases=variants.get(fold(name));
        if (aliases) {
          spelling=true;
          for (const other of aliases) if (!all.includes(other)) related.add(other);
        }
        for (const loc of locations.get(name)) {
          if (loc.size===0) zero=true;
          const f=plan.files[loc.part-1];
          if (f) found.add(f.series);
          else if (names) unknown=true;
          parts.add(loc.part);
        }
      }
      const cannotLink=found.size>1 || (unknown && parts.size>1);
      if (cannotLink) {
        reasons.push(found.size>1?'cross':'unverified');
        for(const name of hits) related.add(name);
      }
      if (zero) reasons.push('zero');
      if (all.some(k=>locations.get(k).length>1)) reasons.push('copies');
      if (spelling) reasons.push('spelling');
      if (nearby.length) reasons.push('nearby');
      if (shared) reasons.push('shared');
      if (hits.length>1) reasons.push('many');
      if (kind==='hint') reasons.push('weak');
      const targets=cannotLink ? [] : hits;
      const status=reasons.length ? 'hold' : !targets.length ? 'unmatched'
        : locations.get(path)[0].part===locations.get(targets[0])[0].part ? 'local' : 'split';
      counts[status]++;
      rows.push({path,targets,related:[...related].sort(),reasons,status});
     }
     done+=batch.length;batch.length=0;
     yield {stage:'linking',done,total:locations.size};
    }
    const order={hold:0,split:1,unmatched:2,local:3};
    rows.sort((a,b)=>order[a.status]-order[b.status] || (a.path<b.path?-1:a.path>b.path?1:0));
    return {rows,counts,locations,plan,repeated,within,variantPaths,visited};
  }
  function compare(groups,names) {
    const work=steps(groups,names);
    let state;
    do {state=work.next();} while (!state.done);
    return state.value;
  }
  // Extraction applies to whole ZIPs. A filtered row must never tell the user
  // to unpack a selection that has an internal collision elsewhere.
  function copyWarning(report,paths,fallback){
    if(paths.some(path=>report.within.has(path)))return 'inside';
    if(report.within.size)return 'mixed';
    return report.variantPaths.length?'variantRisk':fallback;
  }
  const api={fold,copyWarning,grouping:names=>selection(names).state,selection,compare,steps};
  if(typeof module==='object')module.exports=api;
  else window.SourceMapAudit=api;
})();
