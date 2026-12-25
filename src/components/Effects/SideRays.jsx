import React, { useMemo } from "react";

const ORIGIN_ANCHORS = {
  "top-right": { x: "94%", y: "-8%", baseAngle: 225 },
  "top-left": { x: "6%", y: "-8%", baseAngle: 135 },
  "bottom-right": { x: "94%", y: "108%", baseAngle: 315 },
  "bottom-left": { x: "6%", y: "108%", baseAngle: 45 },
};

const hexToRgba = (hex, alpha) => {
  const clean = String(hex || "#ffffff").replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return `rgba(255, 255, 255, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const SideRays = ({
  speed = 2.5,
  rayColor1 = "#EAB308",
  rayColor2 = "#96c8ff",
  intensity = 2,
  spread = 2,
  origin = "top-right",
  tilt = 0,
  saturation = 1.2,
  blend = 0.75,
  opacity = 1.0,
  className = "",
}) => {
  const config = useMemo(() => {
    const anchor = ORIGIN_ANCHORS[origin] || ORIGIN_ANCHORS["top-right"];
    const clampedIntensity = Math.min(Math.max(intensity / 2.2, 0.45), 1.35);
    const clampedBlend = Math.min(Math.max(blend, 0), 1);
    const clampedOpacity = Math.min(Math.max(opacity, 0), 1);
    const durA = Math.max(9, Math.min(24, 34 / Math.max(speed, 0.4)));
    const durB = durA * 1.38;
    const w1 = Math.min(0.58, (1 - clampedBlend * 0.45) * 0.56 * clampedIntensity);
    const w2 = Math.min(0.5, (0.42 + clampedBlend * 0.5) * 0.48 * clampedIntensity);
    const spreadScale = Math.min(Math.max(spread / 2, 0.7), 1.5);
    const sat = Math.min(Math.max(saturation, 0.6), 1.6);

    return {
      anchor,
      clampedOpacity,
      durA,
      durB,
      w1,
      w2,
      spreadScale,
      sat,
    };
  }, [speed, intensity, spread, origin, saturation, blend, opacity]);

  const { anchor, clampedOpacity, durA, durB, w1, w2, spreadScale, sat } = config;
  const angle1 = anchor.baseAngle + tilt;

  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden pointer-events-none select-none ${className}`.trim()}
      style={{
        opacity: clampedOpacity,
        filter: sat !== 1 ? `saturate(${sat})` : undefined,
        contain: "strict",
      }}
    >
      {/* Luminous corner bloom */}
      <div
        className="absolute inset-0 will-change-[opacity]"
        style={{
          background: `
            radial-gradient(ellipse ${Math.round(86 * spreadScale)}% ${Math.round(74 * spreadScale)}% at ${anchor.x} ${anchor.y},
              ${hexToRgba(rayColor2, Math.min(0.62, w2 * 1.15))} 0%,
              ${hexToRgba(rayColor1, Math.min(0.54, w1 * 0.96))} 34%,
              ${hexToRgba(rayColor1, w1 * 0.34)} 64%,
              transparent 86%)
          `,
          animation: `plgnm-ray-breathe ${durB.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />

      {/* Primary volumetric light shafts */}
      <div
        className="absolute -inset-[28%] will-change-[transform,opacity]"
        style={{
          transformOrigin: `${anchor.x} ${anchor.y}`,
          background: `conic-gradient(
            from ${angle1 - 54}deg at ${anchor.x} ${anchor.y},
            transparent 0deg,
            ${hexToRgba(rayColor1, w1 * 0.76)} 14deg,
            transparent 26deg,
            ${hexToRgba(rayColor2, w2 * 0.92)} 42deg,
            ${hexToRgba(rayColor1, w1 * 0.64)} 54deg,
            transparent 68deg,
            ${hexToRgba(rayColor2, w2 * 0.7)} 84deg,
            transparent 104deg,
            transparent 360deg
          )`,
          maskImage: `radial-gradient(circle at ${anchor.x} ${anchor.y}, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 52%, transparent 86%)`,
          WebkitMaskImage: `radial-gradient(circle at ${anchor.x} ${anchor.y}, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 52%, transparent 86%)`,
          animation: `plgnm-ray-sway-a ${durA.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />

      {/* Secondary counter-drifting bright beams */}
      <div
        className="absolute -inset-[28%] will-change-[transform,opacity]"
        style={{
          transformOrigin: `${anchor.x} ${anchor.y}`,
          background: `conic-gradient(
            from ${angle1 - 44}deg at ${anchor.x} ${anchor.y},
            transparent 0deg,
            ${hexToRgba(rayColor2, w2 * 0.78)} 20deg,
            transparent 36deg,
            ${hexToRgba(rayColor1, w1 * 0.8)} 58deg,
            transparent 76deg,
            ${hexToRgba(rayColor2, w2 * 0.5)} 94deg,
            transparent 112deg,
            transparent 360deg
          )`,
          maskImage: `radial-gradient(circle at ${anchor.x} ${anchor.y}, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.52) 56%, transparent 88%)`,
          WebkitMaskImage: `radial-gradient(circle at ${anchor.x} ${anchor.y}, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.52) 56%, transparent 88%)`,
          animation: `plgnm-ray-sway-b ${durB.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />

      {/* Soft edge vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 52%, rgba(6,6,6,0.38) 100%)",
        }}
      />
    </div>
  );
};

export default SideRays;
