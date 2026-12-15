# Muse 연결 안내

이 저장소(`orangescience-source/meister77-lab`, 비공개)는 meister77.com의 원본 저장소다. 지금은 문서와 검사 장치만 있고, **사이트 파일은 아직 없다.**

## Muse가 해 줄 일 (순서대로)

### 1. 현재 라이브 사이트 파일을 그대로 올리기 (최초 1회)
- 지금 meister77.com에 배포된 파일 전체를 **수정 없이** 저장소 루트에 올린다.
  - 예상 경로: `index.html`, `lab/index.html`, `lab/pendulum/`, `lab/refraction/`, `lab/gas/`, `principles/index.html`, `privacy/`, `terms/`, 그리고 CSS·JS·이미지 폴더
- 브랜치 `import/live-site`로 push하고 pull request를 연다. 커밋 메시지: `import: live site snapshot YYYY-MM-DD`
- 이 단계에서 `privacy/`, `terms/`는 **새로 추가**되는 것이라 검사가 막지 않는다. 내용은 라이브와 한 글자도 다르지 않아야 한다.
- 병합 후 라이브와 저장소가 같은지 확인한다(페이지 6개를 열어 비교).

### 2. 배포 연결
- 배포 원본을 이 저장소의 `main` 브랜치로 지정한다(호스팅 서비스의 GitHub 연동 또는 기존 배포 방식).
- 저장소 루트 = 사이트 루트. 빌드 명령 없음.
- `docs/`, `scripts/`, `.github/`, `README.md`, `CONTRIBUTING.md`는 배포에서 제외해도 된다(공개돼도 문제는 없지만 불필요).
- 연결 후 `main`에 병합될 때만 배포되는지 확인한다.

### 3. 확인 후 알려 줄 것
- 배포 방식(호스팅 서비스 이름, 자동 배포 여부)
- 라이브 사이트에서 쓰는 분석 도구가 있는지
- 사이트 파일 이전 완료 여부

## 이후 협업 방식
- Claude가 브랜치에서 작업하고 pull request를 연다.
- 검사 통과 후 병합 → Muse가 배포·라이브 검증.
- `privacy/`, `terms/` 수정·삭제가 포함된 변경은 검사에서 실패한다. 이 두 페이지를 바꿔야 할 일이 생기면 운영자가 직접 결정한다.
