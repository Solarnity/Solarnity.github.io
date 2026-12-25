import { getFontFamily, hexToRgba } from "./bingoPresets";

const loadImage = (src) =>
  new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const drawRoundedRect = (ctx, x, y, w, h, r) => {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

const drawImageFitted = (ctx, img, x, y, w, h, fit = "cover") => {
  if (!img || !img.width || !img.height) return;
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;

  let drawW = w;
  let drawH = h;
  let drawX = x;
  let drawY = y;

  if (fit === "contain") {
    if (imgRatio > boxRatio) {
      drawW = w;
      drawH = w / imgRatio;
      drawY = y + (h - drawH) / 2;
    } else {
      drawH = h;
      drawW = h * imgRatio;
      drawX = x + (w - drawW) / 2;
    }
  } else {
    if (imgRatio > boxRatio) {
      drawH = h;
      drawW = h * imgRatio;
      drawX = x + (w - drawW) / 2;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      drawY = y + (h - drawH) / 2;
    }
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
};

const wrapTextLines = (ctx, text, maxWidth) => {
  const paragraphs = String(text || "").split("\n");
  const lines = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push("");
      continue;
    }
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        if (ctx.measureText(word).width <= maxWidth) {
          current = word;
        } else {
          let chunk = "";
          for (const ch of word) {
            if (ctx.measureText(chunk + ch).width <= maxWidth) {
              chunk += ch;
            } else {
              if (chunk) lines.push(chunk);
              chunk = ch;
            }
          }
          current = chunk;
        }
      }
    }
    if (current) lines.push(current);
  }
  return lines;
};

