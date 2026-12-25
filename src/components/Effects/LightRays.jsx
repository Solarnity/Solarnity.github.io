import React, { useMemo } from "react";

const ORIGIN_MAP = {
  "top-left": { x: "8%", y: "-10%", angle: 135 },
  "top-right": { x: "92%", y: "-10%", angle: 225 },
  "top-center": { x: "50%", y: "-12%", angle: 180 },
  left: { x: "-10%", y: "50%", angle: 90 },
  right: { x: "110%", y: "50%", angle: 270 },
  "bottom-left": { x: "8%", y: "110%", angle: 45 },
  "bottom-center": { x: "50%", y: "112%", angle: 0 },
  "bottom-right": { x: "92%", y: "110%", angle: 315 },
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

const LightRays = ({
  raysOrigin = "top-center",
  raysColor = "#ffffff",
  raysSpeed = 1,
  lightSpread = 1,
  rayLength = 2,
  pulsating = false,
  fadeDistance = 1.0,
  saturation = 1.0,
  lightMode = false,
  className = "",
}) => {
  const cfg = useMemo(() => {
    const anchor = ORIGIN_MAP[raysOrigin] || ORIGIN_MAP["top-center"];
    const durA = Math.max(10, Math.min(26, 20 / Math.max(raysSpeed, 0.3)));
    const durB = durA * 1.42;
    const spreadSpan = Math.min(Math.max(lightSpread * 38, 24), 70);
    const reach = Math.min(Math.max(rayLength * 36, 52), 92);
    const fadeStop = Math.min(Math.max(fadeDistance * 64, 58), 96);
    const sat = Math.min(Math.max(saturation, 0.5), 1.5);
    return { anchor, durA, durB, spreadSpan, reach, fadeStop, sat };
  }, [raysOrigin, raysSpeed, lightSpread, rayLength, fadeDistance, saturation]);

  const { anchor, durA, durB, spreadSpan, reach, fadeStop, sat } = cfg;
  const baseAlpha = lightMode ? 0.14 : 0.2;
  const peakAlpha = lightMode ? 0.24 : 0.3;

  return (
    <div
      aria-hidden="true"
      className={`relative h-full w-full overflow-hidden pointer-events-none select-none ${className}`.trim()}
      style={{
        filter: sat !== 1 ? `saturate(${sat})` : undefined,
        contain: "strict",
      }}
    >
      {/* Soft top-source atmospheric glow */}
      <div
        className="absolute inset-0 will-change-[opacity]"
        style={{
          background: `radial-gradient(ellipse ${Math.round(reach * 0.95)}% ${Math.round(reach * 0.85)}% at ${anchor.x} ${anchor.y},
            ${hexToRgba(raysColor, peakAlpha * 0.9)} 0%,
            ${hexToRgba(raysColor, baseAlpha * 0.45)} 40%,
            transparent ${fadeStop}%)`,
          animation: pulsating
            ? `plgnm-ray-breathe ${(durA * 0.7).toFixed(1)}s ease-in-out infinite alternate`
            : `plgnm-ray-breathe ${durB.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />

      {/* Volumetric light fan A */}
      <div
        className="absolute -inset-[22%] will-change-[transform,opacity]"
        style={{
          transformOrigin: `${anchor.x} ${anchor.y}`,
          background: `conic-gradient(
            from ${anchor.angle - spreadSpan}deg at ${anchor.x} ${anchor.y},
            transparent 0deg,
            ${hexToRgba(raysColor, baseAlpha * 0.75)} ${(spreadSpan * 0.25).toFixed(1)}deg,
            transparent ${(spreadSpan * 0.48).toFixed(1)}deg,
            ${hexToRgba(raysColor, peakAlpha)} ${(spreadSpan * 0.88).toFixed(1)}deg,
            transparent ${(spreadSpan * 1.18).toFixed(1)}deg,
            ${hexToRgba(raysColor, baseAlpha * 0.85)} ${(spreadSpan * 1.55).toFixed(1)}deg,
            transparent ${(spreadSpan * 2).toFixed(1)}deg,
            transparent 360deg
          )`,
          maskImage: `radial-gradient(ellipse ${reach}% ${reach}% at ${anchor.x} ${anchor.y}, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, transparent ${fadeStop}%)`,
          WebkitMaskImage: `radial-gradient(ellipse ${reach}% ${reach}% at ${anchor.x} ${anchor.y}, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.45) 55%, transparent ${fadeStop}%)`,
          animation: `plgnm-ray-sway-a ${durA.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />

      {/* Volumetric light fan B */}
      <div
        className="absolute -inset-[22%] will-change-[transform,opacity]"
        style={{
          transformOrigin: `${anchor.x} ${anchor.y}`,
          background: `conic-gradient(
            from ${anchor.angle - spreadSpan * 0.85}deg at ${anchor.x} ${anchor.y},
            transparent 0deg,
            ${hexToRgba(raysColor, baseAlpha * 0.65)} ${(spreadSpan * 0.35).toFixed(1)}deg,
            transparent ${(spreadSpan * 0.65).toFixed(1)}deg,
            ${hexToRgba(raysColor, baseAlpha * 0.9)} ${(spreadSpan * 1.1).toFixed(1)}deg,
            transparent ${(spreadSpan * 1.7).toFixed(1)}deg,
            transparent 360deg
          )`,
          maskImage: `radial-gradient(ellipse ${reach}% ${reach}% at ${anchor.x} ${anchor.y}, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 58%, transparent ${fadeStop}%)`,
          WebkitMaskImage: `radial-gradient(ellipse ${reach}% ${reach}% at ${anchor.x} ${anchor.y}, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.35) 58%, transparent ${fadeStop}%)`,
          animation: `plgnm-ray-sway-b ${durB.toFixed(1)}s ease-in-out infinite alternate`,
        }}
      />

      {/* Controlled contrast floor */}
      {!lightMode && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(10,10,10,0.05) 0%, rgba(10,10,10,0.38) 65%, rgba(10,10,10,0.78) 100%)",
          }}
        />
      )}
    </div>
  );
};

export default LightRays;
