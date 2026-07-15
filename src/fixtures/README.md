# fixtures — 계약 검증용 더미 JSON

통합 계약서(PART 8·9·10)의 예시 JSON을 파일로 고정한 것.
프론트 타입(`src/types/`)과의 구조 일치를 `validate.ts`가 컴파일 타임에 검증한다.

| 파일 | 계약서 대응 | 용도 |
| --- | --- | --- |
| `turn_success.json` | PART 9 | 정상 턴 출력 (확장 필드는 빈 값) |
| `turn_extended.json` | PART 9 확장 | timeline·resilience·improved_answer·presentation 채워진 버전 |
| `turn_partial.json` | PART 10 | CV 실패 → vision_metrics=null, "일부 분석 불가" UI 테스트 |
| `turn_failed.json` | PART 10 | 분석 불가 → 재녹화 유도 UI 테스트 |
| `summary_first.json` | PART 8-3 | 첫 회차 (growth_narrative=null → "첫 연습입니다") |
| `summary_repeat.json` | PART 8-3 | 재연습 회차 (성장 서술 포함) |
| `doc_parse_output.json` | PART 8-1 | 문서 파싱 출력 (doc_id 발급) |

## 사용법 (B·C)

```ts
import { fixtures } from "@/fixtures/validate";

// 리포트 화면에서
const turn = fixtures.turnSuccess;       // 베이스 렌더
const turnExt = fixtures.turnExtended;   // 확장 섹션 렌더 테스트
```

## 원칙

- 이 파일들은 **AI 파트 더미 출력(`dump_fixtures.py`)을 받으면 그걸로 교체**한다.
  현재 버전은 통합 문서의 예시 JSON 기반.
- 수정은 담당 A만. 수정 시 노션 계약 변경 공지.