export async function exportBingoToPng(state, { includeMarks = false } = {}) {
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

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const cardWidth = 1400;
  const padding = 64;
  const gridPixelSize = cardWidth - padding * 2;
  const hasHeader = showHeader && (title?.trim() || subtitle?.trim() || headerImage);
  const headerHeight = hasHeader ? (headerImage ? 196 : 148) : 0;
  const headerGap = hasHeader ? 32 : 0;
  const cardHeight = padding * 2 + headerHeight + headerGap + gridPixelSize;

  const canvas = document.createElement("canvas");
  canvas.width = cardWidth;
  canvas.height = cardHeight;
  const ctx = canvas.getContext("2d");

  const [bgImg, hdrImg, ...cellImgs] = await Promise.all([
    loadImage(cardBgImage),
    loadImage(headerImage),
    ...cells.map((c) => loadImage(c.image)),
  ]);

  // 1. Card background fill / gradient
  if (style.cardUseGradient) {
    const grad = ctx.createLinearGradient(0, 0, cardWidth, cardHeight);
    grad.addColorStop(0, style.cardBg);
    grad.addColorStop(1, style.cardBgSecondary || style.cardBg);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = style.cardBg;
  }
  ctx.fillRect(0, 0, cardWidth, cardHeight);

  // 2. Optional background photo
  if (bgImg) {
    ctx.save();
    if (cardBgImageBlur > 0) {
      ctx.filter = `blur(${cardBgImageBlur * 2}px)`;
    }
    const bleed = cardBgImageBlur > 0 ? cardBgImageBlur * 5 : 0;
    drawImageFitted(
      ctx,
      bgImg,
      -bleed,
      -bleed,
      cardWidth + bleed * 2,
      cardHeight + bleed * 2,
      cardBgImageFit || "cover"
    );
    ctx.restore();

    if (cardBgImageDim > 0) {
      ctx.fillStyle = `rgba(0, 0, 0, ${cardBgImageDim})`;
      ctx.fillRect(0, 0, cardWidth, cardHeight);
    }
  }

  // Subtle top glass sheen on the card
  const sheen = ctx.createLinearGradient(0, 0, 0, cardHeight * 0.45);
  sheen.addColorStop(0, "rgba(255,255,255,0.06)");
  sheen.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, cardWidth, cardHeight * 0.45);

  // Outer card frame border
  ctx.strokeStyle = hexToRgba(style.cardBorderColor, style.cardBorderOpacity ?? 0.2);
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, cardWidth - 3, cardHeight - 3);

  // 3. Header
  let cursorY = padding;
  if (hasHeader) {
    const centerX = cardWidth / 2;
    let textTop = cursorY;

    if (hdrImg) {
      const iconSize = 68;
      ctx.save();
      drawRoundedRect(ctx, centerX - iconSize / 2, textTop, iconSize, iconSize, 16);
      ctx.clip();
      drawImageFitted(ctx, hdrImg, centerX - iconSize / 2, textTop, iconSize, iconSize, "cover");
      ctx.restore();
      textTop += iconSize + 18;
    }

    const headerFont = getFontFamily(style.fontId);
    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    if (title?.trim()) {
      ctx.fillStyle = style.headerColor || "#ffffff";
      ctx.font = `700 54px ${headerFont}`;
      const displayTitle = style.uppercase ? title.toUpperCase() : title;
      ctx.fillText(displayTitle, centerX, textTop, gridPixelSize);
      textTop += 66;
    }

    if (subtitle?.trim()) {
      ctx.fillStyle = style.subtitleColor || "#a1a1aa";
      ctx.font = `500 22px 'JetBrains Mono', monospace`;
      ctx.fillText(subtitle.toUpperCase(), centerX, textTop + 4, gridPixelSize);
    }

    cursorY = padding + headerHeight + headerGap;
  }

  // 4. Grid cells
  const scaleFactor = gridPixelSize / 560;
  const gap = Math.round((style.cellGap ?? 8) * scaleFactor);
  const cellSize = (gridPixelSize - gap * (gridSize - 1)) / gridSize;
  const radius = Math.round((style.cellRadius ?? 12) * scaleFactor);
  const borderWidth = Math.max(0, (style.cellBorderWidth ?? 1) * scaleFactor);

  for (let i = 0; i < gridSize * gridSize; i++) {
    const cell = cells[i];
    if (!cell) continue;
    const row = Math.floor(i / gridSize);
    const col = i % gridSize;
    const x = padding + col * (cellSize + gap);
    const y = cursorY + row * (cellSize + gap);

    const isFree = Boolean(cell.isFreeSpace);
    const bgColor = cell.bgColor || (isFree ? style.freeSpaceBg : style.cellBg);
    const bgOpacity =
      cell.bgOpacity !== null && cell.bgOpacity !== undefined
        ? cell.bgOpacity
        : isFree
        ? style.freeSpaceOpacity ?? 0.16
        : style.cellOpacity ?? 0.08;

    ctx.save();
    drawRoundedRect(ctx, x, y, cellSize, cellSize, radius);
    ctx.clip();

    // Cell fill
    ctx.fillStyle = hexToRgba(bgColor, bgOpacity);
    ctx.fillRect(x, y, cellSize, cellSize);

    // Cell photo
    const cellImg = cellImgs[i];
    if (cellImg) {
      drawImageFitted(ctx, cellImg, x, y, cellSize, cellSize, cell.imageFit || "cover");
      const dim = cell.imageDim ?? 0.45;
      if (dim > 0) {
        ctx.fillStyle = `rgba(0, 0, 0, ${dim})`;
        ctx.fillRect(x, y, cellSize, cellSize);
      }
    }

    // Cell text
    const fontFamily = getFontFamily(cell.fontId || style.fontId);
    const rawFontSize = cell.fontSize || style.fontSize || 13;
    const sizeAdjust = gridSize <= 3 ? 1.25 : gridSize === 4 ? 1.08 : gridSize === 5 ? 1 : gridSize === 6 ? 0.86 : 0.76;
    const pxFontSize = Math.max(14, Math.round(rawFontSize * scaleFactor * sizeAdjust));
    const fontWeight = cell.fontWeight || style.fontWeight || "500";
    const useUpper =
      cell.uppercase !== null && cell.uppercase !== undefined
        ? cell.uppercase
        : Boolean(style.uppercase);

    const textColor =
      cell.textColor || (isFree ? style.freeSpaceTextColor : style.cellTextColor) || "#ffffff";

    const rawText = cell.text || "";
    const finalText = useUpper ? rawText.toUpperCase() : rawText;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textColor;
    ctx.font = `${fontWeight} ${pxFontSize}px ${fontFamily}`;

    if (cellImg) {
      ctx.shadowColor = "rgba(0,0,0,0.75)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 2;
    }

    const innerPad = Math.max(14, cellSize * 0.1);
    const maxTextWidth = cellSize - innerPad * 2;
    const lineHeight = pxFontSize * 1.24;

    if (isFree) {
      // Draw subtle star above text if room
      const starSize = Math.round(pxFontSize * 1.05);
      const lines = finalText.trim() ? wrapTextLines(ctx, finalText, maxTextWidth) : [];
      const totalH = starSize + (lines.length ? lines.length * lineHeight + 8 : 0);
      let startY = y + cellSize / 2 - totalH / 2 + starSize / 2;

      ctx.font = `700 ${starSize}px ${fontFamily}`;
      ctx.fillText("★", x + cellSize / 2, startY);

      if (lines.length) {
        ctx.font = `${fontWeight} ${pxFontSize}px ${fontFamily}`;
        startY += starSize * 0.7 + 8;
        lines.forEach((line, idx) => {
          ctx.fillText(line, x + cellSize / 2, startY + idx * lineHeight, maxTextWidth);
        });
      }
    } else if (finalText.trim()) {
      const lines = wrapTextLines(ctx, finalText, maxTextWidth);
      const maxLines = Math.max(1, Math.floor((cellSize - innerPad * 1.5) / lineHeight));
      const clipped = lines.slice(0, maxLines);
      const totalH = clipped.length * lineHeight;
      const startY = y + cellSize / 2 - totalH / 2 + lineHeight / 2;

      clipped.forEach((line, idx) => {
        ctx.fillText(line, x + cellSize / 2, startY + idx * lineHeight, maxTextWidth);
      });
    }

    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;

    // Play-mode giant centered red X mark
    if (includeMarks && cell.marked) {
      const inset = cellSize * 0.16;
      ctx.save();
      ctx.strokeStyle = "#E23F31";
      ctx.lineWidth = Math.max(8, cellSize * 0.1);
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 2;
      ctx.beginPath();
      ctx.moveTo(x + inset, y + inset);
      ctx.lineTo(x + cellSize - inset, y + cellSize - inset);
      ctx.moveTo(x + cellSize - inset, y + inset);
      ctx.lineTo(x + inset, y + cellSize - inset);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Cell border
    if (borderWidth > 0) {
      drawRoundedRect(ctx, x, y, cellSize, cellSize, radius);
      ctx.strokeStyle = hexToRgba(style.cellBorderColor, style.cellBorderOpacity ?? 0.18);
      ctx.lineWidth = borderWidth;
      ctx.stroke();
    }
  }

  const slug = (title || "bingo")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);

  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug || "bingo"}-${gridSize}x${gridSize}.png`;
  a.click();
}
