import { useEffect, useState } from "react";
import { getUserTrend } from "@/api/http";
import type { UserTrend } from "@/types/session";

// TODO: userId 출처 B/A와 확인 필요 (인증 시스템 미확정)
const PLACEHOLDER_USER_ID = "user_local";

/**
 * STEP 8: 성장 추이 (담당 C)
 * - sessions=[] → "첫 번째 연습입니다" 표시
 * - sessions 있으면 회차별 점수 목록 렌더링
 * - growth_narrative는 UserTrend 스키마 미포함 → API 확정 후 추가 예정 (TODO)
 */
export default function TrendPage() {
  const [trend, setTrend] = useState<UserTrend | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    getUserTrend(PLACEHOLDER_USER_ID)
      .then(setTrend)
      .catch(() => setLoadError(true));
  }, []);

  return (
    <section>
      <h1>성장 추이</h1>

      {loadError && (
        <p style={{ color: "crimson" }}>성장 추이를 불러오지 못했습니다.</p>
      )}

      {!trend && !loadError && <p>불러오는 중...</p>}

      {trend && trend.sessions.length === 0 && (
        <p style={{ color: "#888" }}>첫 번째 연습입니다. 연습을 마치면 성장 추이가 표시됩니다.</p>
      )}

      {trend && trend.sessions.length > 0 && (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {trend.sessions.map((s) => (
            <li
              key={s.session_id}
              style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12, marginBottom: 12 }}
            >
              <p style={{ margin: "0 0 4px", fontWeight: 600 }}>{s.date}</p>
              <p style={{ margin: 0 }}>
                총점 {s.scores.total} — 내용 {s.scores.content} / 발화 {s.scores.speech} / 시선{" "}
                {s.scores.vision}
              </p>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "#555" }}>
                필러 {s.key_metrics.filler_count}회 / 시선 접촉률{" "}
                {Math.round(s.key_metrics.eye_contact_ratio * 100)}%
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
