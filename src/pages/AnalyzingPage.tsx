import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { getAnalysisStatus } from "@/api/http";
import type { AnalysisStatus, StageState } from "@/types/session";

const STAGE_KEYS: (keyof AnalysisStatus["stages"])[] = [
  "stt",
  "speech",
  "content",
  "vision",
  "summary",
];
const STAGE_LABELS: Record<keyof AnalysisStatus["stages"], string> = {
  stt: "음성 인식",
  speech: "발화 분석",
  content: "내용 분석",
  vision: "시선 분석",
  summary: "종합 리포트",
};

function stageIcon(state: StageState) {
  if (state === "completed") return "✅";
  if (state === "failed") return "❌";
  if (state === "processing") return "⏳";
  return "⬜";
}

/**
 * STEP 6: 분석 대기 (담당 C)
 * GET /sessions/{id}/status 3초 폴링 → stages별 아이콘 표시
 * completed → /report 자동 이동, failed → 수동 이동 버튼 노출
 */
export default function AnalyzingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navState = location.state as { sessionId: string } | null;

  const [status, setStatus] = useState<AnalysisStatus | null>(null);
  const [pollError, setPollError] = useState(false);

  useEffect(() => {
    if (!navState) return;

    const id = setInterval(async () => {
      try {
        const result = await getAnalysisStatus(navState.sessionId);
        setStatus(result);
        setPollError(false);
        if (result.state === "completed") {
          clearInterval(id);
          navigate("/report", { state: { sessionId: navState.sessionId } });
        } else if (result.state === "failed") {
          clearInterval(id);
        }
      } catch {
        setPollError(true);
      }
    }, 3000);

    return () => clearInterval(id);
  }, [navState?.sessionId]);

  if (!navState) return <Navigate to="/setup" replace />;

  return (
    <section>
      <h1>분석 중입니다...</h1>

      {pollError && (
        <p style={{ color: "crimson" }}>상태를 불러오지 못했습니다. 재시도 중...</p>
      )}

      <ul style={{ listStyle: "none", padding: 0, marginTop: 16 }}>
        {STAGE_KEYS.map((key) => (
          <li key={key} style={{ marginBottom: 8, fontSize: 16 }}>
            {status ? stageIcon(status.stages[key]) : "⬜"} {STAGE_LABELS[key]}
          </li>
        ))}
      </ul>

      {status?.state === "failed" && (
        <div style={{ marginTop: 16 }}>
          <p style={{ color: "crimson" }}>일부 분석에 실패했습니다.</p>
          <button
            onClick={() => navigate("/report", { state: { sessionId: navState.sessionId } })}
          >
            리포트 보기 →
          </button>
        </div>
      )}
    </section>
  );
}
