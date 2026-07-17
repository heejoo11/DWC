import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { getReport, getTurnVideo } from "@/api/http";
import type { SessionReport } from "@/types/session";
import type { TurnResult } from "@/types/turn";

/**
 * STEP 7: 리포트 (담당 C)
 * - 빈 필드는 안 그림: timeline=[] / resilience=null / improved_answer=null / presentation=null
 * - status=partial → "일부 분석 불가" 배너
 * - vision_metrics.environment_quality=poor → 시선 정확도 안내
 * - 커스텀 비디오 플레이어: timeline 마커 클릭 ↔ video.currentTime 양방향
 */
export default function ReportPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navState = location.state as { sessionId: string } | null;

  const [report, setReport] = useState<SessionReport | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!navState) return;
    getReport(navState.sessionId)
      .then(setReport)
      .catch(() => setLoadError(true));
  }, [navState?.sessionId]);

  if (!navState) return <Navigate to="/setup" replace />;
  if (loadError) return <section><p style={{ color: "crimson" }}>리포트를 불러오지 못했습니다.</p></section>;
  if (!report) return <section><p>리포트를 불러오는 중...</p></section>;

  const { summary, turns } = report;

  return (
    <section>
      <h1>리포트</h1>

      {/* 세션 종합 */}
      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>종합 점수</h2>
        <p>
          내용 {summary.session_scores.content} / 발화 {summary.session_scores.speech} /
          시선 {summary.session_scores.vision} / 총점 {summary.session_scores.total}
        </p>
        <p>{summary.summary.overall_comment}</p>
        {summary.summary.strengths.length > 0 && (
          <div>
            <p style={{ fontWeight: 600 }}>강점</p>
            <ul>{summary.summary.strengths.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        )}
        {summary.summary.weaknesses.length > 0 && (
          <div>
            <p style={{ fontWeight: 600 }}>개선점</p>
            <ul>{summary.summary.weaknesses.map((w, i) => <li key={i}>{w}</li>)}</ul>
          </div>
        )}
        {summary.growth_narrative ? (
          <p style={{ marginTop: 12 }}>{summary.growth_narrative}</p>
        ) : (
          <p style={{ marginTop: 12, color: "#888" }}>첫 번째 연습입니다.</p>
        )}
        {summary.priority_improvement && (
          <p style={{ marginTop: 8 }}>다음 개선 포인트: {summary.priority_improvement}</p>
        )}
      </div>

      {/* 턴별 카드 */}
      {turns.map((turn) => (
        <TurnCard key={turn.turn_id} turn={turn} sessionId={report.session_id} />
      ))}

      <button onClick={() => navigate("/trend")} style={{ marginTop: 24 }}>
        성장 추이 →
      </button>
    </section>
  );
}

