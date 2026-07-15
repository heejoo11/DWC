/**
 * PART 11 — 백엔드 REST API 클라이언트 (스텁)
 * 담당 A: 반환 타입만 정확히. 내부 구현은 백엔드 준비 후.
 */
import type {
  AnalysisStatus,
  CreateSessionRequest,
  DocParseStatus,
  Session,
  SessionReport,
  TurnVideo,
  UserTrend,
} from "@/types/session";

const BASE = import.meta.env.VITE_API_BASE ?? "http://localhost:8000";

export async function createSession(req: CreateSessionRequest): Promise<Session> {
  // TODO(A): POST /sessions
  void req;
  throw new Error("not implemented");
}

export async function getSession(sessionId: string): Promise<Session> {
  // TODO(A): GET /sessions/{id}
  void sessionId;
  throw new Error("not implemented");
}

export async function uploadTurnRecording(
  sessionId: string,
  turnId: number,
  chunk: Blob,
): Promise<void> {
  // TODO(A): POST /sessions/{id}/turns/{n}/upload — presigned URL 방식 권장 (PART 11)
  // 백엔드 확정 필요: presigned 발급 → PUT 업로드 2단계인지, 직접 POST인지
  void sessionId; void turnId; void chunk;
  throw new Error("not implemented");
}

export async function uploadDocument(sessionId: string, docType: string, file: File): Promise<void> {
  // TODO(A): POST /sessions/{id}/documents
  void sessionId; void docType; void file;
  throw new Error("not implemented");
}

export async function getDocumentStatus(sessionId: string): Promise<DocParseStatus[]> {
  // TODO(A): GET /sessions/{id}/documents/status
  void sessionId;
  throw new Error("not implemented");
}

export async function startAnalysis(sessionId: string): Promise<void> {
  // TODO(A): POST /sessions/{id}/analyze
  void sessionId;
  throw new Error("not implemented");
}

export async function getAnalysisStatus(sessionId: string): Promise<AnalysisStatus> {
  // TODO(A): GET /sessions/{id}/status — STEP 6 화면이 폴링
  void sessionId;
  throw new Error("not implemented");
}

export async function getReport(sessionId: string): Promise<SessionReport> {
  // TODO(A): GET /sessions/{id}/report
  void sessionId;
  throw new Error("not implemented");
}

export async function getTurnVideo(sessionId: string, turnId: number): Promise<TurnVideo> {
  // TODO(A): GET /sessions/{id}/turns/{n}/video — presigned URL
  void sessionId; void turnId;
  throw new Error("not implemented");
}

export async function getUserTrend(userId: string): Promise<UserTrend> {
  // TODO(A): GET /users/{id}/trend — 회차별 성장 추이 (백엔드 집계)
  void userId;
  throw new Error("not implemented");
}

export { BASE };
