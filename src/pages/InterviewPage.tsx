import { Link } from "react-router-dom";

/**
 * STEP 1~5: 면접 진행 (담당 B)
 * TODO: 질문 표시 영역(타이핑 효과) + hide_question_text 분기 + TTS
 * TODO: 웹캠 화면 + 실시간 자막(transcript_partial)
 * TODO: MediaRecorder 턴 단위 녹화 + 청크 업로드
 * TODO: [답변 완료] 버튼 → ws.send({ type: "turn_end", turn_id })  ※ VAD 아님
 * TODO: 발표 모드 — pdf.js 슬라이드 뷰어 + slide_change 전송
 */
export default function InterviewPage() {
  return (
    <section>
      <h1>면접 진행</h1>
      <p>🤖 TODO(B): 질문 영역 (question_token 타이핑 효과)</p>
      <p>📹 TODO(B): 웹캠 + 실시간 자막</p>
      <button onClick={() => console.log("TODO: turn_end 전송")}>답변 완료</button>
      <br />
      <Link to="/analyzing">면접 종료 →</Link>
    </section>
  );
}
