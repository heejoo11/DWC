/**
 * PART 7 — WebSocket 클라이언트 (스텁)
 * 담당 A: 시그니처 확정. 실제 연결·재연결 로직은 2주차.
 *
 * mockTokenStream: 백엔드 WS 없이 타이핑 효과를 리허설하기 위한 가짜 토큰 스트림.
 */
import type { WsDown, WsUp } from "@/types/ws";

export class InterviewSocket {
  private handlers: ((msg: WsDown) => void)[] = [];

  connect(sessionId: string): void {
    // TODO(A): new WebSocket(`${WS_BASE}/ws/interview/${sessionId}`) + 재연결
    void sessionId;
  }

  send(msg: WsUp): void {
    // TODO(A): ws.send(JSON.stringify(msg))
    console.log("[ws stub] send:", msg);
  }

  onMessage(handler: (msg: WsDown) => void): void {
    this.handlers.push(handler);
  }

  disconnect(): void {
    // TODO(A)
  }

  /** 개발용: 질문 토큰 스트리밍 흉내 — B의 타이핑 효과 테스트에 사용 */
  mockTokenStream(turnId: number, text = "그 프로젝트에서 직접 해결한 문제는 무엇인가요?"): void {
    const chars = [...text];
    let i = 0;
    const timer = setInterval(() => {
      if (i < chars.length) {
        this.emit({ type: "question_token", turn_id: turnId, token: chars[i++] });
      } else {
        clearInterval(timer);
        this.emit({ type: "question_done", turn_id: turnId, text });
      }
    }, 50);
  }

  private emit(msg: WsDown): void {
    this.handlers.forEach((h) => h(msg));
  }
}
