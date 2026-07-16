import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import type { SetupNavState } from "./SessionSetupPage";
import { InterviewSocket } from "@/api/wsClient";
import { startAnalysis, uploadTurnRecording } from "@/api/http";

type Phase = "question" | "answering" | "waiting";

/**
 * STEP 1~5: 면접 진행 (담당 B)
 * 질문 스트리밍(타이핑+TTS) → 답변 녹화(실시간 자막) → [답변 완료] → 꼬리질문 반복.
 * ※ 턴 종료는 오직 [답변 완료] 버튼. 침묵 감지(VAD)로 자동 종료하지 않는다.
 */
export default function InterviewPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navState = location.state as SetupNavState | null;

  const socketRef = useRef<InterviewSocket>(new InterviewSocket());
  const streamRef = useRef<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const turnIdRef = useRef(1);

  const [turnId, setTurnId] = useState(1);
  const [phase, setPhase] = useState<Phase>("question");
  const [questionText, setQuestionText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [transcriptText, setTranscriptText] = useState("");
  const [elapsedSec, setElapsedSec] = useState(0);
  const [wsError, setWsError] = useState<string | null>(null);
  const [currentSlide, setCurrentSlide] = useState(1);

  useEffect(() => {
    turnIdRef.current = turnId;
  }, [turnId]);

  // 소켓 연결 + 웹캠/마이크 준비
  useEffect(() => {
    if (!navState) return;
    const socket = socketRef.current;

    socket.connect(navState.sessionId);
    socket.onMessage((msg) => {
      switch (msg.type) {
        case "question_token":
          if (msg.turn_id !== turnIdRef.current) return;
          setPhase("question");
          setIsStreaming(true);
          setQuestionText((prev) => prev + msg.token);
          break;
        case "question_done":
          if (msg.turn_id !== turnIdRef.current) return;
          setIsStreaming(false);
          speak(msg.text);
          setPhase("answering");
          startRecording(msg.turn_id);
          break;
        case "transcript_partial":
        case "transcript_final":
          if (msg.turn_id !== turnIdRef.current) return;
          setTranscriptText(msg.text);
          break;
        case "error":
          setWsError(msg.message);
          break;
      }
    });

    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch((e) => {
        console.error(e);
        setWsError("카메라/마이크 접근에 실패했습니다.");
      });

    // 개발용: 실제 WS 백엔드 연결 전, 첫 질문 타이핑 효과를 리허설
    let mockTimer: ReturnType<typeof setTimeout> | undefined;
    if (import.meta.env.DEV) {
      mockTimer = setTimeout(() => socket.mockTokenStream(1), 500);
    }

    return () => {
      if (mockTimer) clearTimeout(mockTimer);
      socket.disconnect();
      mediaRecorderRef.current?.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      window.speechSynthesis?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navState?.sessionId]);

  // 답변(REC) 경과 시간
  useEffect(() => {
    if (phase !== "answering") return;
    setElapsedSec(0);
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  if (!navState) {
    return <Navigate to="/setup" replace />;
  }

  function speak(text: string) {
    // TODO(B): 서버 TTS 오디오 스트림이 계약에 추가되면 브라우저 TTS 대체 검토
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ko-KR";
    window.speechSynthesis.speak(utterance);
  }

  function startRecording(turn: number) {
    const stream = streamRef.current;
    if (!stream) return;
    const recorder = new MediaRecorder(stream);
    recorder.ondataavailable = (e) => {
      if (e.data.size === 0 || !navState) return;
      uploadTurnRecording(navState.sessionId, turn, e.data).catch((err) => console.error(err));
    };
    recorder.start(3000); // 3초마다 청크 업로드 (한 번에 올리면 오래 걸림)
    mediaRecorderRef.current = recorder;
  }

  function handleAnswerDone() {
    mediaRecorderRef.current?.stop();
    mediaRecorderRef.current = null;

    const endedTurn = turnIdRef.current;
    socketRef.current.send({ type: "turn_end", turn_id: endedTurn }); // ※ VAD 아님, 버튼으로만 종료

    setPhase("waiting");
    setQuestionText("");
    setTranscriptText("");
    setTurnId((t) => t + 1);

    if (import.meta.env.DEV) {
      setTimeout(() => socketRef.current.mockTokenStream(endedTurn + 1), 800);
    }
  }

  function handleSlideChange(next: number) {
    setCurrentSlide(next);
    socketRef.current.send({ type: "slide_change", slide: next });
  }

  function handleEndInterview() {
    startAnalysis(navState!.sessionId).catch((e) => console.error(e));
    navigate("/analyzing", { state: { sessionId: navState!.sessionId } });
  }

  return (
    <section>
      <h1>면접 진행 — 턴 {turnId}</h1>
      {wsError && <p style={{ color: "crimson" }}>{wsError}</p>}

      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 16 }}>
        <p style={{ fontWeight: 600 }}>🤖 면접관</p>
        {phase === "waiting" && !questionText && <p>다음 질문을 준비하고 있습니다...</p>}
        {navState.config.hide_question_text ? (
          <p>🎧 음성을 듣고 답변을 준비해주세요</p>
        ) : (
          <p>
            {questionText}
            {isStreaming && "▌"}
          </p>
        )}
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16 }}>
        {phase === "answering" && (
          <p style={{ color: "crimson", fontWeight: 600 }}>
            ● REC {String(Math.floor(elapsedSec / 60)).padStart(2, "0")}:
            {String(elapsedSec % 60).padStart(2, "0")}
          </p>
        )}
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{ width: "100%", maxWidth: 480, background: "#000" }}
        />
        {phase === "answering" && (
          <p style={{ marginTop: 8, borderTop: "1px solid #eee", paddingTop: 8 }}>
            {transcriptText}
          </p>
        )}
      </div>

      <button onClick={handleAnswerDone} disabled={phase !== "answering"} style={{ marginTop: 16 }}>
        답변 완료
      </button>

      {navState.config.mode === "presentation" && (
        <div style={{ marginTop: 16 }}>
          {/* TODO(B): pdf.js 슬라이드 뷰어로 교체 — 현재는 슬라이드 번호 placeholder */}
          <p>슬라이드 {currentSlide}</p>
          <button onClick={() => handleSlideChange(Math.max(1, currentSlide - 1))}>이전</button>
          <button onClick={() => handleSlideChange(currentSlide + 1)}>다음</button>
        </div>
      )}

      <br />
      <button onClick={handleEndInterview} style={{ marginTop: 24 }}>
        면접 종료 →
      </button>
    </section>
  );
}
