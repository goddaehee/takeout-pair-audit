'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const lang=new URLSearchParams(location.search).get('lang');
 let ko=lang==='ko'||(lang!=='en'&&navigator.language.startsWith('ko'));
 let mode=location.hash==='#unicode'?'unicode':'cross',last=false,groups,failed=false;
 const t=(k,e)=>ko?k:e;
 function render(){
  const shared=mode==='same',inside=mode==='inside';
  document.documentElement.lang=ko?'ko':'en';
  $('language').textContent=t('English','한국어');
  $('folders').href='https://goddaehee.github.io/takeout-pair-audit/parts.html?lang='+(ko?'ko':'en');
  $('folders').textContent=t('이미 폴더에 풀었다면 →','Already extracted? →');
  $('label').textContent=t('Google 포토 · 가상 ZIP 2개','Google Photos · 2 sample ZIPs');
  $('title').textContent=document.title=t('이 JSON은 이 사진의 기록일까요?', 'Does this JSON belong to this photo?');
  $('intro').textContent=t('JSON에는 사진의 촬영일과 위치가 담길 수 있어요. 두 번째 ZIP의 묶음을 바꿔 보세요. 사진과 JSON은 그대로예요.', 'A JSON file can hold the date and location of a photo. Switch the second ZIP between series. The photo and JSON stay the same.');
  $('cross').textContent=t('서로 다른 묶음','Different series');
  $('same').textContent=t('같은 묶음의 다른 파트','Same series, different parts');
  $('cross').setAttribute('aria-pressed',String(mode==='cross'));
  $('unicode').textContent=t('한글 이름 비교','Korean names');
  $('unicode').setAttribute('aria-pressed',String(mode==='unicode'));
  $('inside').textContent=t('한 ZIP 안의 중복','Inside one ZIP');
  $('inside').setAttribute('aria-pressed',String(inside));
  $('policy').hidden=true;
  for(const a of document.querySelectorAll('article'))a.classList.remove('kept');
  $('controls').setAttribute('aria-label',t('비교할 예시','Select an example'));
  $('same').setAttribute('aria-pressed',String(shared));
  $('download').textContent=t('내 ZIP 검사용 앱 받기 · rc.7','Download the offline app · rc.7');
  $('usage').textContent=t('PC에서 앱 ZIP만 풀고 index.html → ZIP 검사 → ZIP 선택을 누르세요. Takeout 다운로드 목록에서 마지막 번호까지 확인하고 같은 내보내기의 ZIP을 풀지 않고 함께 고르세요.', 'On your computer, extract only the app ZIP. Open index.html → Check ZIPs → Choose ZIPs. Check the final part number on the Takeout download page. Select all ZIPs from one export together.');
  $('feedback').textContent=t('의견 남기기 ↗','Give feedback ↗');
  $('request').textContent=t('공개 댓글에는 파일명이나 화면 캡처를 넣지 마세요.', 'Leave filenames and screenshots out of public comments.');
  $('privacy').textContent=t('이 체험은 예시만 사용해요. 앱은 기기에서 ZIP 목록과 끝부분을 읽어요. 원본은 모두 보관하세요. 한 ZIP 안에 같은 경로가 두 번 보이면 일괄 압축 해제를 멈추세요. ZIP별로 폴더를 나눠도 사본이 덮어써질 수 있어요.', 'This demo uses sample files only. The app reads ZIP listings and footers locally. Keep every original. If a path repeats inside one ZIP, pause bulk extraction. Even with a folder per ZIP, one copy can overwrite another.');
  if(failed||!groups){
   $('display').hidden=true;
   $('controls').hidden=true;
   $('status').textContent=failed?t('예시를 불러오지 못했어요.','Could not load the sample.'):t('목록을 읽고 있어요…','Reading listings…');
   $('explain').textContent='';return;
  }
  if(inside){renderInside();return}
  if(mode==='unicode'){renderUnicode();return}
  const names=['1-001',shared?'1-002':'2-001'].map(n=>'takeout-20260101T000000Z-'+n+'.zip');
  const report=SourceMapAudit.compare(groups.slice(0,2),names),row=report.rows[0];
  if(report.rows.length!==1||!['split','hold'].includes(row.status))throw Error('Invalid fixture');
  const linked=row.status==='split';
  $('controls').hidden=false;$('display').hidden=false;
  for(const [i,archive] of report.plan.files.entries()){
   const path=groups[i][0].path, slash=path.lastIndexOf('/');
   $('type'+i).textContent=i?'JSON':t('사진','Photo');
   $('series'+i).textContent=t('묶음 ','Series ')+archive.series;
   $('dir'+i).textContent=path.slice(0,slash+1);
   $('name'+i).textContent=path.slice(slash+1);
   const mark=document.createElement('b');mark.textContent=String(archive.series);
   $('zip'+i).replaceChildren('takeout-…-',mark,'-'+String(archive.part).padStart(3,'0')+'.zip');
  }
  const count=report.repeated.media.length+report.repeated.json.length;
  $('stats').textContent=t('반복 경로 '+count+'개','Repeated paths: '+count);
  $('legend').textContent=t('끝 두 번호는 묶음과 파트예요.','The last two numbers are series and part.');
  $('outcome').classList.toggle('match',linked);
  $('status').textContent=linked?t('같은 묶음에서 후보를 찾았어요','Possible match in the same series'):t('이름은 같아도 연결은 보류하세요','Same name, different series. Check first.');
  $('explain').textContent=linked?t('묶음 1의 001에 사진이, 002에 JSON이 있어요. 폴더와 이름이 맞아도 날짜를 적용하기 전에 원본 기록과 대조하세요.', 'Series 1 has the photo in part 001 and the JSON in part 002. The names and folders match. Verify the original details before applying the date.'):t('사진은 묶음 1, JSON은 묶음 2에 있어요. 경로가 겹치지 않아도 다른 사진의 날짜가 붙을 수 있어요. 묶음 1의 다른 파트도 확인하세요.', 'The photo is in series 1 and the JSON is in series 2. Even with no repeated paths, you could apply another photo’s date. Look for the JSON in the other parts of series 1.');
 }
 function renderUnicode(){
  const report=SourceMapAudit.compare([groups[3]],['takeout-20261225T010203Z-1-001.zip']);
  if(report.variantPaths.length!==2||report.repeated.json.length)throw Error('Invalid Unicode fixture');
  $('display').hidden=false;$('controls').hidden=false;
  $('label').textContent=t('Google 포토 · 가상 ZIP 1개','Google Photos · 1 sample ZIP');
  $('title').textContent=document.title=t('두 개의 ‘바다’, 둘 다 남을까요?', 'Will both copies of 바다 survive?');
  $('intro').textContent=t('같은 한글도 완성된 글자나 자음과 모음의 조합으로 저장할 수 있어요. 두 파일에서 ‘바다’를 어떻게 기록했는지 비교해 보세요.', 'These two filenames look alike. One stores Korean syllables, the other stores the letters that make up those syllables.');
  for(const [i,path] of report.variantPaths.entries()){
   const loc=report.locations.get(path)[0],slash=path.lastIndexOf('/');
   const name=path.slice(slash+1),composed=name===name.normalize('NFC');
   $('type'+i).textContent='ZIP '+loc.part+' · #'+loc.position;
   $('series'+i).textContent=composed?'NFC':'NFD';
   $('dir'+i).textContent=path.slice(0,slash+1);
   $('name'+i).textContent=name;
   $('zip'+i).textContent=Array.from(name.split('.')[0]).join(' + ');
  }
  $('stats').textContent=t('반복 경로 0개','Repeated paths: 0');
  $('legend').textContent=t('표기 충돌 가능 경로 2개','2 paths could collide');
  $('outcome').classList.remove('match');
  $('status').textContent=t('압축을 풀면 한 파일만 남을 수 있어요','Extraction may leave just one file');
  $('explain').textContent=t('저장 장치에 따라 두 이름을 같은 경로로 처리해요. 원본 ZIP을 보관하고 일괄 해제를 멈추세요. 앱에서 ZIP 번호와 목록 순번 #1, #2로 구분할 수 있어요.', 'Some drives treat both names as one path. Pause bulk extraction and keep the original ZIP. Use the ZIP number and entry numbers #1 and #2 in the app to tell them apart.');
  $('usage').textContent=t('앱 ZIP만 풀고 index.html → ZIP 검사 → 한글 이름 비교를 눌러 보세요. 내 사진 없이 시험할 수 있어요.', 'Extract only the app ZIP and open index.html → Check ZIPs → Try Korean names. No personal files needed.');
 }
 function renderInside(){
  const report=SourceMapAudit.compare([groups[2]],['takeout-20260101T000000Z-001.zip']);
  const path=report.repeated.json[0],copies=report.locations.get(path);
  if(!report.within.has(path)||copies.length!==2||copies[0].crc32===copies[1].crc32)throw Error('Invalid collision fixture');
  $('controls').hidden=false;$('display').hidden=false;$('policy').hidden=false;
  $('label').textContent=t('Google 포토 · 가상 ZIP 1개','Google Photos · 1 sample ZIP');
  $('title').textContent=document.title=t('한 ZIP에서 어떤 기록이 남을까요?', 'Which copy survives extraction?');
  $('intro').textContent=t('한 사진에 같은 이름의 JSON이 두 번 들어 있어요. 아래에서 압축 해제 옵션을 바꿔 보세요.', 'One photo has two JSON entries with exactly the same path. Try both extraction options below.');
  const kept=last?1:0;
  for(const [i,copy] of copies.entries()){
   $('type'+i).textContent='ZIP '+copy.part+' · #'+copy.position;
   $('series'+i).textContent=i===kept?t('폴더에 남음','In folder'):t('폴더에 없음','Not in folder');
   $('type'+i).closest('article').classList.toggle('kept',i===kept);
   $('dir'+i).textContent=path.slice(0,path.lastIndexOf('/')+1);
   $('name'+i).textContent=path.slice(path.lastIndexOf('/')+1);
   $('zip'+i).textContent=copy.size+' B · CRC32 '+copy.crc32;
  }
  $('stats').textContent=t('반복 경로 1개','1 repeated path');
  $('legend').textContent=t('같은 크기, 다른 검사값','Same size, different CRC32');
  $('outcome').classList.remove('match');
  $('status').textContent=t('한꺼번에 풀면 사본이 사라질 수 있어요','Pause bulk extraction');
  $('explain').textContent=t('한 ZIP 안의 중복은 ZIP마다 폴더를 나눠도 해결되지 않아요. 원본 ZIP을 보관하고 목록 순번으로 두 사본을 확인하세요.', 'Separate folders per ZIP cannot separate these entries. Keep the original ZIP and inspect both entry numbers.');
  $('what').textContent=t('같은 경로를 만나면 어떻게 할까요?', 'What happens on a name conflict?');
  $('first').textContent=t('기존 파일 유지','Keep existing');
  $('last').textContent=t('덮어쓰기','Overwrite');
  $('first').setAttribute('aria-pressed',String(!last));
  $('last').setAttribute('aria-pressed',String(last));
  const n=copies[kept].position;
  $('saved').textContent=t('압축을 푼 폴더에는 #'+n+'만 남아요. 원본 ZIP에는 둘 다 있어요. 이 예시는 unzip 동작을 보여 주며 실제 파일을 풀지 않아요.', 'Only #'+n+' reaches the final folder. Both remain in the original ZIP. This simulates unzip without extracting files.');
 }
 for(const id of ['cross','same','inside','unicode'])$(id).onclick=()=>{mode=id;last=false;render()};
 $('first').onclick=()=>{last=false;render()};
 $('last').onclick=()=>{last=true;render()};
 $('language').onclick=()=>{ko=!ko;render()};
 render();
 (async()=>{
  try{
   groups=await Promise.all(sampleArchives.map(str=>ZipIndex.read(new Blob([Uint8Array.from(atob(str),c=>c.charCodeAt(0))]))));
   render();
  }catch{failed=true;render()}
 })();
})();
