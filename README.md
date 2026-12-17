# 케이 사이언스 (K-Science)

과학을 만지고, 풀고, 즐기는 학습플랫폼. 라이브 사이트: https://meister77.com

## 구조 원칙
- 정적 HTML/CSS/JS, 빌드 도구 없음. 저장소 루트가 곧 사이트 루트다.
- 페이지는 `폴더/index.html` 형식으로 둔다 (예: `lab/pendulum/index.html` → `/lab/pendulum/`).
- 기존 URL(`/lab/…`, `/principles/`, `/privacy/`, `/terms/`)은 경로를 바꾸지 않는다.

## 폴더 구조
```
index.html              홈: 오늘의 실험 · 실험 카드 · 원리 카드
lab/                    가상 과학실험실 목록
  pendulum/             진자 주기 (줄 길이·각도 → 주기 그래프)
  refraction/           빛의 굴절 (입사각·굴절률 → 굴절각, 스넬 법칙)
  gas/                  기체 분자 운동 (온도·부피 → 분자 속력·압력)
principles/             원리 라이브러리 목록
about/                  소개
privacy/  terms/        ★ 수정·삭제 금지 (구글 OAuth 앱 게시 요건)
assets/site.css         공통 메뉴·하단 스타일
assets/game.js          미션·별·배지·퀴즈 공용 모듈 (진행은 localStorage)
data/                   메타데이터 (실험·글·트랙·용어집·교육과정 매핑)
i18n/                   언어 파일
scripts/                guard.sh (privacy/terms 보호), check_meta.py (메타데이터 검사)
docs/                   계획·메타데이터 규칙·Muse 연결 안내
```

실험 페이지는 9블록 표준을 따른다: 헤더 → 예측 퀴즈 → 시뮬레이션 → 미션 → 원리 설명 → 수업 활용 질문 → 교사 가이드 → 관련 영상 → 다음 실험.
관련 영상은 각 실험의 `.video-slot`(`data-video-ko`)에 영상 ID를 넣어 연결한다.

## 로컬 실행
빌드가 없으므로 저장소 루트에서 정적 서버만 띄우면 된다 (절대 경로 `/assets/…`를 쓰므로 파일을 직접 여는 대신 서버 사용).
```bash
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

## 검사
```bash
bash scripts/guard.sh origin/main   # privacy/, terms/ 변경 여부
python3 scripts/check_meta.py       # 메타데이터 형식
```
GitHub Actions(`.github/workflows/guard.yml`)가 PR과 main push마다 같은 검사를 돌린다.

## 배포
`main` 병합 시 Vercel이 자동 배포한다 (Muse 담당). PR마다 미리보기 배포가 만들어진다.

- Vercel 프로젝트: `edusub-private-uploader` (사이트 전용 프로젝트를 따로 두지 않는다)
- 도메인: `meister77.com`, `www.meister77.com`
- 설정: Framework "Other", 빌드 명령 없음, **Output Directory = 루트(`.`)**
- 주의: 출력 디렉터리를 `public` 등으로 바꾸면 배포가 실패한다 (PR #3·#4에서 겪은 문제).
- 이 프로젝트는 유튜브 업로드 앱의 구글 OAuth 등록에도 쓰인다. 프로젝트를 나누거나 도메인을 옮기면 `/privacy/`, `/terms/` 주소가 흔들릴 수 있으니 하지 않는다.

## 문서
- [작업 규칙](CONTRIBUTING.md): 역할 분담, 브랜치·커밋, 절대 규칙
- [과학 플랫폼 개발 계획 v2](docs/plan-v2.md): 2026-12-16 승인 (v1은 [docs/plan-v1.md](docs/plan-v1.md))
- [Muse 연결 안내](docs/muse-handoff.md): 배포 연결과 기존 사이트 파일 이전
- [콘텐츠 메타데이터](docs/metadata.md): 실험·글 등록 규칙과 검사

문의: meister8819@gmail.com
