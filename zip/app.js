'use strict';
const copy={
 spellingDemo:['한글 이름 비교','Try Korean names'],
 storageNote:['경고가 없어도 저장 장치마다 이름 처리 방식이 다를 수 있어요. 원본 ZIP을 보관하세요.','Even without a warning, name handling can vary by drive. Keep your original ZIPs.'],
 variantPaths:['표기 충돌 가능 경로','Possible spelling collisions'],
 variantRisk:['한 ZIP 안의 이름이 대소문자나 유니코드 표기만 달라 저장 장치에 따라 겹칠 수 있어요. 일괄 해제를 멈추고 원본 ZIP과 #순번을 확인하세요.','Some names in one ZIP differ only by case or Unicode form. They may collide on the destination drive. Pause bulk extraction, keep the original ZIP and compare entry numbers.'],
 folder:['폴더 검사','Folder checks'],mismatch:['이름만 같은 예시','Same name, wrong series'],
 noRepeats:['반복 경로가 없어도 사진과 JSON의 묶음이 다를 수 있어요.','A photo and its JSON can be in different series even without repeated paths.'],
 kicker:['오프라인 실험판  /  Google 포토','OFFLINE PREVIEW  /  Google Photos'],
 title:['이 사진의 JSON은 어느 ZIP에 있을까요?','Which ZIP holds the JSON for this photo?'],
 intro:['압축을 풀기 전에 사진과 JSON 후보가 든 ZIP을 찾아보세요. 경로가 겹치면 어느 사본을 쓸지 결정하지 않고 출처를 모두 표시해요.','Locate photos and possible JSON matches before extracting your archives. When paths repeat, you can see every source side by side.'],
 choose:['ZIP 선택','Choose ZIPs'],demo:['가상 예시 보기','Try a sample'],reset:['처음부터','Reset'],
 hint:['같은 내보내기에서 받은 ZIP을 한 번에 선택하세요. 새로 선택하면 이전 결과가 사라져요.','Select the ZIPs from one export together. A new selection replaces the previous results.'],
 seriesDemo:['묶음 충돌 보기','Try a series collision'],
 cross:['서로 다른 묶음이에요. 이름만 보고 사진과 JSON을 연결하지 마세요.','Different series. Do not pair these files by name alone.'],
 unverified:['묶음 번호를 확인할 수 없어 ZIP 간 연결을 보류했어요.','Cannot verify the series across these ZIPs.'],
 zero:['0바이트 항목이 있어요. 원본과 대조하세요.','Empty file. Check the original.'],
 nearby:['다른 폴더에도 비슷한 JSON이 있어요.','A similar JSON exists in a different folder.'],
 related:['참고 경로','For review'],
 gap:['선택 목록에서 확인되지 않는 파트','Parts absent from the selection'],
 tail:['마지막 파트나 묶음 전체가 빠졌는지는 알 수 없어요. Takeout 다운로드 목록과 대조하세요.','Check the Takeout download list. A missing final part or entire series cannot be detected here.'],
 unknown:['이름을 확인할 수 없는 ZIP이 있어 번호 공백을 계산하지 않았어요.','Some ZIPs have unrecognized names. Number gaps were not checked.'],
 names:['선택 순서와 ZIP 파일명','ZIP filenames in selection order'],
 sure:['모두 같은 내보내기의 ZIP이며 같은 파일을 중복 선택하지 않았어요.','These ZIPs are from the same export and I selected each one only once.'],
 go:['목록 비교하기','Compare listings'],confirm:['파일명에서 묶음을 확인할 수 없어요. 아래 목록을 먼저 확인하세요.','The filenames do not identify a single export. Check the list before continuing.'],
 duplicate:['같은 이름 또는 같은 묶음·파트 번호의 ZIP이 있어요. 사본과 내보내기 묶음을 먼저 확인하세요.','Two ZIPs have the same name or series and part number. Check for copies or separate exports.'],
 separate:['파일명에 서로 다른 내보내기 시각이 있어요. 한 번에 한 묶음만 선택하세요.','These names contain different export timestamps. Select one export at a time.'],
 indexing:['파일 위치를 모으는 중','Indexing archives'],linking:['사진과 JSON 경로를 대조하는 중','Comparing media and JSON paths'],
 mediaRepeat:['겹친 사진·영상','Repeated media'],jsonRepeat:['겹친 JSON','Repeated JSON'],
 inside:['한 ZIP 안에 같은 경로가 여러 번 나와요. ZIP별로 나눠도 덮어쓸 수 있어요. 한꺼번에 풀지 말고 원본 ZIP을 보관하세요. ZIP 번호와 #순번으로 각 사본을 확인하세요.','A path repeats inside a single ZIP. Separate folders per ZIP will not prevent overwrites. Keep the original and pause bulk extraction. Check each copy by ZIP number and # entry number.'],
 mixed:['이 경로는 여러 ZIP에 있어요. 다른 경로가 한 ZIP 안에서도 반복되므로 일괄 압축 해제를 멈추고 원본 ZIP을 모두 보관하세요.','This path appears in multiple ZIPs. Another path repeats within a ZIP. Pause bulk extraction and keep every original ZIP.'],
 samePath:['한 폴더에 풀면 이 경로의 사본이 덮어써질 수 있어요. ZIP마다 다른 폴더를 쓰세요.','Extract each ZIP into its own folder. Copies at this path could overwrite each other.'],
 collisions:['한 폴더에 풀기 전 확인','Before extracting into one folder'],
 orphan:['사진·영상 경로와 연결되지 않은 JSON도 포함합니다. 중복 개수는 파일 수가 아닌 경로 수입니다.','Counts repeated paths, including JSON without a media match. These are path counts, not file counts.'],
 manyFiles:['최대 ZIP 100개, 파일 합계 60만 개, 경로 길이 합계 6천만 자까지 비교할 수 있어요.','This preview supports up to 100 ZIPs, 600,000 files and 60 million path characters in total.'],
 failed:['목록을 모두 읽지 못해 검사를 중단했어요. ZIP 형식과 아래 지원 범위를 확인하세요.','Could not read every index. Check the ZIP format and the limits below. No partial results are shown.'],
 read:['목록을 읽고 있어요','Reading listings'],sample:['가상 예시 · 실제 파일은 사용하지 않았어요.','Sample data only. No files selected.'],
 guide:['원본 ZIP은 모두 보관하세요. 크기와 검사값이 같아도 같은 파일이라고 단정할 수 없어요. 보류 항목은 사본별로 확인하세요.','Keep all original ZIPs. Matching sizes and checksums do not guarantee identical contents. Review every copy of a flagged path.'],
 none:['후보가 0개여도 백업의 완전성은 알 수 없어요. 필요한 ZIP을 모두 골랐는지 확인하세요.','Zero matches cannot confirm a complete backup. Check that every part was selected.'],
 guide2:['파일명으로 찾은 후보예요. 날짜나 위치를 적용하기 전에 직접 확인하고 원본 ZIP을 보관하세요.','Matches are based on names. Check the metadata before using it and keep the original ZIPs.'],
 all:['전체','All'],hold:['판단 보류','Review'],split:['다른 ZIP','Other ZIP'],local:['같은 ZIP','Same ZIP'],unmatched:['후보 없음','No candidate'],
 different:['크기는 같지만 ZIP에 기록된 검사값(CRC32)이 달라요. 모든 사본을 보관하세요.','Same size, different recorded CRC32 values. Keep all copies.'],
 copies:['같은 경로가 여러 번 나와요. 한 폴더에 풀면 덮어쓸 수 있으니 ZIP별로 폴더를 나누세요.','Repeated path. Extract each ZIP into its own folder to avoid overwriting files.'],spelling:['대소문자 또는 유니코드 표기가 겹쳐요','Case or Unicode collision'],
 shared:['여러 파일이 같은 JSON을 가리켜요','Shared JSON'],many:['JSON 후보가 여러 개예요','Multiple JSON candidates'],weak:['이름 일부만 일치해요','Partial name match'],
 JSON:['JSON','JSON'],media:['사진·영상','Media'],meta:['JSON 후보','JSON candidate'],query:['파일명 또는 폴더 검색','Search filenames or folders'],more:['더 보기','Show more'],
 empty:['지원하는 사진이나 영상 경로를 찾지 못했어요.','No supported media paths found.'],noRows:['필터나 검색어를 바꿔 보세요.','Try a different filter or search.'],
 limits:['검사 범위와 한계','Scope and limits'],
 limit1:['독립 ZIP·일부 ZIP64, UTF-8로 표시된 파일명과 ASCII를 지원해요. 여러 볼륨에 걸친 ZIP은 지원하지 않아요. ZIP당 목록 64 MiB, 합산 60만 파일 한도예요.','Supports standalone ZIPs, standard ZIP64 records and ASCII or flagged UTF-8 paths. Multi-volume files are unsupported. Index limit 64 MiB per ZIP, 600,000 files total.'],
 limit2:['지원하는 사진·영상 경로를 기준으로 집계해요. 겹친 JSON 경로는 별도로 셉니다. 전체 ZIP 수, 실제 촬영일, 파일 손상 여부는 검증하지 않아요.','Counts unique supported media paths. Repeated JSON paths are counted separately. Total ZIP count, actual timestamps and file integrity are not verified.'],
 privacy:['기기 안에서 ZIP 끝부분과 목록만 읽어요. 압축 해제, 원본 수정, 업로드는 하지 않아요. 화면에 개인 파일명이 보일 수 있어요.','Reads ZIP footers and listings locally. No extraction, uploads or changes to your files. Your filenames may appear on screen.']
};
const $=id=>document.getElementById(id);
let en=location.hash==='#en'||(location.hash!=='#ko'&&!navigator.language.startsWith('ko')),files=[],names=[],report=null,stage='',filter='all',limit=18,run=0,progress='';
const tr=k=>copy[k][Number(en)];
const el=(tag,text,cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
function message(code){
 stage=code;
 $('note').className=['separate','duplicate','failed','manyFiles'].includes(code)?'error':'';
 $('note').textContent=(code?tr(code):'')+(progress?' '+progress:'');
}
function translate(){
 document.documentElement.lang=en?'en':'ko';
 document.querySelector('header a').href='../index.html#'+(en?'en':'ko');
 document.title='Takeout Pair Audit · '+tr('title');
 $('lang').textContent=en?'한국어':'English';
 document.querySelectorAll('[data-text]').forEach(n=>n.textContent=tr(n.dataset.text));
 $('query').placeholder=tr('query');$('query').setAttribute('aria-label',tr('query'));
 $('filters').setAttribute('aria-label',tr('all'));
 message(stage);if(report)render();
}
function reset(){
 ++run;files=[];names=[];report=null;filter='all';limit=18;progress='';
 $('files').value='';$('query').value='';$('sure').checked=false;$('go').disabled=true;
 $('names').open=false;
 for(const key of ['verify','results','names','reset','more'])$(key).hidden=true;
 for(const key of ['archives','list','filters','totals','range','alert','coverage','repeats'])$(key).replaceChildren();
 message('');
}
function listNames(){
 $('archives').replaceChildren(...names.map(n=>{
  const li=el('li','');li.append(el('bdi',n));return li;
 }));
 $('names').hidden=false;$('reset').hidden=false;
}
function showResults(){
 if(!report.rows.length&&report.variantPaths.length)filter='variantPaths';
 render();
}
function finish(groups,sample=false){
 report=SourceMapAudit.compare(groups,names);
 files=[];progress='';message(sample?'sample':'');showResults();
}
async function read(){
 const token=run, groups=[];let total=0,characters=0;
 $('verify').hidden=true;$('names').open=false;
 try{
  for(const [i,file] of files.entries()){
   progress='ZIP '+(i+1)+' / '+files.length;message('read');
   const entries=await ZipIndex.read(file);
   if(token!==run)return;
   total+=entries.length;
   for(const e of entries)characters+=e.path.length;
   if(total>600000 || characters>60000000){files=[];progress='';message('manyFiles');return;}
   groups.push(entries);
  }
  const work=SourceMapAudit.steps(groups,names,true);
  let last=performance.now();
  while(token===run){
   const step=work.next();
   if(step.done){
    report=step.value;files=[];progress='';message('');showResults();return;
   }
   if(performance.now()-last>=40){
    const {stage,done,total}=step.value;
    progress=done.toLocaleString('en-US')+' / '+total.toLocaleString('en-US');
    message(stage);
    await new Promise(resolve=>setTimeout(resolve,0));
    last=performance.now();
   }
  }
 }catch{
  if(token!==run)return;
  files=[];report=null;$('results').hidden=true;message('failed');
 }
}
function select(selected){
 reset();files=selected;
 if(!files.length)return;
 $('reset').hidden=false;
 if(files.length>100){files=[];message('manyFiles');return;}
 names=files.map(f=>f.name);listNames();
 const group=SourceMapAudit.grouping(names);
 if(group==='same'){read();return;}
 $('names').open=true;message(group);
 if(group==='confirm')$('verify').hidden=false;
 else files=[];
}
const padded=n=>String(n).padStart(3,'0');
function seriesName(id){
 return id ? (en?'Series ':'묶음 ')+id : (en?'Unnumbered series':'묶음 번호 없음');
}
function coverage(){
 const {gaps,unknown}=report.plan, node=$('coverage');
 node.replaceChildren();
 if(unknown)node.append(el('strong',tr('unknown')));
 else if(gaps.length){
  node.append(el('strong',tr('gap')));
  const ul=el('ul','');
  for(const g of gaps){
   const range=padded(g.start)+(g.start===g.end?'':'–'+padded(g.end));
   ul.append(el('li',seriesName(g.series)+' · '+(en?'Part ':'파트 ')+range));
  }
  node.append(ul);
 }
 node.append(el('div',tr('tail')));
 node.className=unknown||gaps.length?'warn':'';
}
function copyWarning(paths,fallback){return SourceMapAudit.copyWarning(report,paths,fallback);}
function render(){
 $('results').hidden=false;
 const n=report.rows.length,c=report.counts;
 coverage();
 $('totals').textContent=en?names.length+(names.length===1?' ZIP · ':' ZIPs · ')+n+(n===1?' media path':' media paths'):'ZIP '+names.length+'개 · 사진·영상 경로 '+n+'개';
 const internal=report.within.size>0, v=report.variantPaths.length;
 $('alert').textContent=tr(internal?'inside':v?'variantRisk':c.hold?'guide':c.split+c.local?'guide2':'none');
 const repeats=$('repeats'), m=report.repeated.media.length,j=report.repeated.json.length;
 repeats.hidden=!(m||j||v||c.hold);
 repeats.replaceChildren(el('strong',tr('collisions')));
 const choices=[['mediaRepeat',m],['jsonRepeat',j]];
 if(v)choices.push(['variantPaths',v]);
 for(const [key,count] of choices){
   const button=el('button',tr(key)+' '+count.toLocaleString('en-US'));
   button.dataset.filter=key;button.disabled=!count;
   button.setAttribute('aria-pressed',String(key===filter));
   button.onclick=()=>{filter=filter===key?'all':key;limit=18;render();repeats.querySelector('[data-filter='+key+']').focus();};
   repeats.append(button);
 }
 if(m||j||!v)repeats.append(el('small',tr(m||j?'orphan':'noRepeats')));
 if(v&&internal)repeats.append(el('small',tr('variantRisk')));
 $('filters').replaceChildren(...['all','hold','split','local','unmatched'].map(key=>{
  const b=el('button',tr(key)+' '+(key==='all'?n:c[key]));b.dataset.filter=key;
  b.setAttribute('aria-pressed',String(key===filter));
  b.onclick=()=>{filter=key;limit=18;render();$('filters').querySelector('[aria-pressed=true]').focus();};
  return b;
 }));
 rows();
}
function entry(path,label,showPosition=false){
 const item=el('div','','entry'),group=el('div',''),source=el('div','','source');
 group.append(el('code',path));
 const loc=report.locations.get(path);
 const checks=new Map();
 for(const p of loc){
  const repeated=showPosition||loc.length>1;
  const checksum=repeated && p.crc32 ? ' · CRC32 '+p.crc32 : '';
  const archive=report.plan.files[p.part-1];
  const origin=archive ? ((archive.series||report.plan.seriesCount>1?seriesName(archive.series)+' · ':'')+(en?'Part ':'파트 ')+padded(archive.part)+' · ') : '';
  source.append(el('span',origin+'ZIP '+p.part+(repeated?' · #'+p.position:'')+' · '+p.size.toLocaleString('en-US')+' B'+checksum));
  if(p.crc32){
   if(!checks.has(p.size))checks.set(p.size,new Set());
   checks.get(p.size).add(p.crc32);
  }
 }
 if([...checks.values()].some(values=>values.size>1))group.append(el('div',tr('different'),'reason'));
 group.append(source);item.append(el('b',tr(label)),group);return item;
}
function rows(){
 if(!report)return;
 const term=SourceMapAudit.fold($('query').value);
 const match=p=>SourceMapAudit.fold(p).includes(term);
 const variants=filter==='variantPaths';
 const repeated=variants?report.variantPaths:filter==='mediaRepeat'?report.repeated.media:filter==='jsonRepeat'?report.repeated.json:null;
 const visible=repeated ? (term?repeated.filter(match):repeated) : report.rows.filter(row=>(filter==='all'||row.status===filter)&&(!term||match(row.path)||row.targets.some(match)||row.related.some(match)));
 const list=$('list');list.replaceChildren();
 for(const row of visible.slice(0,limit)){
  const a=el('article','','item');
  if(repeated){
   const reason=variants?'spelling':copyWarning([row],'samePath');
   const label=window.PairAudit.isMedia(row)?'media':'JSON';
   const form=variants&&row.normalize('NFC')!==row.normalize('NFD')?
     (row.normalize('NFC')===row?'NFC':row.normalize('NFD')===row?'NFD':''):'';
   const detail=variants&&form?tr(reason)+' · '+form:tr(reason);
   a.append(el('span',tr(filter),'tag hold'),el('div',detail,'reason'),entry(row,label,variants));
   list.append(a);continue;
  }
  a.append(el('span',tr(row.status),'tag '+row.status));
  if(row.reasons.length){
   const reason=key=>key==='copies'?copyWarning([row.path,...row.targets,...row.related],key):key;
   a.append(el('div',row.reasons.map(key=>tr(reason(key))).join(' · '),'reason'));
  }
  a.append(entry(row.path,'media'));
  for(const path of row.targets)a.append(entry(path,'meta'));
  for(const path of row.related)a.append(entry(path,'related'));
  list.append(a);
 }
 $('range').textContent=Math.min(limit,visible.length)+' / '+visible.length;
 $('more').hidden=visible.length<=limit;
 if(!visible.length)list.append(el('p',tr(repeated||report.rows.length?'noRows':'empty')));
}
$('lang').onclick=()=>{en=!en;translate();};
$('demo').onclick=()=>{
 reset();names=['takeout-20260101T000000Z-001.zip','takeout-20260101T000000Z-002.zip','takeout-20260101T000000Z-003.zip'];listNames();
 const e=(file,size,crc32)=>({path:'Takeout/Google Photos/Trip/'+file,size,crc32});
 finish([[e('Beach.jpg',121003),e('Cafe.jpg',94000),e('Sky.mp4',875000)],
 [e('Beach.jpg.json',67,'550380c2'),e('Cafe.jpg.json',52),e('Lake.png',162000),e('Lake.png.json',77)],
 [e('Beach.jpg.json',67,'edbfe7a7')]],true);
};
$('mismatch').onclick=()=>{
 reset();names=['1-001','2-001'].map(n=>'takeout-20260101T000000Z-'+n+'.zip');listNames();
 const path='Takeout/Google Photos/Trip/Blue.jpg';
 finish([[{path,size:91425}],[{path:path+'.json',size:67}]],true);
};
$('spellingDemo').onclick=()=>{
 reset();names=['takeout-20261225T010203Z-1-001.zip'];listNames();
 const path='Takeout/Google Photos/Trip/바다.jpg.json';
 finish([[{path,size:13,crc32:'e03415ef'},
          {path:path.normalize('NFD'),size:13,crc32:'cb19462c'}]],true);
};
$('seriesDemo').onclick=()=>{
 reset();names=['1-001','1-003','2-001'].map(n=>'takeout-20260101T000000Z-'+n+'.zip');listNames();
 const e=(file,size)=>({path:'Takeout/Google Photos/Trip/'+file,size});
 finish([
  [e('Cabin.jpg',14952,'5e1c5e8f'),e('Park.jpg',11820),e('Lake.jpg',27603)],
  [e('Cabin.jpg.json',67,'550380c2'),e('Lake.jpg.json',64)],
  [e('Cabin.jpg',14952,'c7150f35'),e('Cabin.jpg.json',67,'edbfe7a7'),e('Park.jpg.json',67)]
 ],true);
};
$('choose').onclick=()=>$('files').click();
$('files').onchange=e=>select(Array.from(e.target.files));
$('reset').onclick=()=>{reset();$('choose').focus();};
$('sure').onchange=()=>$('go').disabled=!$('sure').checked;
$('go').onclick=()=>{if($('sure').checked&&!$('verify').hidden)read();};
$('query').oninput=()=>{limit=18;rows();};
$('more').onclick=()=>{limit+=18;rows();};
reset();translate();
for(const key of ['choose','mismatch','demo','seriesDemo','spellingDemo','files'])$(key).disabled=false;
