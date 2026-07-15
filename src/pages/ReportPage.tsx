import { Link } from "react-router-dom";

/**
 * STEP 7: 리포트 (담당 C)
 * TODO: fixtures의 턴 JSON을 import해서 렌더 (타입 검증 겸함)
 * TODO: 종합 점수 / 내용 세부(1~5) / 피드백 / 마무리 피드백
 * TODO: 빈 필드는 안 그림 —
 *   timeline.length > 0 일 때만 타임라인 섹션
 *   resilience !== null 일 때만 회복력 섹션
 *   improved_answer !== null 일 때만 개선 답변 카드
 *   status === "partial" 이면 "일부 분석 불가" 안내
 *   environment_quality === "poor" 이면 시선 분석 정확도 안내
 * TODO: 커스텀 비디오 플레이어 — 타임라인 마커 클릭 ↔ currentTime 양방향
 */
export default function ReportPage() {
  return (
    <section>
      <h1>리포트</h1>
      <p>TODO(C): 점수 / 타임라인 / 회복력 / 개선 답변 / 마무리 피드백</p>
      <Link to="/trend">성장 추이 →</Link>
    </section>
  );
}
