import { Link } from "react-router-dom";

/**
 * STEP 0-1 ~ 0-3: 세션 설정 (담당 B)
 * TODO: 직무 선택, 압박 강도(mild/hot), 텍스트 숨김 토글, 문서 업로드 UI
 * TODO: 문서 업로드 시 파싱 대기 (status=ready 후 시작 가능)
 */
export default function SessionSetupPage() {
  return (
    <section>
      <h1>세션 설정</h1>
      <p>TODO(B): 직무 선택 / 압박 강도 / 텍스트 숨김 토글 / 문서 업로드</p>
      <Link to="/device-test">다음: 장치 테스트 →</Link>
    </section>
  );
}
