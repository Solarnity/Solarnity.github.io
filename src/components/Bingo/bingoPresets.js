export const BINGO_FONTS = [
  { id: "inter", label: "Inter", family: "'Inter', system-ui, sans-serif" },
  { id: "space", label: "Space Grotesk", family: "'Space Grotesk', 'Inter', sans-serif" },
  { id: "mono", label: "JetBrains Mono", family: "'JetBrains Mono', monospace" },
  { id: "editorial", label: "Playfair Serif", family: "'Playfair Display', Georgia, serif" },
  { id: "condensed", label: "Bebas Display", family: "'Bebas Neue', Impact, sans-serif" },
  { id: "courier", label: "Courier Prime", family: "'Courier Prime', 'Courier New', monospace" },
  { id: "typewriter", label: "TT2020 Itálica", family: "'TT2020 Style E', 'Courier New', monospace" },
  { id: "terminal", label: "VT323 Pixel", family: "'VT323', 'Courier New', monospace" },
  { id: "comic", label: "Comic Relief", family: "'Comic Relief', 'Comic Sans MS', cursive" },
];

export const getFontFamily = (fontId) => {
  const found = BINGO_FONTS.find((f) => f.id === fontId);
  return found ? found.family : BINGO_FONTS[0].family;
};

export const MONO_SWATCHES = [
  "#050506",
  "#111114",
  "#1c1c21",
  "#2e2e35",
  "#52525b",
  "#8c8c96",
  "#c8c8d0",
  "#e6e6eb",
  "#f5f5f7",
  "#ffffff",
];

export const ACCENT_SWATCHES = [
  "#e23f31",
  "#fa9419",
  "#10b981",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
];

