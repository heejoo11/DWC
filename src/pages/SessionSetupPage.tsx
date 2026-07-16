import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSession, uploadDocument, getDocumentStatus } from "@/api/http";
import type { CreateSessionRequest, DocParseState, PressureLevel } from "@/types/session";

/**
 * 페이지 간 전달 상태 — DeviceTestPage·InterviewPage가 이어받는다.
 * (environment_quality는 아직 null: STEP 0-4 장치 테스트에서 채워짐)
 */
export interface SetupNavState {
  sessionId: string;
  config: CreateSessionRequest;
}

const JOB_ROLES = [
  "백엔드 개발자",
  "프론트엔드 개발자",
  "데이터 분석가",
  "AI/ML 엔지니어",
  "기획/PM",
];
const MAX_POLL_ATTEMPTS = 30; // 2초 * 30 = 60초 타임아웃

type Step = "mode" | "config" | "parsing";

/**
 * STEP 0-1 ~ 0-3: 모드 선택 → 세션 설정 → 문서 파싱 대기 (담당 B)
 */
export default function SessionSetupPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("mode");
  const [mode, setMode] = useState<CreateSessionRequest["mode"]>("interview");
  const [jobRole, setJobRole] = useState(JOB_ROLES[0]);
  const [pressureLevel, setPressureLevel] = useState<PressureLevel>("mild");
  const [hideQuestionText, setHideQuestionText] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const [parseStatus, setParseStatus] = useState<DocParseState | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0] ?? null);
  }

  async function handleStart() {
    setSubmitting(true);

    const config: CreateSessionRequest = {
      job_role: jobRole,
      pressure_level: pressureLevel,
      mode,
      hide_question_text: hideQuestionText,
      environment_quality: null, // STEP 0-4에서 확정
    };

    // 백엔드 미연동 상태 대비: 세션 생성 실패 시 더미 session_id로 대체하고 계속 진행
    let sessionId = "sess_local_dummy";
    try {
      const session = await createSession(config);
      sessionId = session.session_id;
    } catch (e) {
      console.warn("createSession 실패, 더미 session_id로 대체합니다.", e);
    }

    if (file) {
      setStep("parsing");
      try {
        await uploadDocument(
          sessionId,
          mode === "presentation" ? "presentation" : "portfolio",
          file,
        );
        await pollDocumentStatus(sessionId);
      } catch (e) {
        console.warn("문서 업로드/파싱 실패, 화면 진행은 계속합니다.", e);
      }
    }

    setSubmitting(false);
    navigate("/device-test", { state: { sessionId, config } satisfies SetupNavState });
  }

  async function pollDocumentStatus(sessionId: string) {
    const timer = setInterval(() => setElapsed((s) => s + 2), 2000);
    try {
      for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
        const list = await getDocumentStatus(sessionId);
        const doc = list.find(
          (d) => d.doc_type === (mode === "presentation" ? "presentation" : "portfolio"),
        );
        if (doc?.status === "ready" || doc?.status === "failed") {
          setParseStatus(doc.status);
          return;
        }
        await new Promise((r) => setTimeout(r, 2000));
      }
      setParseStatus("failed"); // 타임아웃 — 실패로 취급하되 진행은 막지 않음
    } finally {
      clearInterval(timer);
    }
  }

  if (step === "mode") {
    return (
      <section>
        <h1>연습 모드를 선택해주세요</h1>
        <div style={{ display: "flex", gap: 16, marginTop: 24 }}>
          <button
            onClick={() => {
              setMode("interview");
              setStep("config");
            }}
            style={modeButtonStyle}
          >
            면접 연습
          </button>
          <button
            onClick={() => {
              setMode("presentation");
              setStep("config");
            }}
            style={modeButtonStyle}
          >
            발표 연습
          </button>
        </div>
      </section>
    );
  }

  if (step === "parsing") {
    return (
      <section>
        <h1>세션 설정</h1>
        {parseStatus === null && <p>자료를 읽는 중입니다... ({elapsed}초)</p>}
        {parseStatus === "ready" && <p>분석 완료! 장치 테스트로 이동합니다...</p>}
        {parseStatus === "failed" && <p>문서 분석에 실패했지만 계속 진행합니다...</p>}
      </section>
    );
  }

  return (
    <section>
      <h1>세션 설정</h1>
      <p>선택한 모드: {mode === "interview" ? "면접 연습" : "발표 연습"}</p>

      <div style={{ marginTop: 16 }}>
        <label htmlFor="job-role">직무 선택</label>
        <br />
        <select id="job-role" value={jobRole} onChange={(e) => setJobRole(e.target.value)}>
          {JOB_ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginTop: 16 }}>
        <p style={{ marginBottom: 4 }}>압박 강도 (꼬리질문의 집요함)</p>
        <button
          onClick={() => setPressureLevel("mild")}
          style={toggleButtonStyle(pressureLevel === "mild")}
        >
          순한맛
        </button>
        <button
          onClick={() => setPressureLevel("hot")}
          style={toggleButtonStyle(pressureLevel === "hot")}
        >
          매운맛
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <p style={{ marginBottom: 4 }}>텍스트 노출 (실제 면접관 질문 텍스트 숨김 여부)</p>
        <button
          onClick={() => setHideQuestionText(false)}
          style={toggleButtonStyle(!hideQuestionText)}
        >
          기본 모드
        </button>
        <button
          onClick={() => setHideQuestionText(true)}
          style={toggleButtonStyle(hideQuestionText)}
        >
          텍스트 숨김 모드
        </button>
      </div>

      <div style={{ marginTop: 16 }}>
        <label htmlFor="portfolio-upload">
          📎 {mode === "presentation" ? "발표자료" : "포트폴리오"} 업로드 (선택)
        </label>
        <br />
        <input id="portfolio-upload" type="file" accept=".pdf" onChange={handleFileChange} />
        {file && <p>"{file.name}" 업로드됨</p>}
      </div>

      <button onClick={handleStart} disabled={submitting} style={{ marginTop: 24 }}>
        {submitting ? "처리 중..." : "다음: 장치 테스트 →"}
      </button>
    </section>
  );
}

const modeButtonStyle: React.CSSProperties = {
  padding: "24px 32px",
  fontSize: 16,
  border: "1px solid #ccc",
  borderRadius: 8,
  background: "#fff",
  cursor: "pointer",
};

function toggleButtonStyle(active: boolean): React.CSSProperties {
  return {
    marginRight: 8,
    padding: "8px 16px",
    borderRadius: 6,
    border: active ? "2px solid #333" : "1px solid #ccc",
    background: active ? "#333" : "#fff",
    color: active ? "#fff" : "#222",
    cursor: "pointer",
  };
}
