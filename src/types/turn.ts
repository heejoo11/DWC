/**
 * PART 9 — AI → 백엔드 턴 분석 출력 (핵심 계약)
 * 담당 A가 feat/contracts 브랜치에서 작성.
 * ⚠️ 필드명·타입·값 범위는 통합 계약서 PART 9 필드 사전과 1:1 대응.
 *    수정은 A만, 수정 시 노션 계약 변경 공지 필수.
 *
 * TODO(A): AI 파트 schemas.py 및 더미 JSON(fixtures)과 대조하며 확정
 */

export type TurnStatus = "success" | "partial" | "failed";
export type Mode = "interview" | "presentation";

export interface TurnResult {
  session_id: string;
  turn_id: number;
  mode: Mode;
  status: TurnStatus;

  transcript: Transcript | null;
  scores: Scores | null;
  content_detail: ContentDetail | null;
  speech_metrics: SpeechMetrics | null;
  vision_metrics: VisionMetrics | null; // partial(CV 실패) 시 null
  feedback: Feedback | null;
  next_question: string | null;

  // ── 확장 필드: 베이스 단계에선 빈 값, 4주차에 채워짐 ──
  timeline: TimelineEvent[]; // 빈 배열이면 마커 안 그림
  resilience: Resilience | null; // null이면 섹션 숨김
  improved_answer: string | null;
  presentation: PresentationAnalysis | null; // 발표 모드만

  model_versions: Record<string, string>;
  errors?: TurnError[]; // PART 10 — partial/failed일 때
}

export interface Transcript {
  text: string;
  words: { word: string; start: number; end: number }[]; // 턴 시작 기준 상대 초
}

/** 0~100 정수 */
export interface Scores {
  content: number;
  speech: number;
  vision: number;
  total: number;
}

/** 각 항목 1~5 정수 */
export interface ContentDetail {
  structure: number;
  star: number;
  evidence: number;
  relevance: number;
  closing: number;
  comment: string;
}

export interface SpeechMetrics {
  duration: number;
  syllables_per_min: number;
  silence_ratio: number; // 0.0~1.0
  filler_count: number;
  fillers: { word: string; count: number; timestamps: number[] }[];
}

export interface VisionMetrics {
  eye_contact_ratio: number; // 0.0~1.0
  head_movement: number; // 0.0~1.0
  expression_stability: number; // 0.0~1.0
  series: { t: number; gaze_off: boolean; head_yaw: number }[]; // 3fps
  environment_quality: "good" | "fair" | "poor" | null;
}

export interface Feedback {
  strength: string;
  weakness: string;
  recommendation: string;
  closing_feedback: string;
}

export interface TimelineEvent {
  start: number;
  end: number;
  events: string[]; // 예: "gaze_off_spike", "filler_spike"
  note: string;
}

export interface Resilience {
  baseline_window: [number, number];
  spike_at: number;
  recovery_seconds: number;
  trigger: string;
}

export interface PresentationAnalysis {
  current_slide: number;
  slide_mismatches: {
    slide: number;
    issue: "unexplained" | "conflict" | "no_evidence";
    question: string;
  }[];
  script_deviation: { skipped_slides: number[]; note: string } | null;
}

/** PART 10 에러 규약 */
export interface TurnError {
  module: string;
  code:
    | "AUDIO_TOO_SHORT"
    | "NO_SPEECH_DETECTED"
    | "NO_FACE_DETECTED"
    | "LOW_CONFIDENCE_FRAMES"
    | "STT_FAILED"
    | "LLM_FAILED"
    | "DOC_PARSE_FAILED"
    | "DOC_UNSUPPORTED_FORMAT"
    | "DOC_EMPTY";
  message: string;
}
