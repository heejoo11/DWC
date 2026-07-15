import { Link } from "react-router-dom";

/**
 * STEP 6: 분석 대기 (담당 C)
 * TODO: GET /sessions/{id}/status 폴링 → stages별 ✅/⏳ 표시
 * stages: stt / speech / content / vision / summary
 */
export default function AnalyzingPage() {
  return (
    <section>
      <h1>분석 중입니다...</h1>
      <p>TODO(C): stages 폴링 → 단계별 체크 표시</p>
      <Link to="/report">리포트 보기 →</Link>
    </section>
  );
}