export const BINGO_PRESETS = [
  {
    id: "obsidian-glass",
    name: "Obsidian Glass",
    tag: "Mono Oscuro",
    preview: { bg: "#09090b", cell: "#1a1a1f", text: "#ffffff", border: "#ffffff" },
    style: {
      cardBg: "#09090b",
      cardBgSecondary: "#18181d",
      cardUseGradient: true,
      cardBorderColor: "#ffffff",
      cardBorderOpacity: 0.16,
      cellBg: "#ffffff",
      cellOpacity: 0.06,
      cellGlassBlur: 14,
      cellTextColor: "#f4f4f5",
      cellBorderColor: "#ffffff",
      cellBorderOpacity: 0.16,
      cellBorderWidth: 1,
      cellRadius: 12,
      cellGap: 8,
      freeSpaceBg: "#ffffff",
      freeSpaceOpacity: 0.16,
      freeSpaceTextColor: "#ffffff",
      headerColor: "#ffffff",
      subtitleColor: "#a1a1aa",
      fontId: "inter",
      fontSize: 13,
      fontWeight: "500",
      uppercase: false,
      markColor: "#E23F31",
    },
  },
  {
    id: "frosted-snow",
    name: "Frosted Frost",
    tag: "Vidrio Claro",
    preview: { bg: "#e4e4e7", cell: "#ffffff", text: "#09090b", border: "#27272a" },
    style: {
      cardBg: "#e4e4e8",
      cardBgSecondary: "#f8f8fa",
      cardUseGradient: true,
      cardBorderColor: "#18181b",
      cardBorderOpacity: 0.18,
      cellBg: "#ffffff",
      cellOpacity: 0.65,
      cellGlassBlur: 14,
      cellTextColor: "#09090b",
      cellBorderColor: "#18181b",
      cellBorderOpacity: 0.16,
      cellBorderWidth: 1,
      cellRadius: 12,
      cellGap: 8,
      freeSpaceBg: "#18181b",
      freeSpaceOpacity: 0.9,
      freeSpaceTextColor: "#ffffff",
      headerColor: "#09090b",
      subtitleColor: "#52525b",
      fontId: "space",
      fontSize: 13,
      fontWeight: "600",
      uppercase: false,
      markColor: "#E23F31",
    },
  },
  {
    id: "chrome-silver",
    name: "Silver Chrome",
    tag: "Metálico",
    preview: { bg: "#1c1d22", cell: "#3a3c45", text: "#f4f4f5", border: "#d4d4d8" },
    style: {
      cardBg: "#141519",
      cardBgSecondary: "#2c2e36",
      cardUseGradient: true,
      cardBorderColor: "#e4e4e7",
      cardBorderOpacity: 0.25,
      cellBg: "#d4d4d8",
      cellOpacity: 0.12,
      cellGlassBlur: 16,
      cellTextColor: "#fafafa",
      cellBorderColor: "#e4e4e7",
      cellBorderOpacity: 0.24,
      cellBorderWidth: 1,
      cellRadius: 14,
      cellGap: 8,
      freeSpaceBg: "#e4e4e7",
      freeSpaceOpacity: 0.28,
      freeSpaceTextColor: "#ffffff",
      headerColor: "#fafafa",
      subtitleColor: "#d4d4d8",
      fontId: "space",
      fontSize: 13,
      fontWeight: "600",
      uppercase: true,
      markColor: "#E23F31",
    },
  },
  {
    id: "noir-editorial",
    name: "Noir Editorial",
    tag: "Elegante",
    preview: { bg: "#050505", cell: "#0d0d0e", text: "#f5f5f4", border: "#71717a" },
    style: {
      cardBg: "#050505",
      cardBgSecondary: "#0e0e10",
      cardUseGradient: false,
      cardBorderColor: "#e7e5e4",
      cardBorderOpacity: 0.25,
      cellBg: "#121214",
      cellOpacity: 0.72,
      cellGlassBlur: 8,
      cellTextColor: "#f5f5f4",
      cellBorderColor: "#e7e5e4",
      cellBorderOpacity: 0.2,
      cellBorderWidth: 1,
      cellRadius: 4,
      cellGap: 6,
      freeSpaceBg: "#f5f5f4",
      freeSpaceOpacity: 0.94,
      freeSpaceTextColor: "#09090b",
      headerColor: "#fafaf9",
      subtitleColor: "#a8a29e",
      fontId: "editorial",
      fontSize: 14,
      fontWeight: "500",
      uppercase: false,
      markColor: "#E23F31",
    },
  },
  {
    id: "brutalist-paper",
    name: "Papel Brutal",
    tag: "Alto Contraste",
    preview: { bg: "#ffffff", cell: "#ffffff", text: "#000000", border: "#000000" },
    style: {
      cardBg: "#ffffff",
      cardBgSecondary: "#f4f4f5",
      cardUseGradient: false,
      cardBorderColor: "#000000",
      cardBorderOpacity: 1,
      cellBg: "#ffffff",
      cellOpacity: 0.92,
      cellGlassBlur: 0,
      cellTextColor: "#000000",
      cellBorderColor: "#000000",
      cellBorderOpacity: 1,
      cellBorderWidth: 2,
      cellRadius: 0,
      cellGap: 0,
      freeSpaceBg: "#000000",
      freeSpaceOpacity: 1,
      freeSpaceTextColor: "#ffffff",
      headerColor: "#000000",
      subtitleColor: "#3f3f46",
      fontId: "mono",
      fontSize: 12,
      fontWeight: "700",
      uppercase: true,
      markColor: "#E23F31",
    },
  },
  {
    id: "solitaire-nature",
    name: "Solitario Natural",
    tag: "Win7 Clásico",
    preview: { bg: "#14532d", cell: "#fdfcf6", text: "#14301e", border: "#c7b373" },
    style: {
      cardBg: "#1b6b38",
      cardBgSecondary: "#0c381c",
      cardUseGradient: true,
      cardBorderColor: "#d6c184",
      cardBorderOpacity: 0.55,
      cellBg: "#fdfcf6",
      cellOpacity: 0.94,
      cellGlassBlur: 4,
      cellTextColor: "#13291b",
      cellBorderColor: "#2e7346",
      cellBorderOpacity: 0.45,
      cellBorderWidth: 1,
      cellRadius: 9,
      cellGap: 7,
      freeSpaceBg: "#124c27",
      freeSpaceOpacity: 0.95,
      freeSpaceTextColor: "#f6e4a4",
      headerColor: "#f7f3df",
      subtitleColor: "#b8dfc2",
      fontId: "editorial",
      fontSize: 13,
      fontWeight: "700",
      uppercase: false,
      markColor: "#E23F31",
    },
  },
  {
    id: "solitaire-red",
    name: "Solitario Rojo",
    tag: "Win7 Clásico",
    preview: { bg: "#7f111c", cell: "#fffaf8", text: "#30070c", border: "#dfba72" },
    style: {
      cardBg: "#991724",
      cardBgSecondary: "#45070e",
      cardUseGradient: true,
      cardBorderColor: "#e3c07c",
      cardBorderOpacity: 0.58,
      cellBg: "#fffaf8",
      cellOpacity: 0.94,
      cellGlassBlur: 4,
      cellTextColor: "#2b080c",
      cellBorderColor: "#9c222e",
      cellBorderOpacity: 0.45,
      cellBorderWidth: 1,
      cellRadius: 9,
      cellGap: 7,
      freeSpaceBg: "#750d18",
      freeSpaceOpacity: 0.96,
      freeSpaceTextColor: "#fae3a2",
      headerColor: "#fff4e6",
      subtitleColor: "#f0b8be",
      fontId: "editorial",
      fontSize: 13,
      fontWeight: "700",
      uppercase: false,
      markColor: "#E23F31",
    },
  },
];

