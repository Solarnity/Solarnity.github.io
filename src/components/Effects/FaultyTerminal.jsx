import React, { useEffect, useRef } from "react";

const hexToRgb = (hex) => {
  const clean = String(hex || "#ffffff").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return [255, 255, 255];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

export default function FaultyTerminal({
  scale = 1,
  timeScale = 0.3,
  pause = false,
  scanlineIntensity = 0.3,
  tint = "#ffffff",
  brightness = 1,
  lightMode = false,
  className = "",
  style,
  ...rest
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [r, g, b] = hexToRgb(tint);

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let phase = 0;

    const cell = Math.max(14, Math.round(22 / Math.max(scale, 0.5)));

    const resize = () => {
      width = canvas.clientWidth || 300;
      height = canvas.clientHeight || 200;
      canvas.width = width;
      canvas.height = height;
    };

    const draw = () => {
      ctx.fillStyle = lightMode ? "#f8f8f8" : "#070707";
      ctx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      const baseAlpha = Math.min(0.45, 0.28 * brightness);

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const wave =
            Math.sin(x * 0.42 + phase * 1.1) *
            Math.cos(y * 0.38 - phase * 0.85) *
            0.5 +
            0.5;
          if (wave < 0.35) continue;
          const a = ((wave - 0.35) / 0.65) * baseAlpha;
          ctx.fillStyle = `rgba(${r},${g},${b},${a.toFixed(3)})`;
          ctx.fillRect(x * cell + 2, y * cell + 2, cell - 4, cell - 4);
        }
      }

      if (scanlineIntensity > 0) {
        ctx.fillStyle = lightMode
          ? `rgba(0,0,0,${(scanlineIntensity * 0.06).toFixed(3)})`
          : `rgba(0,0,0,${(scanlineIntensity * 0.32).toFixed(3)})`;
        for (let y = 0; y < height; y += 4) {
          ctx.fillRect(0, y, width, 1);
        }
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || pause || now - last < 66) return;
      last = now;
      phase += 0.04 * Math.max(timeScale, 0.05);
      draw();
    };

    resize();
    draw();
    const observer = new ResizeObserver(() => {
      resize();
      draw();
    });
    observer.observe(canvas);

    if (!reduceMotion && !pause) {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [scale, timeScale, pause, scanlineIntensity, tint, brightness, lightMode]);

  return (
    <div
      className={`w-full h-full relative overflow-hidden pointer-events-none ${className}`}
      style={style}
      {...rest}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
