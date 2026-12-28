import React, { useEffect, useState } from 'react';

export default function MicVisualizer({ active }) {
  const [levels, setLevels] = useState([6, 10, 14, 8, 16, 10, 6]);

  useEffect(() => {
    if (!active) return;
    const isTouch = /Android|iPad|iPhone|iPod/i.test(navigator.userAgent);
    if (isTouch) {
      // Avoid opening a second getUserMedia stream on mobile, which can block SpeechRecognition
      const id = setInterval(() => {
        setLevels([0, 1, 2, 3, 4, 5, 6].map(() => 5 + Math.floor(Math.random() * 13)));
      }, 140);
      return () => clearInterval(id);
    }

    let raf;
    let ctx;
    let stream;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 32;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const loop = () => {
          analyser.getByteFrequencyData(data);
          setLevels([0, 1, 2, 3, 4, 5, 6].map((i) => Math.max(4, Math.min(18, Math.round(((data[i] || 0) / 255) * 18)))));
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch {
        // Fallback bars if mic unavailable
      }
    })();
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (ctx) ctx.close().catch(() => {});
    };
  }, [active]);

  if (!active) return null;
  return (
    <div className="flex items-center gap-0.5 h-4" aria-hidden="true">
      {levels.map((h, i) => (
        <span key={i} className="w-1 bg-[#C84B31] rounded-xs transition-all duration-75" style={{ height: `${h}px` }} />
      ))}
    </div>
  );
}