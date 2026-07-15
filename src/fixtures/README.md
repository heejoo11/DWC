# fixtures — 계약 검증용 더미 JSON

AI 파트 스켈레톤의 더미 출력(`dump_fixtures.py` 결과)을 그대로 저장하는 곳.
프론트 타입(`src/types/`)과의 일치 여부를 컴파일로 검증한다.

예정 파일:

- `turn_success.json` — PART 9 정상 출력
- `turn_partial.json` — PART 10 partial (vision_metrics=null)
- `turn_failed.json` — PART 10 failed (AI 파트에 요청 예정)
- `summary_first.json` — 첫 회차 (growth_narrative=null)
- `summary_repeat.json` — 재연습 회차 (성장 서술 포함)
- `doc_parse_output.json` — PART 8-1 문서 파싱 출력

사용 예 (타입 검증 겸용):

```ts
import turnSuccess from "@/fixtures/turn_success.json";
const _check: TurnResult = turnSuccess; // 컴파일 통과 = 계약 일치
```
