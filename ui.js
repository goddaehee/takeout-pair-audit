'use strict';
const by = id => document.getElementById(id);
const text = {
  en: {
    zipMode:'Check ZIPs', oneMode:'Check one folder', partsMode:'Compare archive parts',
    partTag:'Offline · No uploads', sizeLabel:'Compare file sizes for repeated paths',
    sizeHint:'Optional. By default, only names and paths are checked. Equal sizes do not prove identical contents.',
    sizeLocked:'Choose Start over to change this option. Equal sizes do not prove identical contents.',
    different:'Different sizes', unknown:'Contents unverified',
    depthWarning:'Some folders may start at different levels. Even zero matches can be misleading. Choose folders at the same level, each with Takeout directly inside.',
    partTitle:'Check before combining folders',
    partLead:'Extract each Takeout ZIP to its own folder. Add folders one at a time, starting at the same level in each archive.',
    addPart:'Add a folder', partNote:'The browser may say “Upload”. Nothing is uploaded. File contents are never read.',
    partGuide:'Keep your original ZIPs. A repeated path can mean an overwrite. A possible JSON match in another folder needs independent verification.',
    partLimits:'The browser cannot tell if you picked the same folder twice. Remove accidental repeats. Possible spelling collisions are separate from exact matches. Some filesystem rules may be missed. This check ignores empty folders and file-versus-directory conflicts. Candidates use the same media formats as the single-folder check. It cannot verify file contents, dates, or backup completeness.',
    remove:'Remove', more:'Show more',
    addTwo:'Choose two or more folders or try the sample.', addAnother:'Add another folder to compare.',
    multipleRoots:'Add one folder at a time. No files were added.',
    moreJson:'Check first · This file has other JSON candidates.',
    moreMedia:'Check first · Another media file also points to this JSON.',
    risks:'Names that may collide', casing:'Letter case', unicode:'Unicode spelling',
    risksExplain:'Some drives treat these paths as identical. Check each group before copying. Keep both versions until you compare their contents.',
    repeated:'Repeated paths', across:'Possible matches across folders',
    repeatExplain:'The same relative path appears in multiple folders. These files could have different contents.',
    acrossExplain:'A media file and JSON in separate folders have compatible names. Paths that occur in multiple folders are excluded. A photo may have several candidates.',
    emptyPart:'No files to compare. Choose an extracted folder with files.', noHits:'None found in this selection.',
    tag:'Offline · File names only', headline:'Which photos might get the wrong date?',
    lead:'Before importing your Google Photos Takeout, check which photos and videos have competing metadata files or no clear match.',
    pick:'Choose extracted folder', demo:'Try a sample', privacy:'No file contents read. No uploads. No changes to your photos.',
    example:'Two albums, one file name', exampleHint:'Example of a risky match',
    reason:'Removing “-edited” from the entire path can point to another album. We show that risk separately.',
    help:'What do the results mean?', steps:'Select an extracted folder. For separate ZIPs, choose Compare archive parts before combining them. Your browser may call this an upload, but this local page sends nothing. Choose a category and expand a file to inspect its possible JSON metadata files. Keep your originals until you verify dates and locations independently.',
    limits:'A single candidate can still be wrong. A missing candidate may be a shortened name or a file outside your selection. This tool cannot verify metadata, detect every naming scheme, or tell whether a backup is complete.',
    save:'Save counts only', reset:'Start over', all:'All files', query:'Filter by file or folder', prev:'Previous',next:'Next',
    warning:'Album risk overlaps other categories. Only selected folders are visible. Verify dates and locations before writing metadata.',
    local:'Local inspection · No network connection needed', total:'media files', sample:'Sample', empty:'No supported media found. Select an extracted folder, not a ZIP.',
    ambiguous:'Competing matches', album:'Album risk', missing:'No candidate', hint:'Weak clue', single:'One candidate',
    shared:'A candidate is shared with another file.', nearby:'Other folder · excluded', no:'No local candidate', here:'Same folder',
    clipped:'Shortened name', short:'Shortened suffix', stem:'Extension omitted', edited:'Edited variant', numbered:'Number moved', direct:'Full name', supplemental:'Supplemental',
    none:'No results for this filter.', unsupported:'This browser cannot select directories. Use a recent desktop browser or the CLI.'
  },
  ko: {
    zipMode:'ZIP 검사', oneMode:'한 폴더 검사', partsMode:'분할 폴더 비교',
    partTag:'오프라인 · 외부 전송 없음', sizeLabel:'같은 경로의 파일 크기도 비교',
    sizeHint:'기본은 이름과 경로만 확인해요. 크기가 같아도 내용은 다를 수 있어요.',
    sizeLocked:'옵션을 바꾸려면 다시 시작을 누르세요. 크기가 같아도 내용은 다를 수 있어요.',
    different:'크기 다름', unknown:'내용 미확인',
    depthWarning:'선택한 폴더의 깊이가 달라 같은 경로가 0건으로 보일 수 있어요. 각 폴더 바로 아래에 Takeout이 보이도록 다시 선택하세요.',
    partTitle:'폴더를 합치기 전에 확인하세요',
    partLead:'Takeout ZIP을 각각 다른 폴더에 풀어 주세요. 압축을 푼 위치를 기준으로 같은 깊이의 폴더를 하나씩 추가하세요.',
    addPart:'폴더 추가', partNote:'업로드 안내가 떠도 파일을 보내거나 내용을 읽지 않아요.',
    partGuide:'원본 ZIP을 보관하세요. 같은 경로에 있는 파일은 덮어쓸 수 있어요. 다른 폴더에서 찾은 JSON은 연결하기 전에 직접 확인하세요.',
    partLimits:'브라우저는 같은 폴더를 두 번 선택했는지 알 수 없어요. 실수로 중복 추가했다면 목록에서 지우세요. 표기가 달라 겹칠 수 있는 경로는 따로 표시해요. 저장 장치에 따라 일부 충돌을 놓칠 수도 있어요. 빈 폴더나 파일과 폴더 사이의 충돌은 검사하지 않아요. 사진 후보는 한 폴더 검사와 같은 형식을 지원해요. 파일 내용, 촬영 날짜, 백업의 완전성은 확인할 수 없어요.',
    remove:'목록에서 빼기', more:'더 보기',
    addTwo:'폴더를 두 개 이상 추가하거나 예시를 열어 보세요.', addAnother:'비교할 폴더를 하나 더 추가하세요.',
    multipleRoots:'여러 폴더가 한꺼번에 선택되어 추가하지 않았어요. 하나씩 추가해 주세요.',
    moreJson:'확인 필요 · 이 파일에 맞는 다른 JSON 후보도 있어요.',
    moreMedia:'확인 필요 · 다른 사진이나 영상도 이 JSON을 가리켜요.',
    risks:'저장할 때 겹칠 수 있는 이름', casing:'대소문자 차이', unicode:'유니코드 표기 차이',
    risksExplain:'저장 장치에 따라 이 경로들을 같은 이름으로 처리할 수 있어요. 복사하기 전에 각 묶음을 확인하고, 내용을 비교할 때까지 두 파일을 모두 보관하세요.',
    repeated:'같은 경로', across:'다른 폴더의 JSON 후보',
    repeatExplain:'여러 폴더에 같은 상대 경로가 있어요. 내용이 같은지는 알 수 없어요.',
    acrossExplain:'사진과 JSON이 서로 다른 폴더에 있지만 이름이 맞아요. 경로가 중복된 파일은 제외했어요. 사진 한 장에 후보가 여러 개일 수 있어요.',
    emptyPart:'비교할 파일이 없어요. 파일이 들어 있는 폴더를 선택하세요.', noHits:'선택한 폴더에서 찾지 못했어요.',
    tag:'오프라인 · 파일명만 확인',headline:'사진에 다른 날짜가 붙을까 걱정되나요?',
    lead:'Google 포토에서 내보낸 사진과 동영상에 연결될 JSON 파일이 여러 개이거나 찾기 어려운 경우를 먼저 확인하세요.',
    pick:'압축 푼 폴더 선택',demo:'예시로 체험하기',privacy:'파일 내용을 읽지 않아요. 전송하거나 원본을 변경하지 않아요.',
    example:'다른 앨범에 같은 사진 이름이 있을 때',exampleHint:'잘못 연결될 수 있는 예시',
    reason:'전체 경로에서 “-edited”를 지우면 다른 앨범을 가리킬 수 있어요. 이 위험을 따로 표시합니다.',
    help:'어떻게 확인하나요?', steps:'압축을 푼 폴더를 선택하세요. ZIP이 여러 개라면 합치기 전에 분할 폴더 비교를 사용하세요. 브라우저에 업로드라는 표현이 나와도 이 페이지는 아무것도 전송하지 않습니다. 분류를 선택한 뒤 파일 이름을 누르면 같은 폴더에서 찾은 JSON 후보를 볼 수 있어요. 날짜와 위치를 직접 확인할 때까지 원본을 보관하세요.',
    limits:'후보가 하나여도 잘못 연결될 수 있어요. 이름이 잘렸거나 선택 범위 밖에 있으면 후보가 없다고 표시될 수 있습니다. 실제 촬영 정보, 모든 이름 규칙, 백업의 완전성은 확인할 수 없습니다.',
    save:'건수만 저장',reset:'다시 시작',all:'전체 보기',query:'파일명 또는 폴더명 검색',prev:'이전',next:'다음',
    warning:'다른 앨범 주의는 다른 분류와 겹칠 수 있어요. 선택한 폴더 안에서만 비교합니다. 적용 전 촬영 정보는 직접 확인하세요.',
    local:'내 기기에서만 검사 · 인터넷 연결 불필요',total:'개 미디어',sample:'예시',empty:'지원하는 사진이나 동영상이 없어요. ZIP의 압축을 풀고 폴더를 선택하세요.',
    ambiguous:'후보 충돌',album:'다른 앨범 주의',missing:'후보 없음',hint:'추정 후보',single:'후보 한 개',
    shared:'다른 파일도 같은 JSON을 후보로 사용합니다.',nearby:'다른 폴더 · 후보 제외',no:'같은 폴더에 후보가 없어요.',here:'같은 폴더',
    clipped:'잘린 파일명',short:'잘린 접미사',stem:'확장자 생략',edited:'편집본 추정',numbered:'번호 위치 변경',direct:'전체 이름',supplemental:'추가 정보',
    none:'해당하는 결과가 없어요.',unsupported:'폴더를 선택할 수 없는 브라우저입니다. 데스크톱 브라우저나 CLI를 사용하세요.'
  }
};
let lang=navigator.language.startsWith('ko')?'ko':'en', result, sample=false, filter='', offset=0;
const words=()=>text[lang];
const size=24;
const example=['Trip-edited/IMG.jpg','Trip-edited/IMG.jpg.json','Trip/IMG.jpg.json','Day/Sea.jpg','Day/Sea.jpg.json',
  'Day/Sea(1).jpg','Day/Sea.jpg.supplemental-metadata(1).json','Day/Sea(1).jpg.json','Day/Film.mov','Day/Film.mov.supple.json','Day/Cloud.webp'];
