'use strict';
const by=id=>document.getElementById(id);
const lang=new URLSearchParams(location.search).get('lang');
let ko=lang==='ko'||(lang!=='en'&&navigator.language.startsWith('ko'));
let mode=0,open=false;
const t=(k,e)=>ko?k:e;
const labels=[['같은 크기','Equal sizes'],['다른 크기','Different sizes'],['대소문자','Letter case']];
const data=['{"day":12}','{"day":13}'];
const cases=[
  [['Trip/Sea.jpg.json',data[0].length],['Trip/Sea.jpg.json',data[1].length]],
  [['Trip/Sea.jpg',145200],['Trip/Sea.jpg',172900]],
  [['Trip/IMG.JPG',145200],['Trip/img.jpg',172900]]
];
const buttons=[...by('modes').querySelectorAll('button')];
function render(){
  const locale=ko?'ko':'en';
  document.documentElement.lang=locale;
  by('language').textContent=t('English','한국어');
  by('album').href='index.html?lang='+locale;
  by('album').textContent=t('← 앨범 예시','← Album demo');
  by('label').textContent=t('분할 폴더 비교 · 가상 파일','Archive parts · Fictional files');
  by('heading').textContent=document.title=t('두 폴더를 합쳐도 될까요?', 'Can you combine these folders?');
  by('lead').textContent=t('Google 포토 ZIP 두 개를 따로 풀었어요. 세 가지 예시를 눌러 복사 전에 확인할 점을 살펴보세요.', 'Imagine you extracted two Google Photos ZIPs separately. Choose an example to see what to check before copying.');
  by('modes').setAttribute('aria-label',t('예시 선택','Choose an example'));
  buttons.forEach((b,i)=>{b.textContent=t(...labels[i]);b.setAttribute('aria-pressed',String(mode===i));});
  const pair=cases[mode];
  const result=PairAudit.compareParts(pair.map(([name])=>[name]),pair.map(entry=>new Map([entry])));
  for(const [i,key] of ['left','right'].entries()){
    by(key).textContent=pair[i][0];
    by(key+'Size').textContent=pair[i][1].toLocaleString('en-US')+t('바이트',' bytes');
  }
  const risk=result.risks.length>0;
  const different=result.repeated[0]?.sizeStatus==='different';
  by('result').textContent=risk?t('저장할 때 겹칠 수 있는 이름','Names that may collide'):
    different?t('크기 다름','Different sizes'):t('내용 미확인','Contents unverified');
  by('explain').textContent=risk?t('대소문자를 구분하지 않는 저장 장치에서는 같은 경로예요. 두 사본을 별도 폴더에 보관하세요.', 'These paths collide on a case-insensitive drive. Keep the copies in separate folders.'):
    different?t('파일의 크기가 달라요. 어느 쪽이 원본인지 알 수 없으니 둘 다 남겨 두고 비교하세요.', 'The files differ in size. Keep both and compare them before deciding which to use.'):
    t('이름과 크기가 같아도 내용은 다를 수 있어요. 두 사본을 모두 보관하세요.', 'Matching names and sizes do not prove that the contents are identical. Keep both copies.');
  by('reveal').hidden=mode!==0;
  by('reveal').textContent=open?t('예시 내용 접기','Hide example'):t('가상 JSON 두 개 펼쳐 보기','Reveal both fictional JSONs');
  by('inside').hidden=!open;
  by('reveal').setAttribute('aria-expanded',String(open));
  by('one').textContent='001  '+data[0];
  by('two').textContent='002  '+data[1];
  by('reason').textContent=t('둘 다 10바이트지만 날짜 값은 12와 13으로 달라요. 가상 예시예요. ZIP 검사는 목록을 확인하며 JSON의 날짜를 판독하지 않아요.', 'Both are 10 bytes, but the day values are 12 and 13. These snippets are fictional. The ZIP check reads listings and does not parse the dates in JSON files.');
  by('zipDemo').href='zip.html?lang='+(ko?'ko':'en');
  by('zipDemo').textContent=t('압축 해제 전 ZIP 검사 체험 →','Try the ZIP check before extracting →');
  by('next').textContent=t('아직 압축을 풀지 않았나요? PC에서 사전판 앱만 풀고 index.html → ZIP 검사 → ZIP 선택을 누르세요. 같은 내보내기의 Google 포토 ZIP을 그대로 함께 고르세요.', 'Still have the original ZIPs? On your computer, extract only the preview app. Open index.html → Check ZIPs → Choose ZIPs and select the Google Photos ZIPs from one export together.');
  by('get').textContent=t('PC용 사전판 앱 받기 · rc.6','Download desktop preview · rc.6');
  by('feedback').textContent=t('체험 후 의견 남기기 ↗','Give feedback ↗');
  by('notice').textContent=t('이 페이지는 가상 파일만 사용해요. 예시만 봤다면 A, 내 파일로 결과를 확인했다면 C로 답할 수 있어요. 개인 정보는 올리지 마세요.', 'This demo uses fictional files only. Reply A for sample only or C for a result from your own export. Please omit personal information.');
}
buttons.forEach((b,i)=>{b.onclick=()=>{mode=i;open=false;render();};});
by('reveal').onclick=()=>{open=!open;render();};
by('language').onclick=()=>{ko=!ko;render();};
render();
