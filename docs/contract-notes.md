# 계약 결정 로그 (담당 A) — 노션 "결정 로그"에 옮겨 적을 것

문서가 답을 주지 않아 A가 임의로 정한 것들. PR 리뷰·백엔드/AI 확인 필요.

## 확인 필요 (미해결)

| # | 질문 | 내 임시 결정 | 확인 대상 |
| --- | --- | --- | --- |
| 1 | `partial`(CV 실패)일 때 `scores.vision`은? 0으로 채움 vs scores 자체 null | vision=0, total은 재계산된 값으로 가정 (`turn_partial.json` 참고) | AI |
| 2 | `failed`일 때 출력 모양 — AI demo.py에 failed 케이스 없음 | 분석 필드 전부 null (`turn_failed.json`) | AI (failed 더미 요청함) |
| 3 | `errors` 필드가 success 출력에도 존재? | optional(`errors?`)로 정의 — success엔 없어도 됨 | AI |
| 4 | PART 8-1 문서 파싱 출력의 `errors[]` 요소 구조 | `{module?, code, message}`로 가정 | AI |
| 5 | `POST /sessions` 응답 바디 형태 | `{session_id}`만 가정 (`Session` 타입 최소 정의) | 백엔드 |
| 6 | WS 하행 `error`의 `code` 목록 — PART 10 코드와 동일한지 | string으로 열어둠 | 백엔드·AI |
| 12 | `GET /users/{id}/trend` 응답 스키마 — 문서에 없음 | PART 8-3 past_sessions 모양 기반 가정 (`UserTrend` 타입) | 백엔드 |
| 13 | 턴 녹화 업로드 방식 — presigned 발급 후 PUT 2단계인지 직접 POST인지 | 함수 시그니처만 정의, 방식 미정 | 백엔드 |

## 결정 완료 (근거 있음)

| # | 결정 | 근거 |
| --- | --- | --- |
| 7 | 턴 종료는 버튼(turn_end), VAD 아님 | 문서 PART 7 확정 사항 |
| 8 | 텍스트 숨김 분기는 프론트 렌더링에서만 | 문서 PART 7: "AI·백엔드 변경 없음" |
| 9 | 확장 필드는 스키마에 항상 존재, 값만 null/[] | 문서 🔒 규칙 6 |
| 10 | fixtures 구조 검증은 Widen 방식 (JSON import가 리터럴을 string으로 넓히는 TS 제약 때문) | `fixtures/validate.ts` 주석 참고 |
| 11 | `environment_quality`는 프론트가 판정해 세션 생성 시 전송, AI는 통과만 | 문서 PART 14 체크리스트 |

## AI 파트에 요청할 것

- [ ] `dump_fixtures.py` 실행 결과 JSON 공유 (현재 fixtures는 문서 예시 기반 → 실물로 교체 예정)
- [ ] failed 케이스 더미 추가
- [ ] `schemas.py` ↔ `src/types/turn.ts` 상호 필드 대조 (특히 위 1·3·4번)
