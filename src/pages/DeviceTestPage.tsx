import { Link } from "react-router-dom";

/**
 * STEP 0-4: 장치 테스트 (담당 B)
 * TODO: getUserMedia 웹캠 미리보기 + 마이크 음량 게이지
 * TODO: 환경 체크(밝기·역광) → good/fair/poor 판정 → POST /sessions에 전송
 *       (경고만 표시, 시작은 막지 않음)
 */
export default function DeviceTestPage() {
  return (
    <section>
      <h1>장치 테스트</h1>
      <p>TODO(B): 웹캠 미리보기 / 마이크 게이지 / 환경 체크</p>
      <Link to="/interview">면접 시작 →</Link>
    </section>
  );
}
