# Google 포토 내보내기 파일 연결 점검

[가상 ZIP 두 개로 검사 체험하기](https://goddaehee.github.io/takeout-pair-audit/zip.html?lang=ko) · [한 폴더용 정식판 v0.2.0](https://github.com/goddaehee/takeout-pair-audit/releases/download/v0.2.0/takeout-pair-audit-v0.2.0.zip) · [사용 경험 남기기](https://github.com/goddaehee/takeout-pair-audit/issues/1) · [English](README.md)

## Google 포토 ZIP을 풀기 전 검사하기

[PC용 사전판 앱 받기 · rc.7](https://github.com/goddaehee/takeout-pair-audit/releases/download/v0.3.0-rc.7/takeout-pair-audit-v0.3.0-rc.7.zip) · [가상 폴더로 웹 체험하기](https://goddaehee.github.io/takeout-pair-audit/parts.html?lang=ko)

[한글 이름 비교](https://goddaehee.github.io/takeout-pair-audit/zip.html?lang=ko#unicode)에서는 똑같이 보이는 바다.jpg.json 두 개가 저장 장치에 따라 한 경로로 합쳐질 수 있어요. 앱에서 **ZIP 검사 → 한글 이름 비교**를 누르고 ZIP 안의 #1과 #2를 확인하세요. 경고가 없어도 원본 ZIP을 보관하세요.

[가상 ZIP 체험](https://goddaehee.github.io/takeout-pair-audit/zip.html?lang=ko)에서 **한 ZIP 안의 중복**을 고르고 **기존 파일 유지**와 **덮어쓰기**를 바꿔 보세요. 폴더에 남는 JSON은 달라져도 원본 ZIP에는 두 사본이 모두 있어요. 내 ZIP을 검사할 때는 Takeout 다운로드 목록에서 마지막 번호를 대조하세요. 중간에 빈 번호가 없어도 마지막 파일이 빠졌을 수 있어요.

한 ZIP 안에 같은 경로가 두 번 보이면 일괄 압축 해제를 멈추세요. ZIP별로 폴더를 나눠도 사본이 덮어써질 수 있어요.

1. **앱 ZIP만** 풀고 **index.html → ZIP 검사**를 여세요. 사진 없이 체험하려면 **이름만 같은 예시**를 누르세요. 같은 이름의 사진과 JSON이 서로 다른 묶음에 있으면 연결을 보류합니다.
2. **ZIP 선택**에서 같은 내보내기로 받은 Google 포토 ZIP을 풀지 않고 한 번에 고르세요. 앱이 기기 안에서 ZIP 끝부분과 목록을 읽습니다. 원본은 모두 보관하세요.
3. 이미 ZIP마다 따로 풀어 두었다면 **분할 폴더 비교**에서 각 폴더를 하나씩 추가하세요. 바로 아래에 **Takeout**이 보이는 폴더를 고르세요.

[공개 피드백](https://github.com/goddaehee/takeout-pair-audit/issues/1)에는 예시만 체험했다면 **A**, 내 파일로 결과를 확인했다면 **C**로 답할 수 있어요. 내 ZIP 두 개 이상을 함께 검사했다면 **C · ZIP 2+**, 압축을 푼 폴더끼리 비교했다면 **C · 분할 비교**도 가능합니다. 사진·경로·캡처·JSON은 올리지 마세요.

## 정식판으로 한 폴더 검사하기

사진의 날짜와 위치를 다시 입히기 전에, 다른 앨범에 있는 동명의 JSON이나 여러 사진이 동시에 가리키는 JSON을 찾아봅니다. 정식판에서는 사진·동영상과 JSON의 **이름과 상대 경로만** 살펴봅니다. 파일을 열어 내용을 읽거나 외부로 보내거나 원본을 바꾸지 않습니다.

아래는 정식판에서 한 폴더를 검사하는 방법입니다.

1. 이 프로젝트의 ZIP 압축을 풀고 폴더 안의 **index.html**을 데스크톱 브라우저에서 엽니다. 나머지 파일도 함께 두세요. **예시로 체험하기**로 먼저 결과를 볼 수 있습니다.
2. Google 포토에서 받은 압축 파일도 모두 풉니다. **압축 푼 폴더 선택**에서 앨범들이 함께 들어 있는 상위 폴더를 지정합니다. 브라우저가 '업로드'라고 표시할 수 있지만 인터넷 연결 없이 쓸 수 있습니다.
3. 분류를 선택하고 파일 이름을 눌러 JSON 후보를 봅니다. 파일명의 일부로 검색할 수 있습니다. **건수만 저장**은 버전과 개수만 기록합니다.
4. 가져오기 도구가 어떤 JSON을 사용하는지 직접 확인합니다. 날짜·위치가 맞는지 확인할 때까지 원본을 보관하세요.

![만든 예시 이름을 사용한 검사 화면](docs/sample.png)

| 분류 | 직접 확인할 내용 |
|---|---|
| 후보 충돌 | 하나의 사진에 후보가 여러 개이거나, 여러 파일이 같은 JSON을 가리킵니다. |
| 다른 앨범 주의 | 경로에서 하이픈이나 편집 표시를 지우면 다른 앨범의 JSON이 선택될 가능성이 있습니다. 다른 분류와 겹치는 별도 경고입니다. |
| 후보 없음 | 같은 폴더에서 지원하는 후보를 찾지 못했습니다. 분할 압축을 빠짐없이 풀었는지 확인하세요. |
| 추정 후보 | 확장자가 생략됐거나 접미사가 잘렸거나 편집본일 수 있습니다. |
| 후보 한 개 | 이름 규칙에 맞는 후보가 하나입니다. 실제로 같은 사진의 정보인지는 확인해야 합니다. |

[`-modifié`](https://github.com/TheLastGimbus/GooglePhotosTakeoutHelper/issues/243), [`-bearbeitet`, `-ha editado`](https://github.com/simulot/immich-go/issues/162), `-edited`, `-edytowany`, `-editado`, `-bewerkt`, `-編集済み`처럼 편집 표시가 온전히 남아 있으면 원본용 JSON을 추정 후보로 보여 줍니다. `-edi` 같은 일부 글자만으로 추측하지 않습니다. 복사본 번호와 `.json` 앞에서 이름이 UTF-16 기준 46단위로 잘렸을 때는 확장자 또는 확장자 앞 한 글자까지만 누락을 허용합니다. 여러 파일이 같은 JSON을 가리키면 후보 충돌로 표시합니다. Live Photo 동영상과 사진은 연결하지 않습니다.

사진과 JSON의 대소문자나 유니코드 표기가 다르거나 지원하지 않는 편집 표시가 붙거나 이름이 더 짧게 잘리면 놓칠 수 있습니다. 선택한 폴더 밖, 실제 촬영 정보, 메타데이터의 정확성, 백업의 완전성은 확인할 수 없습니다. 자동으로 날짜를 수정하거나 파일을 옮기지 않습니다.

## 참여하기

[이슈 작성](https://github.com/goddaehee/takeout-pair-audit/issues/new) 시 실제 이름과 사진, 원본 JSON, 결과 화면을 올리지 마세요. 가상의 이름으로 번호·확장자·구두점만 재현하고 기대한 결과와 실제 결과를 적어 주세요. 명령줄 사용법과 검사 범위는 [영문 설명](README.md)에 있습니다.

[MIT 라이선스](LICENSE) · OpenAI Codex의 도움을 받아 개발했습니다.
