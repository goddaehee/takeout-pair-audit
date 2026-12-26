# Takeout Pair Audit · ZIP 목록 검사 실험판

1. 내려받은 실험판만 새 폴더에 풀고 index.html을 Chrome 등에서 여세요. 설치나 로그인이 필요 없어요.
2. **가상 예시 보기**로 네 가지 결과를 둘러보세요. 실제 ZIP 입력을 시험하려면 **ZIP 선택**으로 examples 폴더의 ZIP 세 개를 함께 고르세요. 예시 ZIP은 그대로 두세요.
3. 사진 경로 하나가 **판단 보류**로 나옵니다. 사진에 연결할 수 있는 JSON 두 개는 둘 다 67바이트지만 ZIP에 기록된 CRC32가 달라요. 두 사본을 보관하고 실제 날짜와 내용을 따로 확인하세요. ZIP 번호를 파일명과 연결하려면 **선택 순서와 ZIP 파일명**을 여세요. #은 그 ZIP 안의 목록 순번입니다.
4. 본인 자료는 같은 내보내기의 독립 ZIP들만 함께 선택하세요. 파일명에 내보내기 시각이 두 종류면 중단해요. 이름을 바꾼 ZIP은 본인이 묶음을 확인해야 합니다. 새 선택과 처음부터 버튼은 이전 결과를 지워요.

### 이름이 같으면 연결해도 될까요?

**이름만 같은 예시**에서 사진은 묶음 1, JSON은 묶음 2에 있어요. 경로가 두 번 등장하지 않아도 둘을 연결하기 전에 원본을 대조하세요. **겹친 사진·영상**과 **겹친 JSON**은 전체 경로가 같은 사본끼리 보여 줍니다. 연결할 사진이 없는 JSON도 경로가 겹치면 이 목록에 나옵니다. 같은 이름이라도 폴더가 다르면 반복 경로로 세지 않습니다.

### 한 폴더에 풀어도 될까요?

**한 ZIP 안에서 같은 경로가 반복되면 일괄 압축 해제를 멈추세요.** ZIP별로 다른 폴더에 풀어도 사본 하나가 덮어써질 수 있습니다. 원본 ZIP을 보관하고 ZIP 번호와 #순번을 함께 확인하세요.

**묶음 충돌 보기**를 누르세요. Cabin.jpg와 JSON이 두 묶음에 각각 있어요. 이름과 크기까지 같은데 검사값이 달라요. 같은 폴더에 풀면 한쪽이 덮어써질 수 있습니다. ZIP마다 별도 폴더를 사용하고 원본 ZIP을 보관하세요. Park.jpg는 다른 묶음에서만 JSON을 찾았으므로 참고 경로로 표시합니다. Lake.jpg는 같은 묶음의 다른 파트에서 후보를 찾았어요.

예시에서는 묶음 1의 파트 001과 003만 선택되어 있어요. 002를 내려받았는지 확인하세요. 실제로 파일이 없다고 단정할 수는 없어요. 마지막 파트 누락은 알 수 없으니 Takeout 다운로드 목록과 대조하세요. 파트는 파일명 끝의 번호이고 ZIP은 선택 목록의 순번입니다. 번호가 없는 묶음과 번호가 있는 묶음은 구분합니다. 파일명을 인식할 수 없으면 번호 공백을 계산하지 않으며 ZIP 간 후보는 보류합니다.

다른 ZIP과 같은 ZIP은 파일명으로 추정한 후보의 위치입니다. 후보 없음은 선택한 파일에서 규칙에 맞는 후보를 찾지 못했다는 뜻입니다. 보류는 사본, 여러 후보, 일부 이름만 일치하는 경우 등입니다. 원본을 삭제하거나 덮어쓰지 마세요. 같은 크기와 같은 CRC도 동일한 파일임을 보장하지 않아요. 이 화면은 ZIP에 적힌 값을 표시하며 실제 내용을 읽어 검사값을 다시 계산하지 않아요.

기기 안에서 ZIP의 끝부분과 목록을 읽습니다. 끝부분 탐색은 작은 파일의 본문과 겹칠 수 있습니다. 압축을 풀거나 전송하거나 수정하지 않아요. 지원 범위는 아래와 같습니다. 실제 사용자 백업은 아직 검증하지 않았습니다. 피드백에 경로, 사진, 화면 캡처를 넣지 마세요.

# Offline ZIP preview

Extract the app package into one folder and open index.html. Switch to English if needed. Try the sample or choose all three ZIPs in examples together without extracting them. Expect one media path marked Review with two 67-byte JSON candidates and different recorded CRC32 values. Keep both copies. Expand ZIP filenames in selection order to identify the archives. The # number is the entry position within an archive.

Choose **Same name, wrong series**. One ZIP contains a photo and the other contains a similarly named JSON. No paths repeat, but the series differ. Check before pairing them. Repeated JSON includes paths without matching media. Identical filenames in different folders are separate paths.

**Pause bulk extraction if a path repeats inside one ZIP.** Even a separate folder per ZIP can lose a copy. Keep the original archives and check the ZIP number and # entry number for each copy.

Select **Try a series collision**. Both series have Cabin.jpg and its JSON. Extracting into the same folder could overwrite files. Keep every archive and extract each into its own folder. Park.jpg has a possible sidecar in another series, shown for review only. Lake.jpg has a candidate in a different part of the same series. Part 002 of series 1 is absent from this selection. Compare the filenames with the Takeout download list, especially the last part. Part numbers come from filenames. ZIP numbers refer to selection order.

Select standalone ZIPs from one Google Photos export at a time. Names suggest candidates only. No match does not establish loss. Equal checksums and sizes do not prove two files are identical. The app reads listings and footer ranges locally, which may overlap payloads in small archives. No extraction, rewriting, upload or integrity verification. Do not delete or overwrite originals. Tests used synthetic data only.

- 최대 100 ZIP · 600,000 files total · 60 million UTF-16 path units total · 64 MiB listing and 500,000 entries including folders per ZIP.
- ASCII or flagged UTF-8 names. Standard ZIP and some ZIP64 layouts. No multi-volume archives.
- MIT · Copyright 2026 goddaehee. Synthetic files in examples contain no personal photos.

### 표기 충돌 가능 경로 / Possible spelling collisions

한 ZIP 안에서 이름의 대소문자, 그리스어 시그마(ς·σ) 또는 유니코드 정규화 형식만 다른 사진·영상·JSON 경로를 따로 표시합니다. 예를 들어 같은 한글 이름도 NFC와 NFD 두 형태로 저장될 수 있습니다. 화면에서 같아 보이면 ZIP 번호와 #순번으로 사본을 구별하세요. 저장 장치나 압축 도구에 따라 두 경로가 같은 파일로 취급될 수 있습니다. 원본을 보관하고 일괄 압축 해제를 멈추세요. 겹친 JSON의 기존 수치는 철자까지 같은 경로에 한정됩니다.

The spelling filter lists media and JSON paths that differ inside one ZIP but match after NFC normalization, lowercasing, treating ς and σ alike, and NFC normalization again. It includes JSON without matching media. A drive or extractor may treat these names as identical. Keep the original ZIP and pause bulk extraction. Compare the ZIP and # entry numbers when names look alike. Exact-repeat totals stay separate. The comparison cannot predict every filesystem's naming rules.
