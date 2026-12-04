# WOONIVERSE 알프스 문제풀이

[학생용 홈페이지 열기](https://sseunging.github.io/wooniverse-alps/)

건물이나 단원명을 누르면 문제 목록이 열립니다. PDF 문제지는 새 탭에서 보거나 내려받을 수 있고, HTML 문제풀이는 새 탭에서 실행됩니다. 현재 단원과 주제는 임시로 구성했으며, 파일이 없으면 **문제 준비 중**으로 표시됩니다.

## 문제 올리기

1. 파일 이름을 **단원 번호 + 밑줄 + 주제 이름**으로 정하세요. 같은 이름의 PDF와 HTML은 한 묶음으로 표시됩니다. 하나만 올려도 됩니다.
2. [저장소 첫 화면](https://github.com/SSeunging/wooniverse-alps)에서 **Add file → Upload files**를 누르세요.
3. 파일을 끌어 놓고 **Commit changes**로 `main` 브랜치에 저장하세요.
4. **Actions**에서 배포가 완료되면 학생용 홈페이지를 새로고침해 파일이 열리는지 확인하세요.

| 단원 바로가기 | PDF 문제지 예시 | HTML 문제풀이 예시 |
|---|---|---|
| [01 역학과 에너지](https://sseunging.github.io/wooniverse-alps/#problems/mechanics) | `01_힘의 합성.pdf` | `01_힘의 합성.html` |
| [02 전기와 자기](https://sseunging.github.io/wooniverse-alps/#problems/electromagnetism) | `02_전자기 유도.pdf` | `02_전자기 유도.html` |
| [03 파동과 빛](https://sseunging.github.io/wooniverse-alps/#problems/waves) | `03_렌즈와 상.pdf` | `03_렌즈와 상.html` |
| [04 현대 물리](https://sseunging.github.io/wooniverse-alps/#problems/modern) | `04_광전 효과.pdf` | `04_광전 효과.html` |

- 같은 단원의 파일은 같은 단원 번호로 시작합니다. 새 주제는 목록 끝에 자동으로 추가됩니다.
- `index.html` 옆 또는 `materials/` 폴더 바로 안에 올리세요. 중복되면 `index.html` 옆의 파일을 사용합니다.
- 기존 파일은 같은 위치에 같은 이름으로 덮어쓸 수 있습니다. HTML이 별도 그림, 코드 등을 불러오면 그 파일도 상대 경로에 맞춰 올리세요.

## 목록과 풀이 기록

`materials.js`에서 단원의 이름과 주제 목록을 바꿀 수 있습니다. 건물과 연결된 단원 4개의 순서 및 `id`는 유지하세요. 파일 이름을 바꾸기 어려우면 해당 주제의 `pdf`와 `html`에 `index.html` 기준 상대 경로를 직접 적으세요. 직접 지정한 파일이 우선 연결됩니다.

**풀이 완료**는 학생이 직접 누르고 다시 눌러 취소하는 표시입니다. 파일이 등록된 주제만 집계합니다. 단원과 주제 이름을 기준으로 같은 브라우저에만 기록되며, 공용 기기에서는 다른 사람이 표시한 내용이 보일 수 있습니다. 이 기능은 자동 채점이나 교사 제출을 지원하지 않습니다. 기존 주제를 다른 문제로 교체하면서 기록을 구분하려면 새 주제 이름을 쓰세요.

## 공개 전 확인

저장소와 홈페이지는 누구나 열 수 있습니다. 개인정보, 비공개 정답지, 배포 권한이 없는 교재는 올리지 마세요. HTML은 학생 기기에서 코드가 실행되므로 반드시 검토 후 공개하세요.

GitHub Pages 배포 시 Jekyll이 `file-index.js`의 목록을 생성합니다. `.nojekyll` 파일을 추가하지 마세요. HTML 문제는 Jekyll 머리말(`---`) 없이 올리세요. 오프라인에서는 수동으로 지정한 파일만 연결됩니다.

