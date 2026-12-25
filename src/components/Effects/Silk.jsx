import React from "react";

const hexToRgba = (hex, alpha) => {
  const clean = String(hex || "#7B7481").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return `rgba(123, 116, 129, ${alpha})`;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
};

const Silk = ({
  speed = 5,
  scale = 1,
  color = "#7B7481",
  rotation = 0,
  lightMode = false,
  className = "",
}) => {
  const dur = Math.max(10, Math.min(28, 30 / Math.max(speed * 0.35, 0.5)));

  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden pointer-events-none select-none ${
        lightMode ? "bg-[#f5f5f7]" : "bg-[#09090b]"
      } ${className}`.trim()}
      style={{ contain: "strict" }}
    >
      <div
        className="absolute -inset-[25%] will-change-transform"
        style={{
          transform: `rotate(${rotation}deg) scale(${Math.max(0.85, Math.min(1.5, scale))})`,
          background: `
            radial-gradient(ellipse 65% 50% at 25% 30%, ${hexToRgba(color, lightMode ? 0.35 : 0.45)} 0%, transparent 70%),
            radial-gradient(ellipse 70% 55% at 78% 72%, ${hexToRgba(color, lightMode ? 0.28 : 0.38)} 0%, transparent 72%),
            linear-gradient(125deg, transparent 15%, ${hexToRgba(color, lightMode ? 0.18 : 0.22)} 48%, transparent 80%)
          `,
          animation: `plgnm-silk-drift ${dur.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />
    </div>
  );
};

export default Silk;
