import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  Download,
  Shuffle,
  Upload,
  FileJson,
  Trash2,
  Pencil,
  CheckSquare,
  Star,
  ImagePlus,
  ChevronLeft,
  ChevronRight,
  Trophy,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { uiGlassMono as ui } from "../components/Layout/themes";
import { BingoCard } from "../components/Bingo/BingoCard";
import { BingoInspector } from "../components/Bingo/BingoInspector";
import { exportBingoToPng } from "../components/Bingo/bingoExport";
import {
  createDefaultBingoState,
  createDefaultCell,
  resizeGridCells,
  detectBingoLines,
  compressImageToDataUrl,
  getFreeSpaceTogglePatch,
} from "../components/Bingo/bingoPresets";

const STORAGE_KEY = "plgnm_bingo_state_v2";

const loadSavedState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultBingoState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.cells) || !parsed.gridSize) {
      return createDefaultBingoState();
    }
    const base = createDefaultBingoState();
    return {
      ...base,
      ...parsed,
      style: { ...base.style, ...(parsed.style || {}) },
    };
  } catch {
    return createDefaultBingoState();
  }
};

const MonochromeGlassBackdrop = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0c0c0f]"
    style={{ contain: "strict" }}
  >
    {/* Cohesive liquid monochrome studio mesh */}
    <div
      className="absolute -inset-[18%] will-change-transform"
      style={{
        background: `
          radial-gradient(ellipse 62% 52% at 22% 18%, rgba(255, 255, 255, 0.16) 0%, rgba(165, 165, 178, 0.05) 48%, transparent 74%),
          radial-gradient(ellipse 58% 50% at 82% 84%, rgba(225, 225, 236, 0.14) 0%, rgba(125, 125, 140, 0.04) 50%, transparent 76%),
          radial-gradient(ellipse 46% 38% at 54% 50%, rgba(255, 255, 255, 0.06) 0%, transparent 70%)
        `,
        animation: "plgnm-silk-drift 16s ease-in-out infinite alternate",
      }}
    />
    {/* Soft satin glass veil */}
    <div
      className="absolute inset-0"
      style={{
        background:
          "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 45%, rgba(5, 5, 7, 0.65) 100%)",
      }}
    />
  </div>
);