function node(tag,value,style){
  const n=document.createElement(tag); n.textContent=value;
  if(style)n.className=style;
  return n;
}
if(location.hash==='#en'||location.hash==='#ko')lang=location.hash.slice(1);
function translate(){
  document.documentElement.lang=lang;
  by('zipLink').href='zip/index.html#'+lang;
  document.querySelectorAll('[data-i]').forEach(n=>n.textContent=words()[n.dataset.i]);
  by('language').textContent=lang==='ko'?'English':'한국어';
  by('query').placeholder=words().query;
  by('query').setAttribute('aria-label',words().query);
  if(!('webkitdirectory' in by('folder'))){by('pick').disabled=true;by('pick').textContent=words().unsupported;}
  if(result) render();
}
function rank(row){return row.nearby.length?0:1+PairAudit.kinds.indexOf(row.kind);}
function load(paths,demo){
  sample=demo;result=PairAudit.audit(paths);
  result.rows.sort((a,b)=>rank(a)-rank(b));
  filter='';offset=0;by('query').value='';
  by('start').hidden=true;by('report').hidden=false;render();
}
function render(){
  const t=words();
  by('title').textContent=(sample?t.sample+' · ':'')+result.total+' '+t.total;
  by('stats').replaceChildren(...PairAudit.kinds.map(k=>{
    const b=node('button','',k);b.append(node('b',result.counts[k]),t[k]);
    b.setAttribute('aria-pressed',filter===k?'true':'false');
    b.onclick=()=>{filter=filter===k?'':k;offset=0;render();};return b;
  }));
  list();
}
function list(){
  const t=words(), q=by('query').value.toLowerCase();
  const rows=result.rows.filter(row=>(!filter||row.kind===filter||(filter==='album'&&row.nearby.length))&&(!q||row.path.toLowerCase().includes(q)));
  by('list').replaceChildren();
  by('status').textContent=!result.total?t.empty:!rows.length?t.none:
    (offset+1)+'–'+Math.min(offset+size,rows.length)+' / '+rows.length;
  for(const row of rows.slice(offset,offset+size)){
    const details=node('details',''), summary=node('summary','');
    if(row.nearby.length)summary.append(node('span',t.album,'album'));
    summary.append(node('span',t[row.kind],row.kind),node('bdi',row.path));details.append(summary);
    if(row.shared)details.append(node('p',t.shared));
    details.append(node('p',row.candidates.length?t.here:t.no));
    for(const c of row.candidates)details.append(node('code',t[c.rule]+' · '+c.path));
    if(row.nearby.length)details.append(node('p',t.nearby));
    for(const n of row.nearby)details.append(node('code',n));
    by('list').append(details);
  }
  by('pager').hidden=rows.length<=size;by('prev').disabled=offset===0;by('next').disabled=offset+size>=rows.length;
}
by('language').onclick=()=>{lang=lang==='ko'?'en':'ko';translate();};
by('pick').onclick=()=>by('folder').click();
by('demo').onclick=()=>load(example,true);
by('folder').onchange=e=>{
  const paths=Array.from(e.target.files,f=>f.webkitRelativePath).filter(Boolean);
  e.target.value='';
  if(paths.length)load(paths,false);
};
by('query').oninput=()=>{offset=0;list();};
by('all').onclick=()=>{filter='';offset=0;by('query').value='';render();};
for(const id of ['next','prev'])by(id).onclick=()=>{offset+=id==='next'?size:-size;list();by('tools').scrollIntoView();};
by('reset').onclick=()=>{
  result=null;by('list').replaceChildren();by('query').value='';
  by('report').hidden=true;by('start').hidden=false;by('pick').focus();
};
function saveCounts(counts){
  const a=document.createElement('a');a.download='takeout-counts.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(counts,null,2)+'\n'],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
by('save').onclick=()=>saveCounts(PairAudit.summary(result));
translate();
