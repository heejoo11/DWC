import { Link, Navigate, Route, Routes } from "react-router-dom";
import SessionSetupPage from "./pages/SessionSetupPage";
import DeviceTestPage from "./pages/DeviceTestPage";
import InterviewPage from "./pages/InterviewPage";
import AnalyzingPage from "./pages/AnalyzingPage";
import ReportPage from "./pages/ReportPage";
import TrendPage from "./pages/TrendPage";

/**
 * 사용자 시나리오 흐름 (문서 STEP 0~8):
 * /setup → /device-test → /interview → /analyzing → /report → /trend
 */
export default function App() {
  return (
    <main>
      {/* 개발용 임시 네비게이션 — 실제 흐름 완성되면 제거 */}
      <nav style={{ display: "flex", gap: 12, marginBottom: 24, fontSize: 14 }}>
        <Link to="/setup">설정</Link>
        <Link to="/device-test">장치테스트</Link>
        <Link to="/interview">면접</Link>
        <Link to="/analyzing">분석중</Link>
        <Link to="/report">리포트</Link>
        <Link to="/trend">성장추이</Link>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/setup" replace />} />
        <Route path="/setup" element={<SessionSetupPage />} />
        <Route path="/device-test" element={<DeviceTestPage />} />
        <Route path="/interview" element={<InterviewPage />} />
        <Route path="/analyzing" element={<AnalyzingPage />} />
        <Route path="/report" element={<ReportPage />} />
        <Route path="/trend" element={<TrendPage />} />
      </Routes>
    </main>
  );
}