export default function Bingo() {
  const [state, setState] = useState(loadSavedState);
  const [mode, setMode] = useState("edit");
  const [selectedCell, setSelectedCell] = useState(0);
  const [activeTab, setActiveTab] = useState("cell");
  const [exporting, setExporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState(null);

  const importInputRef = useRef(null);
  const quickPhotoInputRef = useRef(null);
  const quickInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Persist to localStorage safely
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      try {
        const lightweight = {
          ...state,
          cardBgImage: null,
          headerImage: null,
          cells: state.cells.map((c) => ({ ...c, image: null })),
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lightweight));
      } catch {
        /* ignore quota errors */
      }
    }
  }, [state]);

  const totalCells = state.gridSize * state.gridSize;
  const safeSelected = Math.min(selectedCell, totalCells - 1);
  const currentCell = state.cells[safeSelected] || state.cells[0];

  const bingoInfo = useMemo(
    () => detectBingoLines(state.cells, state.gridSize),
    [state.cells, state.gridSize]
  );

  const updateState = useCallback((patch) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateStyle = useCallback((stylePatch) => {
    setState((prev) => ({
      ...prev,
      presetId: "custom",
      style: { ...prev.style, ...stylePatch },
    }));
  }, []);

  const updateCell = useCallback((idx, patch) => {
    setState((prev) => {
      const next = [...prev.cells];
      if (!next[idx]) return prev;
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, cells: next };
    });
  }, []);

  const resetCell = useCallback(
    (idx) => {
      setState((prev) => {
        const next = [...prev.cells];
        if (!next[idx]) return prev;
        const keepText = next[idx].text;
        const keepFree = next[idx].isFreeSpace;
        next[idx] = {
          ...createDefaultCell(idx, keepFree),
          id: next[idx].id,
          text: keepText,
        };
        return { ...prev, cells: next };
      });
      showToast("Estilo de casilla restablecido");
    },
    [showToast]
  );

  const applyCellStyleToAll = useCallback(
    (idx) => {
      setState((prev) => {
        const src = prev.cells[idx];
        if (!src) return prev;
        const next = prev.cells.map((c) => ({
          ...c,
          bgColor: src.bgColor,
          bgOpacity: src.bgOpacity,
          textColor: src.textColor,
          fontId: src.fontId,
          fontSize: src.fontSize,
          fontWeight: src.fontWeight,
          uppercase: src.uppercase,
        }));
        return { ...prev, cells: next };
      });
      showToast("Estilo aplicado a todas las casillas");
    },
    [showToast]
  );

  const applyPreset = useCallback(
    (preset) => {
      setState((prev) => ({
        ...prev,
        presetId: preset.id,
        style: { ...prev.style, ...preset.style },
        cells: prev.cells.map((c) => ({
          ...c,
          bgColor: null,
          bgOpacity: null,
          textColor: null,
          fontId: null,
          fontSize: null,
          fontWeight: null,
          uppercase: null,
        })),
      }));
      showToast(`Estilo "${preset.name}" aplicado`);
    },
    [showToast]
  );

  const handleGridSizeChange = useCallback((newSize) => {
    setState((prev) => {
      if (prev.gridSize === newSize) return prev;
      const resized = resizeGridCells(prev.cells, prev.gridSize, newSize);
      return { ...prev, gridSize: newSize, cells: resized };
    });
    setSelectedCell((prev) => Math.min(prev, newSize * newSize - 1));
  }, []);

  const handleToggleCenterFreeSpace = useCallback(() => {
    setState((prev) => {
      if (prev.gridSize % 2 === 0) return prev;
      const centerIdx = Math.floor((prev.gridSize * prev.gridSize) / 2);
      const next = [...prev.cells];
      if (!next[centerIdx]) return prev;
      next[centerIdx] = {
        ...next[centerIdx],
        ...getFreeSpaceTogglePatch(next[centerIdx]),
      };
      return { ...prev, cells: next };
    });
  }, []);

  const handleToggleMark = useCallback((idx) => {
    setState((prev) => {
      const next = [...prev.cells];
      if (!next[idx]) return prev;
      next[idx] = { ...next[idx], marked: !next[idx].marked };
      return { ...prev, cells: next };
    });
  }, []);

  const handleClearMarks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cells: prev.cells.map((c) => ({ ...c, marked: Boolean(c.isFreeSpace) })),
    }));
    showToast("Marcas reiniciadas");
  }, [showToast]);

  const handleShuffle = useCallback(() => {
    setState((prev) => {
      const total = prev.gridSize * prev.gridSize;
      const slice = prev.cells.slice(0, total);
      const movableIndices = [];
      const movableItems = [];

      slice.forEach((cell, idx) => {
        if (!cell.isFreeSpace) {
          movableIndices.push(idx);
          movableItems.push(cell);
        }
      });

      for (let i = movableItems.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [movableItems[i], movableItems[j]] = [movableItems[j], movableItems[i]];
      }

      const next = [...slice];
      movableIndices.forEach((origIdx, k) => {
        next[origIdx] = movableItems[k];
      });
      return { ...prev, cells: next };
    });
    showToast("Casillas mezcladas (espacios libres fijos)");
  }, [showToast]);

  const handleUploadCellImage = useCallback(
    async (idx, file) => {
      try {
        const dataUrl = await compressImageToDataUrl(file, 800);
        updateCell(idx, { image: dataUrl });
        showToast(`Foto añadida a la casilla #${idx + 1}`);
      } catch {
        showToast("No se pudo cargar la imagen");
      }
    },
    [updateCell, showToast]
  );

  const handleUploadBgImage = useCallback(
    async (file) => {
      try {
        const dataUrl = await compressImageToDataUrl(file, 1500);
        updateState({ cardBgImage: dataUrl });
        showToast("Fondo del cartón actualizado");
      } catch {
        showToast("No se pudo cargar la imagen de fondo");
      }
    },
    [updateState, showToast]
  );

  const handleUploadHeaderImage = useCallback(
    async (file) => {
      try {
        const dataUrl = await compressImageToDataUrl(file, 400);
        updateState({ headerImage: dataUrl, showHeader: true });
        showToast("Ícono de encabezado actualizado");
      } catch {
        showToast("No se pudo cargar el ícono");
      }
    },
    [updateState, showToast]
  );

  const handleClearAllCellPhotos = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cells: prev.cells.map((c) => ({ ...c, image: null })),
    }));
    showToast("Fotos de casillas eliminadas");
  }, [showToast]);

  const handleExportPng = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportBingoToPng(state, { includeMarks: mode === "play" });
      showToast("Imagen PNG descargada");
    } catch {
      showToast("Error al exportar PNG");
    } finally {
      setExporting(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bingo-${state.gridSize}x${state.gridSize}-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Plantilla JSON guardada");
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed && Array.isArray(parsed.cells) && parsed.gridSize) {
          const base = createDefaultBingoState();
          setState({
            ...base,
            ...parsed,
            style: { ...base.style, ...(parsed.style || {}) },
          });
          setSelectedCell(0);
          showToast("Bingo importado");
        } else {
          showToast("Archivo JSON no válido");
        }
      } catch {
        showToast("Error al leer el JSON");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleResetAll = () => {
    setState(createDefaultBingoState());
    setSelectedCell(0);
    setConfirmReset(false);
    showToast("Cartón reiniciado");
  };

  const stepCell = (delta) => {
    setSelectedCell((prev) => (prev + delta + totalCells) % totalCells);
  };

  const hasVisibleHeader =
    state.showHeader &&
    Boolean(state.title?.trim() || state.subtitle?.trim() || state.headerImage);

  // Keeps the square Bingo card + header + quick bar strictly within desktop viewport height
  const desktopCardMaxWidth = hasVisibleHeader
    ? state.headerImage
      ? "lg:max-w-[min(100%,560px,calc(100dvh-295px))]"
      : "lg:max-w-[min(100%,560px,calc(100dvh-255px))]"
    : "lg:max-w-[min(100%,580px,calc(100dvh-200px))]";

  return (
    <div className="relative min-h-[100dvh] lg:h-[100dvh] w-full overflow-x-hidden lg:overflow-hidden bg-[#0c0c0f] text-white">
      <MonochromeGlassBackdrop />

      {/* Toast notification */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 pointer-events-none">
          <div className="rounded-full border border-white/20 bg-black/80 px-4 py-2 font-mono text-xs text-white backdrop-blur-xl shadow-[0_10px_30px_rgba(0,0,0,0.6)]">
            {toast}
          </div>
        </div>
      )}

      {/* Hidden JSON file input */}
      <input
        ref={importInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={handleImportJson}
      />

      {/* Hidden quick cell photo input */}
      <input
        ref={quickPhotoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleUploadCellImage(safeSelected, file);
          e.target.value = "";
        }}
      />

      <main className="relative z-10 mx-auto flex min-h-[100dvh] lg:h-full lg:min-h-0 max-w-7xl flex-col px-3 sm:px-6 lg:px-8 pt-12 pb-6 lg:pb-3">
        {/* Top Glass Action Bar */}
        <div
          className={`${ui.panel} mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4`}
        >
          <div className="flex items-center gap-2">
            <Link
              to="/"
              aria-label="Volver al inicio"
              className={`${ui.btnGhost} flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center`}
            >
              <ArrowLeft size={15} />
            </Link>

            {/* Mode Switcher */}
            <div className="flex items-center rounded-xl border border-white/[0.1] bg-black/40 p-0.5">
              <button
                type="button"
                onClick={() => setMode("edit")}
                className={`flex items-center gap-1.5 rounded-[10px] px-2.5 sm:px-3 py-1.5 text-[11px] font-mono transition-all cursor-pointer ${
                  mode === "edit"
                    ? "bg-white text-black font-semibold"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <Pencil size={12} />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => setMode("play")}
                className={`flex items-center gap-1.5 rounded-[10px] px-2.5 sm:px-3 py-1.5 text-[11px] font-mono transition-all cursor-pointer ${
                  mode === "play"
                    ? "bg-white text-black font-semibold"
                    : "text-white/60 hover:text-white"
                }`}
              >
                <CheckSquare size={12} />
                <span>Jugar</span>
              </button>
            </div>

            {mode === "play" && (
              <div className="flex items-center gap-1.5">
                {bingoInfo.count > 0 && (
                  <span className="flex items-center gap-1 rounded-full border border-[#E23F31]/50 bg-[#E23F31]/20 px-2.5 py-1 font-mono text-[10px] font-bold text-white">
                    <Trophy size={11} className="text-[#E23F31]" />
                    BINGO ×{bingoInfo.count}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleClearMarks}
                  title="Quitar marcas"
                  className={`${ui.btnGhost} flex items-center gap-1 px-2.5 py-1.5 text-[11px]`}
                >
                  <RotateCcw size={12} />
                  <span className="hidden sm:inline">Limpiar marcas</span>
                </button>
              </div>
            )}
          </div>

          {/* Center Quick Grid Size (md+) */}
          <div className="hidden md:flex items-center gap-1 rounded-xl border border-white/[0.08] bg-black/35 p-0.5">
            {[3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleGridSizeChange(n)}
                className={`rounded-[9px] px-2.5 py-1 text-[11px] font-mono transition-all cursor-pointer ${
                  state.gridSize === n
                    ? "bg-white/20 text-white font-semibold"
                    : "text-white/45 hover:text-white"
                }`}
              >
                {n}×{n}
              </button>
            ))}
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleShuffle}
              title="Mezclar casillas"
              className={`${ui.btnGhost} flex h-8 w-8 sm:h-9 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 text-[11px]`}
            >
              <Shuffle size={14} />
              <span className="hidden xl:inline">Mezclar</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="Guardar proyecto JSON"
              className={`${ui.btnGhost} flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center`}
            >
              <FileJson size={14} />
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Importar proyecto JSON"
              className={`${ui.btnGhost} flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center`}
            >
              <Upload size={14} />
            </button>

            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title="Reiniciar cartón"
              className={`${ui.btnDanger} flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center`}
            >
              <Trash2 size={14} />
            </button>

            <button
              type="button"
              onClick={handleExportPng}
              disabled={exporting}
              className={`${ui.btnPrimary} flex h-8 sm:h-9 items-center gap-1.5 px-3 sm:px-4 text-xs`}
            >
              {exporting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}
              <span>PNG</span>
            </button>
          </div>
        </div>

        {/* Main Studio Workspace */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_390px] gap-4 items-stretch">
          {/* Left / Top: Live Bingo Card Stage */}
          <div className="flex min-h-0 flex-col items-center justify-center gap-2.5 w-full">
            <div className={`w-full max-w-[560px] ${desktopCardMaxWidth}`}>
              <BingoCard
                state={state}
                mode={mode}
                selectedCell={safeSelected}
                onSelectCell={(idx) => {
                  setSelectedCell(idx);
                }}
                onToggleMark={handleToggleMark}
                onDropCellImage={handleUploadCellImage}
              />
            </div>

            {/* Fast Inline Quick-Edit Bar (Ideal for Mobile & Rapid Desktop Entry) */}
            {mode === "edit" && currentCell && (
              <div
                className={`${ui.panel} w-full max-w-[560px] ${desktopCardMaxWidth} shrink-0 p-2 sm:p-2.5`}
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <div className="flex items-center gap-1 shrink-0 order-1">
                    <button
                      type="button"
                      onClick={() => stepCell(-1)}
                      aria-label="Casilla anterior"
                      className={`${ui.btnGhost} flex h-9 w-8 items-center justify-center`}
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <span className="min-w-[42px] text-center font-mono text-[11px] font-semibold text-white/80">
                      #{safeSelected + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepCell(1)}
                      aria-label="Casilla siguiente"
                      className={`${ui.btnGhost} flex h-9 w-8 items-center justify-center`}
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <input
                    ref={quickInputRef}
                    type="text"
                    value={currentCell.text}
                    onChange={(e) =>
                      updateCell(safeSelected, { text: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        stepCell(1);
                      }
                    }}
                    placeholder={`Predicción #${safeSelected + 1} (Enter → siguiente)`}
                    className={`${ui.input} order-3 sm:order-2 h-9 w-full sm:w-auto sm:min-w-0 sm:flex-1 px-3 text-xs sm:text-sm`}
                  />

                  <div className="ml-auto sm:ml-0 flex items-center gap-1.5 shrink-0 order-2 sm:order-3">
                    <button
                      type="button"
                      title="Alternar espacio libre"
                      onClick={() =>
                        updateCell(safeSelected, getFreeSpaceTogglePatch(currentCell))
                      }
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all cursor-pointer ${
                        currentCell.isFreeSpace
                          ? "bg-white text-black"
                          : "border border-white/15 bg-white/[0.05] text-white/70 hover:bg-white/10"
                      }`}
                    >
                      <Star
                        size={14}
                        fill={currentCell.isFreeSpace ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      type="button"
                      title="Subir foto a esta casilla"
                      onClick={() => quickPhotoInputRef.current?.click()}
                      className={`${ui.btnGhost} flex h-9 w-9 shrink-0 items-center justify-center`}
                    >
                      <ImagePlus size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {mode === "play" && (
              <div className="w-full max-w-[560px] shrink-0 text-center font-mono text-[11px] text-white/50">
                Toca cualquier casilla para marcar o desmarcar tus predicciones cumplidas.
              </div>
            )}
          </div>

          {/* Right / Bottom: Monochrome Glassy Inspector */}
          <div className="w-full min-h-0 lg:h-full">
            <BingoInspector
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              state={state}
              selectedCell={safeSelected}
              onUpdateState={updateState}
              onUpdateStyle={updateStyle}
              onUpdateCell={updateCell}
              onResetCell={resetCell}
              onApplyCellStyleToAll={applyCellStyleToAll}
              onApplyPreset={applyPreset}
              onToggleCenterFreeSpace={handleToggleCenterFreeSpace}
              onGridSizeChange={handleGridSizeChange}
              onUploadCellImage={handleUploadCellImage}
              onUploadBgImage={handleUploadBgImage}
              onUploadHeaderImage={handleUploadHeaderImage}
              onClearAllCellPhotos={handleClearAllCellPhotos}
            />
          </div>
        </div>
      </main>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className={`${ui.panel} w-full max-w-sm p-5 text-center space-y-4`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-white">
                ¿Reiniciar Bingo?
              </h3>
              <p className="text-xs leading-relaxed text-white/55">
                Se borrarán todas las predicciones, fotos y estilos actuales del cartón.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className={`${ui.btnGhost} py-2 text-xs`}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleResetAll}
                className={`${ui.btnPrimary} py-2 text-xs`}
              >
                Reiniciar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
