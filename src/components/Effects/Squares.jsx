import React, { useEffect, useRef } from "react";

const DEFAULT_COLOR = [250, 148, 25];

const Squares = ({
  color = DEFAULT_COLOR,
  squareSize = 46,
  speed = 0.35,
  lineAlpha = 0.22,
  hoverAlpha = 0.24,
  vignetteColor = "rgba(22,23,27,0.72)",
  className = "",
}) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let offset = 0;
    let vignette = null;
    const mouse = { x: -9999, y: -9999 };
    const [r, g, b] = color;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      vignette = ctx.createRadialGradient(
        width / 2, height / 2, 0,
        width / 2, height / 2, Math.hypot(width, height) / 2
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, vignetteColor);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const s = squareSize;
      const startX = -(offset % s) - s;
      const startY = -(offset % s) - s;

      const hx = Math.floor((mouse.x - startX) / s);
      const hy = Math.floor((mouse.y - startY) / s);

      if (mouse.x > -9000) {
        const fx = startX + hx * s;
        const fy = startY + hy * s;
        ctx.fillStyle = `rgba(${r},${g},${b},${hoverAlpha})`;
        ctx.fillRect(fx, fy, s, s);
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(${r},${g},${b},${lineAlpha})`;
      ctx.beginPath();
      for (let x = startX; x < width + s; x += s) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, height);
      }
      for (let y = startY; y < height + s; y += s) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(width, y + 0.5);
      }
      ctx.stroke();

      if (vignette) {
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || now - last < 40) return;
      last = now;
      offset += speed * 2;
      draw();
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      if (reduceMotion) draw();
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reduceMotion) draw();
    });
    observer.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });

    if (reduceMotion) draw();
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [color, squareSize, speed, lineAlpha, hoverAlpha, vignetteColor]);

  return <canvas ref={canvasRef} className={`block h-full w-full ${className}`} />;
};

export default Squares;