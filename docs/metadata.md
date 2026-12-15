# 콘텐츠 메타데이터

- 실험: `data/experiments.json` (`type: lab`, 추가 필드 `game_key`, `blocks9`)
- 원리·생각 한끗·스튜디오 글: `data/contents.json` (`type: article | thinking | studio`)
- 트랙: `data/tracks.json` (`modules`에 위 id를 순서대로)
- 국가 매핑: `data/curriculum/kr-2022.json`(지금), `us-ngss`·`uk`·`jp`·`cn`(3단계)

 검사: `python3 scripts/check_meta.py` (PR마다 자동 실행).

| 필드 | 값 | 설명 |
|---|---|---|
| `id` | `lab/pendulum` | 고유값. 진행 기록 저장 키와 같게 쓴다 |
| `type` | `lab` `article` `thinking` `studio` | 실험 / 원리 글 / 생각 한끗 / 스튜디오(AI·블렌더) |
| `path` | `/lab/pendulum/` | 사이트 주소 |
| `status` | `live` `draft` `planned` | `live`이면 페이지 파일이 있어야 함 |
| `title` | `{"ko": "...", "en": "..."}` | 언어별 제목 |
| `level` | `intro` `basic` `advanced` `expert` | 입문·기초·심화·전문 |
| `tracks` | `["everyday-waves"]` | 속한 트랙 id |
| `grade_band` | `e34` `e56` `m1` | `data/curriculum/kr-2022.json`의 학년군 |
| `curriculum_codes` | `[]` | 성취기준 코드. **원문 확인 후에만** 입력 |
| `concepts` | `["refraction"]` | 개념 태그. `data/glossary.json`에 있어야 함 |
| `duration_min` | `15` | 예상 학습 시간(분) |
| `audience` | `student` `teacher` `general` | 대상 |
| `video` | `{"ko": "유튜브ID", "en": null, "ja": null, "zh": null}` | 언어별 영상 슬롯 |
| `sns_axis` | `mechanism` `consumer` `thinking` | 살림한끗 3축 |
| `affiliate` | `true/false` | 쿠팡파트너스 링크 포함 여부. **실험·스튜디오·학생 대상이면 true 불가** |

화면 공통 문구는 `i18n/ko.json`에 키로 모은다. 다국어판은 `i18n/en.json` 등을 같은 키로 추가한다.
