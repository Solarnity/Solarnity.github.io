import React, { useMemo } from "react";
import { Star, Image as ImageIcon } from "lucide-react";
import { getFontFamily, hexToRgba, detectBingoLines } from "./bingoPresets";

const SIZE_TEXT_FACTOR = {
  3: 1.2,
  4: 1.06,
  5: 0.94,
  6: 0.8,
  7: 0.7,
};

export const BingoCard = ({
  state,
  mode = "edit",
  selectedCell,
  onSelectCell,
  onToggleMark,
  onDropCellImage,
}) => {
  const {
    title,
    subtitle,
    showHeader,
    headerImage,
    gridSize,
    style,
    cardBgImage,
    cardBgImageFit,
    cardBgImageBlur,
    cardBgImageDim,
    cells,
  } = state;

  const { winningSet } = useMemo(
    () => (mode === "play" ? detectBingoLines(cells, gridSize) : { winningSet: new Set() }),
    [cells, gridSize, mode]
  );

  const cardBackground = style.cardUseGradient
    ? `linear-gradient(145deg, ${style.cardBg}, ${style.cardBgSecondary || style.cardBg})`
    : style.cardBg;

  const headerFont = getFontFamily(style.fontId);
  const sizeFactor = SIZE_TEXT_FACTOR[gridSize] || 0.9;

  const handleCellDragOver = (e) => {
    if (mode !== "edit") return;
    e.preventDefault();
  };

  const handleCellDrop = (idx, e) => {
    if (mode !== "edit") return;
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file && file.type.startsWith("image/")) {
      onDropCellImage?.(idx, file);
    }
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] transition-all duration-300"
      style={{
        background: cardBackground,
        border: `1px solid ${hexToRgba(style.cardBorderColor, style.cardBorderOpacity ?? 0.18)}`,
      }}
    >
      {/* Optional background image */}
      {cardBgImage && (
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <img
            src={cardBgImage}
            alt=""
            className="h-full w-full transition-all duration-300"
            style={{
              objectFit: cardBgImageFit || "cover",
              filter: cardBgImageBlur > 0 ? `blur(${cardBgImageBlur}px)` : "none",
              transform: cardBgImageBlur > 0 ? "scale(1.06)" : "none",
            }}
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: `rgba(0, 0, 0, ${cardBgImageDim ?? 0.45})` }}
          />
        </div>
      )}

      <div className="relative z-[2] p-3 sm:p-4">
        {/* Card Header */}
        {showHeader && (title?.trim() || subtitle?.trim() || headerImage) && (
          <div className="mb-2.5 sm:mb-3 flex flex-col items-center text-center">
            {headerImage && (
              <img
                src={headerImage}
                alt="Encabezado"
                className="mb-1.5 h-9 w-9 sm:h-10 sm:w-10 rounded-xl object-cover border border-white/15 shadow-md"
              />
            )}
            {title?.trim() && (
              <h2
                className="max-w-full break-words leading-tight tracking-tight"
                style={{
                  fontFamily: headerFont,
                  color: style.headerColor || "#ffffff",
                  fontWeight: 700,
                  fontSize: "clamp(1.05rem, 2.5vw, 1.55rem)",
                  textTransform: style.uppercase ? "uppercase" : "none",
                }}
              >
                {title}
              </h2>
            )}
            {subtitle?.trim() && (
              <p
                className="mt-0.5 max-w-full truncate font-mono text-[10px] sm:text-[11px] tracking-[0.18em] uppercase"
                style={{ color: style.subtitleColor || "#a1a1aa" }}
              >
                {subtitle}
              </p>
            )}
          </div>
        )}

        {/* Square N x N Grid */}
        <div
          className="grid w-full aspect-square"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
            gap: `${style.cellGap ?? 8}px`,
          }}
        >
          {cells.slice(0, gridSize * gridSize).map((cell, idx) => {
            const isFree = Boolean(cell.isFreeSpace);
            const isSelected = mode === "edit" && selectedCell === idx;
            const isMarked = mode === "play" && Boolean(cell.marked);
            const isWinning = mode === "play" && winningSet.has(idx);

            const bgHex = cell.bgColor || (isFree ? style.freeSpaceBg : style.cellBg);
            const bgAlpha =
              cell.bgOpacity !== null && cell.bgOpacity !== undefined
                ? cell.bgOpacity
                : isFree
                ? style.freeSpaceOpacity ?? 0.16
                : style.cellOpacity ?? 0.08;

            const textColor =
              cell.textColor ||
              (isFree ? style.freeSpaceTextColor : style.cellTextColor) ||
              "#ffffff";

            const cellFont = getFontFamily(cell.fontId || style.fontId);
            const baseFontPx = cell.fontSize || style.fontSize || 13;
            const responsivePx = Math.max(8, Math.round(baseFontPx * sizeFactor));
            const weight = cell.fontWeight || style.fontWeight || "500";
            const useUpper =
              cell.uppercase !== null && cell.uppercase !== undefined
                ? cell.uppercase
                : Boolean(style.uppercase);

            const borderWidth = style.cellBorderWidth ?? 1;
            const borderColor = isWinning
              ? "#E23F31"
              : hexToRgba(style.cellBorderColor, style.cellBorderOpacity ?? 0.16);

            return (
              <button
                key={cell.id || idx}
                type="button"
                onClick={() => {
                  if (mode === "play") onToggleMark?.(idx);
                  else onSelectCell?.(idx);
                }}
                onDragOver={handleCellDragOver}
                onDrop={(e) => handleCellDrop(idx, e)}
                className={`group relative box-border flex h-full w-full flex-col items-center justify-center overflow-hidden p-1 sm:p-1.5 text-center outline-none transition-all duration-200 select-none cursor-pointer ${
                  isSelected
                    ? "ring-2 ring-white ring-offset-1 ring-offset-black/80 z-10 scale-[1.02]"
                    : mode === "edit"
                    ? "hover:brightness-110"
                    : "active:scale-95"
                }`}
                style={{
                  backgroundColor: hexToRgba(bgHex, bgAlpha),
                  backdropFilter:
                    style.cellGlassBlur > 0 ? `blur(${style.cellGlassBlur}px)` : undefined,
                  WebkitBackdropFilter:
                    style.cellGlassBlur > 0 ? `blur(${style.cellGlassBlur}px)` : undefined,
                  borderRadius: `${style.cellRadius ?? 12}px`,
                  borderWidth: `${borderWidth}px`,
                  borderStyle: "solid",
                  borderColor,
                  boxShadow: isWinning
                    ? "0 0 18px rgba(226, 63, 49, 0.45)"
                    : "none",
                }}
                aria-label={
                  cell.text
                    ? `Casilla ${idx + 1}: ${cell.text}`
                    : `Casilla ${idx + 1} vacía`
                }
              >
                {/* Cell background photo */}
                {cell.image && (
                  <>
                    <img
                      src={cell.image}
                      alt=""
                      className="pointer-events-none absolute inset-0 h-full w-full"
                      style={{ objectFit: cell.imageFit || "cover" }}
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        backgroundColor: `rgba(0, 0, 0, ${cell.imageDim ?? 0.45})`,
                      }}
                    />
                  </>
                )}

                {/* Content */}
                <div className="relative z-[2] flex h-full w-full flex-col items-center justify-center overflow-hidden px-0.5">
                  {isFree && (
                    <Star
                      className="mb-0.5 shrink-0 opacity-90"
                      style={{
                        color: textColor,
                        width: gridSize >= 6 ? 11 : 14,
                        height: gridSize >= 6 ? 11 : 14,
                      }}
                      fill="currentColor"
                    />
                  )}

                  {cell.text ? (
                    <span
                      className="w-full break-words leading-[1.18] line-clamp-4 sm:line-clamp-5"
                      style={{
                        fontFamily: cellFont,
                        color: textColor,
                        fontSize: `clamp(${Math.max(8, responsivePx - 3)}px, ${
                          gridSize >= 6 ? "1.4vw" : "1.8vw"
                        }, ${responsivePx}px)`,
                        fontWeight: weight,
                        textTransform: useUpper ? "uppercase" : "none",
                        textShadow: cell.image
                          ? "0 1px 6px rgba(0,0,0,0.85)"
                          : undefined,
                      }}
                    >
                      {cell.text}
                    </span>
                  ) : (
                    mode === "edit" && !cell.image && (
                      <span
                        className="font-mono text-[9px] sm:text-[10px] opacity-25 group-hover:opacity-55 transition-opacity"
                        style={{ color: textColor }}
                      >
                        {idx + 1}
                      </span>
                    )
                  )}
                </div>

                {/* Tiny photo indicator in edit mode */}
                {mode === "edit" && cell.image && (
                  <span className="pointer-events-none absolute right-1 top-1 z-[3] flex h-4 w-4 items-center justify-center rounded-full bg-black/55 text-white/75">
                    <ImageIcon size={9} />
                  </span>
                )}

                {/* Play mode giant centered red X */}
                {isMarked && (
                  <div
                    className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center p-1.5 sm:p-2"
                    aria-hidden="true"
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="h-full w-full drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]"
                    >
                      <line
                        x1="16"
                        y1="16"
                        x2="84"
                        y2="84"
                        stroke="#E23F31"
                        strokeWidth="12"
                        strokeLinecap="round"
                      />
                      <line
                        x1="84"
                        y1="16"
                        x2="16"
                        y2="84"
                        stroke="#E23F31"
                        strokeWidth="12"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BingoCard;
