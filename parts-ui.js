'use strict';
(() => {
  const pageSize=24;
  const sections=['repeated','risks','across'];
  const visible={repeated:pageSize,risks:pageSize,across:pageSize};
  let groups=[], demo=false, comparison=null, notice='';

  const sizes=by('sizes');
  sizes.checked=false;

  function activate(parts) {
    by('oneView').hidden=parts;
    by('parts').hidden=!parts;
    by('oneMode').setAttribute('aria-pressed',String(!parts));
    by('partsMode').setAttribute('aria-pressed',String(parts));
  }

  function quantity(n,unit){
    if(lang==='ko')return (unit==='part'?'폴더 ':'파일 ')+n+'개';
    return n+' '+(unit==='part'?'folder':'file')+(n===1?'':'s');
  }

  function renderRows(){
    const fold=value=>value.normalize('NFC').toLowerCase().normalize('NFC');
    const query=fold(by('partQuery').value), t=words();
    for(const key of sections){
      const box=by(key), list=box.querySelector('div'), more=box.querySelector('button');
      list.replaceChildren();
      if(!comparison)continue;
      const rows=comparison[key];
      if(key==='risks')box.hidden=!rows.length;
      const selected=query?rows.filter(row=>{
        if(key==='risks')return row.variants.some(v=>fold(v.path).includes(query));
        if(key==='repeated')return fold(row.path).includes(query);
        return fold(row.photo).includes(query)||fold(row.json).includes(query);
      }):rows;
      box.querySelector('h2').textContent=t[key]+' · '+selected.length+(query?' / '+rows.length:'');
      if(!selected.length) list.append(node('small',query?t.none:t.noHits));
      for(const row of selected.slice(0,visible[key])){
        const cell=node('div','','entry');
        if(key==='risks'){
          const reason=[row.casing && t.casing,row.unicode && t.unicode].filter(Boolean);
          cell.append(node('small',reason.join(' · '),'conflict'));
          for(const v of row.variants){
            cell.append(node('small',v.roots.map(i=>'#'+(i+1)).join(' · ')),node('code',v.path));
          }
        }else if(key==='repeated'){
          if(row.sizeStatus)cell.append(node('small',t[row.sizeStatus],row.sizeStatus==='different'?'conflict':'unverified'));
          cell.append(node('small',row.roots.map(i=>'#'+(i+1)).join(' · ')),node('code',row.path));
        }else{
          cell.append(node('small','#'+(row.from+1)+' → #'+(row.to+1)+' · '+t[row.rule]),
                      node('code',row.photo),node('code',row.json));
          if(row.alternatives)cell.append(node('small',t.moreJson,'conflict'));
          if(row.shared)cell.append(node('small',t.moreMedia,'conflict'));
        }
        list.append(cell);
      }
      more.hidden=visible[key]>=selected.length;
    }
  }

  function renderParts(){
    const t=words(), roots=by('roots');
    roots.replaceChildren();
    sizes.disabled=groups.length>0 && !demo;
    by('sizeHint').textContent=sizes.disabled?t.sizeLocked:t.sizeHint;
    const totals=by('sizeTotals');
    totals.hidden=!comparison?.sizeCheck;
    totals.textContent='';
    if(comparison?.sizeCheck){
      const {differentSizes,unknownSizes}=PairAudit.partsSummary(comparison);
      totals.textContent=t.different+' '+differentSizes+' · '+t.unknown+' '+unknownSizes;
    }
    by('partQuery').placeholder=t.query;
    by('partQuery').setAttribute('aria-label',t.query);
    by('partDemo').hidden=groups.length>0;
    by('clearParts').hidden=groups.length===0;
    by('partSave').hidden=!comparison;
    by('partReport').hidden=!comparison;
    const riskCount=comparison?.risks.length||0;
    by('riskJump').hidden=!riskCount;
    by('riskJump').textContent=riskCount?t.risks+' · '+riskCount+' ↓':'';
    if(!('webkitdirectory' in by('partFolder'))){
      by('addPart').disabled=true;
      by('addPart').textContent=t.unsupported;
    }
    groups.forEach(({name,paths},i)=>{
      const item=node('div','','root'),description=node('div','');
      const remove=node('button',t.remove);
      remove.setAttribute('aria-label',t.remove+' #'+(i+1));
      remove.onclick=()=>{
        groups.splice(i,1);
        if(!groups.length)demo=false;
        refresh();
        by('addPart').focus();
      };
      description.append(node('bdi',name),node('small',quantity(paths.length,'file')));
      item.append(node('span',String(i+1),'badge'),description,remove);
      roots.append(item);
    });
    const summary=comparison
      ?quantity(comparison.parts,'part')+' · '+quantity(comparison.files,'file')
      :groups.length?t.addAnother:t.addTwo;
    by('partStatus').textContent=(demo?t.sample+' · ':'')+(notice?t[notice]+' · '+summary:summary);
    renderRows();
  }

  function refresh(){
    notice='';
    const lengths=sizes.checked?groups.map(g=>g.lengths):undefined;
    comparison=groups.length>=2?PairAudit.compareParts(groups.map(g=>g.paths),lengths,groups.map(g=>g.name)):null;
    by('depthWarning').hidden=!comparison?.possibleDepthMismatch;
    by('partQuery').value='';
    for(const key of sections)visible[key]=pageSize;
    renderParts();
  }

  by('oneMode').onclick=()=>activate(false);
  by('partsMode').onclick=()=>activate(true);
  by('language').addEventListener('click',renderParts);
  by('addPart').onclick=()=>by('partFolder').click();
  by('partFolder').onchange=e=>{
    const paths=[];
    // Keep no File references in the default mode. Look up metadata only for repeats.
    const files=sizes.checked?new Map():null;
    let name='';
    for(const file of e.target.files){
      const relative=file.webkitRelativePath;
      const slash=relative.indexOf('/');
      if(slash<1||slash===relative.length-1)continue;
      const root=relative.slice(0,slash);
      if(name && name!==root){
        e.target.value='';
        notice='multipleRoots';
        renderParts();
        return;
      }
      name=root;
      const path=relative.slice(slash+1);
      paths.push(path);
      if(files)files.set(path,file);
    }
    e.target.value='';
    if(!paths.length){notice='emptyPart';renderParts();return;}
    // A real selection always starts a fresh comparison after the fictional demo.
    if(demo){groups=[];demo=false;}
    const lengths=files?{get(path){
      try{return files.get(path)?.size;}catch{return undefined;}
    }}:undefined;
    groups.push({name,paths,lengths});
    refresh();
  };
  sizes.onchange=refresh;
  by('partDemo').onclick=()=>{
    demo=true;
    groups=[
      {name:'Takeout-001',lengths:new Map([['Trip/Sea.jpg',120],['Trip/Sea.jpg.json',44]]),paths:['Trip/Sea.jpg','Trip/Sea.jpg.json','Seoul/Spring(1).jpg','Seoul/Spring-edited(1).jpg','Trip/IMG.JPG']},
      {name:'Takeout-002',lengths:new Map([['Trip/Sea.jpg',135],['Trip/Sea.jpg.json',44]]),paths:['Trip/Sea.jpg','Trip/Sea.jpg.json','Seoul/Spring.jpg.supplemental-metadata(1).json','Trip/img.jpg']}
    ];
    refresh();
  };
  by('clearParts').onclick=()=>{groups=[];demo=false;sizes.checked=false;refresh();by('addPart').focus();};
  by('partSave').onclick=()=>{if(comparison)saveCounts(PairAudit.partsSummary(comparison));};
  by('riskJump').onclick=()=>{
    by('partQuery').value='';
    renderRows();
  };
  by('partQuery').oninput=()=>{for(const key of sections)visible[key]=pageSize;renderRows();};
  for(const key of sections){
    by(key).querySelector('button').onclick=()=>{visible[key]+=pageSize;renderRows();};
  }
  renderParts();
})();
