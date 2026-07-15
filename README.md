# interview-coach-front

AI 면접·발표 코칭 서비스 프론트엔드 스켈레톤 (1주차)

## 실행

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # 타입 검증 포함
```

## 폴더 구조와 담당

```
src/
  types/        # 계약 타입 (PART 7·9·10·11) — 담당 A 전용, 수정은 A만
  fixtures/     # AI 더미 JSON — 계약 검증 기준물
  api/          # REST·WebSocket 클라이언트 스텁 — 담당 A
  pages/        # 화면 6개 — 설정~면접(B), 분석~추이(C)
  components/   # 공통 컴포넌트
```

## 브랜치

- `main` — 항상 실행 가능한 상태 유지. 직접 푸시 금지, PR + 승인 1명
- `feat/contracts` — 담당 A (타입·fixtures·API/WS 스텁)
- `feat/interview` — 담당 B (세션 설정·장치 테스트·면접 화면)
- `feat/report` — 담당 C (분석 대기·리포트·성장 추이)

## 다른 파트 안내

- **백엔드**: `src/types/`가 프론트가 가정하는 계약입니다. Pydantic 모델과 대조해주세요.
- **AI**: 출력 JSON을 `src/fixtures/`의 더미와 대조해주세요.

## 규칙 (통합 계약서 준수)

1. 타입·필드명 변경은 A를 거쳐서, 변경 시 노션 공지
2. 턴 종료는 [답변 완료] 버튼 (VAD 아님)
3. 빈 필드는 안 그림: `timeline=[]`, `resilience=null`, `presentation=null`이면 섹션 숨김
4. 모든 타임스탬프는 턴 시작 기준 상대 초(float)
