'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const lang=new URLSearchParams(location.search).get('lang');
 let ko=lang==='ko'||(lang!=='en'&&navigator.language.startsWith('ko'));
 let shared=false,groups,failed=false;
 const t=(k,e)=>ko?k:e;
 function render(){
  document.documentElement.lang=ko?'ko':'en';
  $('language').textContent=t('English','한국어');
  $('folders').href='https://goddaehee.github.io/takeout-pair-audit/parts.html?lang='+(ko?'ko':'en');
  $('folders').textContent=t('이미 폴더에 풀었다면 →','Already extracted? →');
  $('label').textContent=t('Google 포토 · 가상 ZIP 2개','Google Photos · 2 sample ZIPs');
  $('title').textContent=document.title=t('이 JSON은 이 사진의 기록일까요?', 'Does this JSON belong to this photo?');
  $('intro').textContent=t('JSON에는 사진의 촬영일과 위치가 담길 수 있어요. 두 번째 ZIP의 묶음을 바꿔 보세요. 사진과 JSON은 그대로예요.', 'A JSON file can hold the date and location of a photo. Switch the second ZIP between series. The photo and JSON stay the same.');
  $('controls').setAttribute('aria-label',t('두 번째 ZIP 선택','Choose the second ZIP'));
  $('cross').textContent=t('서로 다른 묶음','Different series');
  $('same').textContent=t('같은 묶음의 다른 파트','Same series, different parts');
  $('cross').setAttribute('aria-pressed',String(!shared));
  $('same').setAttribute('aria-pressed',String(shared));
  $('download').textContent=t('내 ZIP 검사용 앱 받기 · rc.6','Download the offline app · rc.6');
  $('usage').textContent=t('PC에서 앱 ZIP만 풀고 index.html → ZIP 검사 → ZIP 선택을 누르세요. 같은 내보내기의 Google 포토 ZIP은 풀지 않고 함께 고르세요.', 'On your computer, extract only the app ZIP. Open index.html → Check ZIPs → Choose ZIPs. Select the original ZIPs from one Google Photos export together.');
  $('feedback').textContent=t('의견 남기기 ↗','Give feedback ↗');
  $('request').textContent=t('공개 댓글에는 파일명이나 화면 캡처를 넣지 마세요.', 'Leave filenames and screenshots out of public comments.');
  $('privacy').textContent=t('이 체험은 예시만 사용해요. 앱은 기기에서 ZIP 목록과 끝부분을 읽어요. 원본은 모두 보관하세요. 한 ZIP 안에 같은 경로가 두 번 보이면 일괄 압축 해제를 멈추세요. ZIP별로 폴더를 나눠도 사본이 덮어써질 수 있어요.', 'This demo uses sample files only. The app reads ZIP listings and footers locally. Keep every original. If a path repeats inside one ZIP, pause bulk extraction. Even with a folder per ZIP, one copy can overwrite another.');
  if(failed||!groups){
   $('display').hidden=true;
   $('controls').hidden=true;
   $('status').textContent=failed?t('예시를 불러오지 못했어요.','Could not load the sample.'):t('목록을 읽고 있어요…','Reading listings…');
   $('explain').textContent='';return;
  }
  const names=['1-001',shared?'1-002':'2-001'].map(n=>'takeout-20260101T000000Z-'+n+'.zip');
  const report=SourceMapAudit.compare(groups,names),row=report.rows[0];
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
 $('language').onclick=()=>{ko=!ko;render()};
 $('cross').onclick=()=>{shared=false;render()};
 $('same').onclick=()=>{shared=true;render()};
 render();
 (async()=>{
  try{
   groups=await Promise.all(sampleArchives.map(str=>ZipIndex.read(new Blob([Uint8Array.from(atob(str),c=>c.charCodeAt(0))]))));
   render();
  }catch{failed=true;render()}
 })();
})();
