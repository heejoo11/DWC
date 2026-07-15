/**
 * PART 8-3(세션 종합)·PART 11(세션 API) 관련 타입
 * TODO(A): AI schemas.py·백엔드 응답과 대조하며 확정
 */
import type { TurnResult } from "./turn";

export type PressureLevel = "mild" | "hot";
export type EnvironmentQuality = "good" | "fair" | "poor";

export interface CreateSessionRequest {
  job_role: string;
  pressure_level: PressureLevel;
  mode: "interview" | "presentation";
  hide_question_text: boolean;
  environment_quality: EnvironmentQuality | null;
}

export interface Session {
  session_id: string;
  // TODO(A): 백엔드 응답 확정 후 보강
}

/** PART 8-3 — 세션 종합 출력 */
export interface SessionSummary {
  session_id: string;
  status: "success" | "partial" | "failed";
  session_scores: { content: number; speech: number; vision: number; total: number };
  summary: {
    overall_comment: string;
    strengths: string[];
    weaknesses: string[];
  };
  growth_narrative: string | null; // 첫 회차면 null → "첫 연습입니다" 표시
  priority_improvement: string | null;
}

/** GET /sessions/{id}/report */
export interface SessionReport {
  session_id: string;
  turns: TurnResult[];
  summary: SessionSummary;
}

/** GET /sessions/{id}/status — STEP 6 로딩 화면 */
export type StageState = "queued" | "processing" | "completed" | "failed";

export interface AnalysisStatus {
  state: StageState;
  progress: number; // 0.0~1.0
  stages: {
    stt: StageState;
    speech: StageState;
    content: StageState;
    vision: StageState;
    summary: StageState;
  };
}

/** GET /sessions/{id}/turns/{n}/video */
export interface TurnVideo {
  turn_id: number;
  video_url: string; // presigned, 만료 있음
  expires_in: number;
}

/**
 * GET /users/{id}/trend — 회차별 성장 추이 (백엔드 집계)
 * ⚠️ 문서에 응답 스키마 없음 — PART 8-3 past_sessions 모양 기반 가정.
 *    백엔드 확정 후 수정 (contract-notes #12)
 */
export interface UserTrend {
  user_id: string;
  sessions: {
    session_id: string;
    date: string; // "2026-07-01"
    scores: { content: number; speech: number; vision: number; total: number };
    key_metrics: { filler_count: number; eye_contact_ratio: number };
  }[];
}

/** PART 8-1 — 문서 파싱 */
export type DocType = "portfolio" | "presentation" | "script";
export type DocParseState = "uploaded" | "parsing" | "ready" | "failed";

export interface DocParseStatus {
  doc_type: DocType;
  status: DocParseState;
  doc_id: string | null; // ready일 때 발급
}

/** PART 8-1 — AI 문서 파싱 출력 (백엔드 경유로 프론트가 볼 수 있는 형태) */
export interface DocParseOutput {
  session_id: string;
  doc_type: DocType;
  status: "success" | "failed";
  doc_id: string | null;
  parsed: {
    page_count: number;
    pages: {
      page: number;
      title: string;
      text: string;
      has_chart: boolean;
      numbers: string[];
    }[];
    full_text: string;
  } | null;
  errors: { module?: string; code: string; message: string }[];
}
