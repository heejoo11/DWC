import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import type { SetupNavState } from "./SessionSetupPage";
import type { EnvironmentQuality } from "@/types/session";

/**
 * STEP 0-4: 장치 테스트 (담당 B)
 * 웹캠 미리보기 + 마이크 음량 게이지 + 간이 밝기 체크(good/fair/poor).
 *
 * ⚠️ 계약 상 environment_quality를 갱신하는 별도 엔드포인트가 없음
 *    (POST /sessions는 CreateSessionRequest 전체를 받는 세션 "생성" 전용).
 *    당장은 이 페이지에서 계산한 값을 다음 화면으로 들고 가서
 *    면접 시작 시점의 요청/기록에 포함시킨다. 백엔드 확정되면 교체.
 */
export default function DeviceTestPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const navState = location.state as SetupNavState | null;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const [micLevel, setMicLevel] = useState(0);
  const [micOk, setMicOk] = useState(false);
  const [environmentQuality, setEnvironmentQuality] = useState<EnvironmentQuality | null>(null);
  const [deviceError, setDeviceError] = useState<string | null>(null);

  useEffect(() => {
    if (!navState) return;

    let cancelled = false;

    async function setup() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;

        const audioCtx = new AudioContext();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const tick = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          const level = avg / 255;
          setMicLevel(level);
          if (level > 0.15) setMicOk(true);
          checkBrightness();
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } catch (e) {
        console.error(e);
        setDeviceError("카메라/마이크 접근에 실패했습니다. 브라우저 권한을 확인해주세요.");
      }
    }

    function checkBrightness() {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.videoWidth === 0) return;
      canvas.width = 32;
      canvas.height = 18;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
      }
      const brightness = sum / (data.length / 4);
      // TODO(B): 임시 휴리스틱. 실제 역광/저조도 판정은 4주차 CV 모듈 고도화 시 대체 검토
      if (brightness > 130 && brightness < 220) setEnvironmentQuality("good");
      else if (brightness > 80) setEnvironmentQuality("fair");
      else setEnvironmentQuality("poor");
    }

    setup();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close();
    };
  }, [navState]);

  if (!navState) {
    return <Navigate to="/setup" replace />;
  }

  function handleStartInterview() {
    if (!navState) return;
    navigate("/interview", {
      state: {
        sessionId: navState.sessionId,
        config: { ...navState.config, environment_quality: environmentQuality },
      } satisfies SetupNavState,
    });
  }

  return (
    <section>
      <h1>장치 테스트</h1>

      {deviceError && <p style={{ color: "crimson" }}>{deviceError}</p>}

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{ width: "100%", maxWidth: 480, borderRadius: 8, background: "#000" }}
      />
      <canvas ref={canvasRef} style={{ display: "none" }} />

      <div style={{ marginTop: 16 }}>
        <p>마이크에 대고 말해보세요</p>
        <div
          style={{
            width: 240,
            height: 12,
            background: "#eee",
            borderRadius: 6,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.min(micLevel * 100, 100)}%`,
              height: "100%",
              background: micOk ? "#2ecc71" : "#f39c12",
              transition: "width 80ms linear",
            }}
          />
        </div>
        <p>{micOk ? "✅ 마이크 정상" : "음성 대기 중..."}</p>
      </div>

      {environmentQuality && (
        <p style={{ marginTop: 8 }}>
          촬영 환경:{" "}
          {
            { good: "양호 ✅", fair: "보통 (조명을 확인해보세요)", poor: "역광/저조도 주의" }[
              environmentQuality
            ]
          }
        </p>
      )}

      <button onClick={handleStartInterview} disabled={!micOk} style={{ marginTop: 24 }}>
        면접 시작
      </button>
    </section>
  );
}