const DEFAULT_FREE_TEXTS = new Set(["ESPACIO LIBRE", "FREE SPACE", "LIBRE"]);

export const getFreeSpaceTogglePatch = (cell) => {
  const nextFree = !cell?.isFreeSpace;
  const trimmedUpper = String(cell?.text || "").trim().toUpperCase();
  if (nextFree) {
    return {
      isFreeSpace: true,
      marked: true,
      text: trimmedUpper === "" ? "ESPACIO LIBRE" : cell.text,
    };
  }
  return {
    isFreeSpace: false,
    marked: false,
    text: DEFAULT_FREE_TEXTS.has(trimmedUpper) ? "" : cell.text,
  };
};

export const createDefaultCell = (index, isFreeSpace = false) => ({
  id: `cell-${index}-${Math.random().toString(36).slice(2, 7)}`,
  text: isFreeSpace ? "ESPACIO LIBRE" : "",
  isFreeSpace,
  marked: isFreeSpace,
  bgColor: null,
  bgOpacity: null,
  textColor: null,
  fontId: null,
  fontSize: null,
  fontWeight: null,
  uppercase: null,
  image: null,
  imageFit: "cover",
  imageDim: 0.45,
});

export const createInitialCells = (size = 5, withCenterFree = true) => {
  const total = size * size;
  const centerIndex = size % 2 === 1 ? Math.floor(total / 2) : -1;
  return Array.from({ length: total }, (_, i) =>
    createDefaultCell(i, withCenterFree && i === centerIndex)
  );
};

export const createDefaultBingoState = () => ({
  version: "2.0",
  title: "Título aquí",
  subtitle: "Subtítulo",
  showHeader: true,
  headerImage: null,
  gridSize: 5,
  presetId: BINGO_PRESETS[0].id,
  style: { ...BINGO_PRESETS[0].style },
  cardBgImage: null,
  cardBgImageFit: "cover",
  cardBgImageBlur: 0,
  cardBgImageDim: 0.45,
  cells: createInitialCells(5, true),
});

export const resizeGridCells = (prevCells, oldSize, newSize) => {
  const nextCells = Array.from({ length: newSize * newSize }, (_, i) =>
    createDefaultCell(i, false)
  );
  const minDim = Math.min(oldSize, newSize);

  for (let r = 0; r < minDim; r++) {
    for (let c = 0; c < minDim; c++) {
      const oldIdx = r * oldSize + c;
      const newIdx = r * newSize + c;
      if (prevCells[oldIdx]) {
        nextCells[newIdx] = { ...prevCells[oldIdx] };
      }
    }
  }
  return nextCells;
};

export const detectBingoLines = (cells, size) => {
  const lines = [];
  const isMarked = (idx) => Boolean(cells[idx]?.marked);

  for (let r = 0; r < size; r++) {
    const indices = Array.from({ length: size }, (_, c) => r * size + c);
    if (indices.every(isMarked)) lines.push(indices);
  }
  for (let c = 0; c < size; c++) {
    const indices = Array.from({ length: size }, (_, r) => r * size + c);
    if (indices.every(isMarked)) lines.push(indices);
  }
  const diag1 = Array.from({ length: size }, (_, i) => i * size + i);
  if (diag1.every(isMarked)) lines.push(diag1);

  const diag2 = Array.from({ length: size }, (_, i) => i * size + (size - 1 - i));
  if (diag2.every(isMarked)) lines.push(diag2);

  const winningSet = new Set(lines.flat());
  return { count: lines.length, winningSet };
};

export const hexToRgba = (hex, alpha = 1) => {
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

export const compressImageToDataUrl = (file, maxDimension = 1200) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen inválido."));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, targetW, targetH);

        const isPng = file.type === "image/png" || file.type === "image/webp";
        try {
          const out = isPng
            ? canvas.toDataURL("image/webp", 0.88)
            : canvas.toDataURL("image/jpeg", 0.86);
          resolve(out);
        } catch {
          resolve(reader.result);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