function TurnCard({ turn, sessionId }: { turn: TurnResult; sessionId: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [activeMarkerIdx, setActiveMarkerIdx] = useState<number | null>(null);

  useEffect(() => {
    getTurnVideo(sessionId, turn.turn_id)
      .then((v) => setVideoUrl(v.video_url))
      .catch(() => {}); // 비디오는 선택적 — 없어도 나머지 리포트는 정상 표시
  }, [sessionId, turn.turn_id]);

  function handleTimeUpdate() {
    if (!videoRef.current || turn.timeline.length === 0) return;
    const t = videoRef.current.currentTime;
    const idx = turn.timeline.findIndex((m) => t >= m.start && t <= m.end);
    setActiveMarkerIdx(idx >= 0 ? idx : null);
  }

  function seekTo(start: number) {
    if (!videoRef.current) return;
    videoRef.current.currentTime = start;
    videoRef.current.play().catch(() => {});
  }

  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 16 }}>
      <h3 style={{ marginTop: 0 }}>턴 {turn.turn_id}</h3>

      {/* 상태 배너 */}
      {turn.status === "partial" && (
        <p style={{ color: "#b45309", background: "#fef3c7", padding: "6px 10px", borderRadius: 4 }}>
          ⚠️ 일부 분석이 불가합니다
        </p>
      )}
      {turn.status === "failed" && (
        <p style={{ color: "crimson", background: "#fee2e2", padding: "6px 10px", borderRadius: 4 }}>
          ❌ 이 턴의 분석에 실패했습니다
        </p>
      )}

      {/* 환경 품질 경고 */}
      {turn.vision_metrics?.environment_quality === "poor" && (
        <p style={{ color: "#b45309" }}>
          ⚠️ 촬영 환경이 좋지 않아 시선 분석 정확도가 낮을 수 있습니다
        </p>
      )}

      {/* 점수 */}
      {turn.scores && (
        <p>
          내용 {turn.scores.content} / 발화 {turn.scores.speech} /
          시선 {turn.scores.vision} / 총점 {turn.scores.total}
        </p>
      )}

      {/* 내용 세부 (1~5점) — content_detail=null이면 숨김 */}
      {turn.content_detail && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontWeight: 600 }}>내용 세부 (1~5점)</p>
          <p>두괄식 {turn.content_detail.structure} / STAR {turn.content_detail.star} / 근거 {turn.content_detail.evidence} / 질문 적합성 {turn.content_detail.relevance}</p>
          {turn.content_detail.comment && <p style={{ fontSize: 13, color: "#555" }}>{turn.content_detail.comment}</p>}
        </div>
      )}

      {/* 피드백 — closing_feedback는 아래 마무리 섹션에서 별도 표시 */}
      {turn.feedback && (
        <div style={{ marginTop: 12 }}>
          <p><strong>강점:</strong> {turn.feedback.strength}</p>
          <p><strong>약점:</strong> {turn.feedback.weakness}</p>
          <p><strong>권장:</strong> {turn.feedback.recommendation}</p>
        </div>
      )}

      {/* 답변 마무리 평가 — content_detail.closing(점수) + closing_feedback(텍스트) */}
      {turn.content_detail && turn.feedback && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontWeight: 600 }}>답변 마무리 평가</p>
          <p>마무리 점수: {turn.content_detail.closing} / 5</p>
          <p style={{ fontSize: 13, color: "#555" }}>{turn.feedback.closing_feedback}</p>
        </div>
      )}

      {/* 비디오 플레이어 */}
      {videoUrl && (
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          style={{ width: "100%", maxWidth: 480, marginTop: 12, borderRadius: 8 }}
          onTimeUpdate={handleTimeUpdate}
        />
      )}

      {/* 타임라인 마커 — timeline=[]이면 섹션 안 그림 */}
      {turn.timeline.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontWeight: 600 }}>이벤트 타임라인</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {turn.timeline.map((marker, idx) => (
              <button
                key={idx}
                onClick={() => seekTo(marker.start)}
                style={{
                  padding: "4px 10px",
                  borderRadius: 4,
                  border: "1px solid #ccc",
                  background: activeMarkerIdx === idx ? "#333" : "#f5f5f5",
                  color: activeMarkerIdx === idx ? "#fff" : "#222",
                  cursor: "pointer",
                  fontSize: 13,
                }}
              >
                {marker.start}s — {marker.note}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 회복력 섹션 — resilience=null이면 숨김 */}
      {turn.resilience && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontWeight: 600 }}>회복력</p>
          <p>
            압박 시점 {turn.resilience.spike_at}s / 회복 시간 {turn.resilience.recovery_seconds}s
          </p>
        </div>
      )}

      {/* 개선 답변 — improved_answer=null이면 숨김 */}
      {turn.improved_answer && (
        <div style={{ marginTop: 12, background: "#f0fdf4", padding: 12, borderRadius: 6 }}>
          <p style={{ fontWeight: 600, marginTop: 0 }}>개선 답변 예시</p>
          <p style={{ margin: 0 }}>{turn.improved_answer}</p>
        </div>
      )}

      {/* 발표 분석 — presentation=null이면 숨김 */}
      {turn.presentation && (
        <div style={{ marginTop: 12 }}>
          <p style={{ fontWeight: 600 }}>발표 분석 (슬라이드 {turn.presentation.current_slide})</p>
          {turn.presentation.slide_mismatches.map((m, i) => (
            <p key={i} style={{ fontSize: 13 }}>
              슬라이드 {m.slide} — {m.issue}: {m.question}
            </p>
          ))}
          {turn.presentation.script_deviation && (
            <p style={{ fontSize: 13 }}>
              건너뛴 슬라이드: {turn.presentation.script_deviation.skipped_slides.join(", ")} —{" "}
              {turn.presentation.script_deviation.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
