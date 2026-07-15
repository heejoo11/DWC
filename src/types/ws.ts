/**
 * PART 7 — 실시간 WebSocket 이벤트 (경로 A)
 * WS /ws/interview/{session_id}
 */

/** 상행: 프론트 → 백엔드 */
export type WsUp =
  | { type: "audio_chunk"; seq: number; data: string } // base64 PCM 16kHz mono
  | { type: "turn_end"; turn_id: number } // [답변 완료] 버튼 (VAD 아님)
  | { type: "slide_change"; slide: number }; // 발표 모드만

/** 하행: 백엔드 → 프론트 */
export type WsDown =
  | { type: "transcript_partial"; turn_id: number; text: string }
  | { type: "transcript_final"; turn_id: number; text: string }
  | { type: "question_token"; turn_id: number; token: string } // 타이핑 효과
  | { type: "question_done"; turn_id: number; text: string } // → TTS 재생
  | { type: "error"; code: string; message: string };

/**
 * 텍스트 숨김 모드(hide_question_text=true):
 * 서버는 평소대로 question_token/done을 보냄.
 * 프론트가 렌더링만 건너뛰고 TTS만 재생. ← 분기는 전적으로 프론트 책임
 */
