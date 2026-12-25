import React, { useRef } from "react";
import {
  Star,
  ImagePlus,
  Trash2,
  RotateCcw,
  CopyCheck,
  Sparkles,
  Sliders,
  Type,
  Palette,
  Image as ImageIcon,
  Check,
  Grid3x3,
} from "lucide-react";
import { uiGlassMono as ui } from "../Layout/themes";
import {
  BINGO_FONTS,
  BINGO_PRESETS,
  MONO_SWATCHES,
  ACCENT_SWATCHES,
  getFreeSpaceTogglePatch,
} from "./bingoPresets";

const ColorPickerRow = ({
  label,
  value,
  fallback,
  onChange,
  onReset,
  showReset = false,
}) => {
  const effective = value || fallback || "#ffffff";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className={ui.label}>{label}</span>
        <div className="flex items-center gap-1.5">
          {showReset && value && (
            <button
              type="button"
              onClick={onReset}
              className="rounded-md px-1.5 py-0.5 font-mono text-[9px] uppercase text-white/50 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              Global
            </button>
          )}
          <label className="relative flex h-6 w-12 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-white/20 bg-black/40">
            <span
              className="h-full w-full"
              style={{ backgroundColor: effective }}
            />
            <input
              type="color"
              value={effective}
              onChange={(e) => onChange(e.target.value)}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              aria-label={label}
            />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MONO_SWATCHES.map((swatch) => {
          const active = value?.toLowerCase() === swatch.toLowerCase();
          return (
            <button
              key={swatch}
              type="button"
              onClick={() => onChange(swatch)}
              title={swatch}
              className={`h-5 w-5 rounded-md border transition-transform cursor-pointer ${
                active
                  ? "scale-110 border-white ring-1 ring-white/80"
                  : "border-white/20 hover:scale-105"
              }`}
              style={{ backgroundColor: swatch }}
            />
          );
        })}
        <span className="mx-0.5 h-5 w-px bg-white/10" />
        {ACCENT_SWATCHES.map((swatch) => {
          const active = value?.toLowerCase() === swatch.toLowerCase();
          return (
            <button
              key={swatch}
              type="button"
              onClick={() => onChange(swatch)}
              title={swatch}
              className={`h-5 w-5 rounded-md border transition-transform cursor-pointer ${
                active
                  ? "scale-110 border-white ring-1 ring-white/80"
                  : "border-white/20 hover:scale-105"
              }`}
              style={{ backgroundColor: swatch }}
            />
          );
        })}
      </div>
    </div>
  );
};

const SliderRow = ({ label, value, min, max, step = 1, unit = "", onChange }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between">
      <span className={ui.label}>{label}</span>
      <span className="font-mono text-[11px] text-white/75">
        {typeof value === "number" ? Math.round(value * 100) / 100 : value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
    />
  </div>
);

const TABS = [
  { id: "cell", label: "Celda", icon: Type },
  { id: "presets", label: "Estilos", icon: Sparkles },
  { id: "design", label: "Diseño", icon: Sliders },
  { id: "media", label: "Fotos", icon: ImageIcon },
];

export const BingoInspector = ({
  activeTab,
  setActiveTab,
  state,
  selectedCell,
  onUpdateState,
  onUpdateStyle,
  onUpdateCell,
  onResetCell,
  onApplyCellStyleToAll,
  onApplyPreset,
  onToggleCenterFreeSpace,
  onGridSizeChange,
  onUploadCellImage,
  onUploadBgImage,
  onUploadHeaderImage,
  onClearAllCellPhotos,
}) => {
  const cellPhotoInputRef = useRef(null);
  const bgPhotoInputRef = useRef(null);
  const headerPhotoInputRef = useRef(null);

  const cell = state.cells[selectedCell] || state.cells[0];
  const { style, gridSize } = state;
  const centerIndex = gridSize % 2 === 1 ? Math.floor((gridSize * gridSize) / 2) : -1;
  const centerIsFree = centerIndex >= 0 && Boolean(state.cells[centerIndex]?.isFreeSpace);
  const cellPhotosCount = state.cells.filter((c) => Boolean(c.image)).length;

  return (
    <div className={`${ui.panel} flex flex-col overflow-hidden lg:h-full lg:min-h-0`}>
      {/* Tab Bar */}
      <div className="grid shrink-0 grid-cols-4 gap-1 border-b border-white/[0.08] bg-black/25 p-1.5">
        {TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-mono transition-all cursor-pointer ${
                active
                  ? "bg-white text-black font-semibold shadow-sm"
                  : "text-white/60 hover:bg-white/[0.07] hover:text-white"
              }`}
            >
              <tab.icon size={13} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-5 max-h-[68vh] lg:max-h-none">
        {/* ================= TAB 1: SELECTED CELL ================= */}
        {activeTab === "cell" && cell && (
          <>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className={ui.label}>Casilla seleccionada</p>
                <p className="font-mono text-xs text-white/90">
                  #{selectedCell + 1} • Fila {Math.floor(selectedCell / gridSize) + 1}, Col{" "}
                  {(selectedCell % gridSize) + 1}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onResetCell(selectedCell)}
                title="Restablecer estilo de esta celda"
                className={`${ui.btnGhost} flex items-center gap-1.5 px-2.5 py-1.5 text-[10px]`}
              >
                <RotateCcw size={11} />
                Restablecer
              </button>
            </div>

            {/* Prediction Text */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="bingo-cell-text" className={ui.label}>
                  Texto de predicción
                </label>
                {cell.text && (
                  <button
                    type="button"
                    onClick={() => onUpdateCell(selectedCell, { text: "" })}
                    className="font-mono text-[10px] text-white/45 hover:text-white cursor-pointer"
                  >
                    Limpiar
                  </button>
                )}
              </div>
              <textarea
                id="bingo-cell-text"
                rows={3}
                value={cell.text}
                onChange={(e) => onUpdateCell(selectedCell, { text: e.target.value })}
                placeholder="Escribe una predicción para esta casilla..."
                className={`${ui.input} w-full resize-none px-3 py-2 text-sm`}
              />
            </div>

            {/* Free Space Controls */}
            <div className={`${ui.panelSubtle} p-3 space-y-2.5`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Star
                    size={14}
                    className={cell.isFreeSpace ? "text-white" : "text-white/40"}
                    fill={cell.isFreeSpace ? "currentColor" : "none"}
                  />
                  <div>
                    <p className="text-xs font-medium text-white">Espacio libre</p>
                    <p className="text-[10px] text-white/45">
                      Personalizable con texto, color y foto
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCell(selectedCell, getFreeSpaceTogglePatch(cell))
                  }
                  className={`px-3 py-1.5 text-[11px] rounded-lg font-mono transition-all cursor-pointer ${
                    cell.isFreeSpace
                      ? "bg-white text-black font-semibold"
                      : "border border-white/15 bg-white/[0.05] text-white/75 hover:bg-white/10"
                  }`}
                >
                  {cell.isFreeSpace ? "Activo" : "Activar"}
                </button>
              </div>

              {centerIndex >= 0 && (
                <button
                  type="button"
                  onClick={onToggleCenterFreeSpace}
                  className={`${ui.btnGhost} w-full py-1.5 text-[11px] flex items-center justify-center gap-1.5`}
                >
                  <Star size={12} />
                  {centerIsFree
                    ? "Quitar espacio libre central"
                    : "Añadir espacio libre al centro"}
                </button>
              )}
            </div>

            {/* Cell Photo */}
            <div className={`${ui.panelSubtle} p-3 space-y-3`}>
              <div className="flex items-center justify-between">
                <span className={ui.label}>Foto de la casilla</span>
                <input
                  ref={cellPhotoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadCellImage(selectedCell, file);
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => cellPhotoInputRef.current?.click()}
                    className={`${ui.btnGhost} flex items-center gap-1.5 px-2.5 py-1.5 text-[10px]`}
                  >
                    <ImagePlus size={12} />
                    {cell.image ? "Cambiar" : "Subir foto"}
                  </button>
                  {cell.image && (
                    <button
                      type="button"
                      onClick={() => onUpdateCell(selectedCell, { image: null })}
                      className={`${ui.btnDanger} p-1.5`}
                      title="Quitar foto"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>

              {cell.image && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateCell(selectedCell, { imageFit: "cover" })}
                      className={`flex-1 py-1 text-[11px] font-mono rounded-lg cursor-pointer ${
                        (cell.imageFit || "cover") === "cover"
                          ? "bg-white text-black font-semibold"
                          : "border border-white/10 bg-white/5 text-white/70"
                      }`}
                    >
                      Cubrir
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateCell(selectedCell, { imageFit: "contain" })}
                      className={`flex-1 py-1 text-[11px] font-mono rounded-lg cursor-pointer ${
                        cell.imageFit === "contain"
                          ? "bg-white text-black font-semibold"
                          : "border border-white/10 bg-white/5 text-white/70"
                      }`}
                    >
                      Ajustar
                    </button>
                  </div>
                  <SliderRow
                    label="Oscurecer foto (legibilidad)"
                    value={Math.round((cell.imageDim ?? 0.45) * 100)}
                    min={0}
                    max={85}
                    unit="%"
                    onChange={(v) => onUpdateCell(selectedCell, { imageDim: v / 100 })}
                  />
                </div>
              )}
            </div>

            {/* Individual Colors */}
            <ColorPickerRow
              label="Color de fondo (celda)"
              value={cell.bgColor}
              fallback={cell.isFreeSpace ? style.freeSpaceBg : style.cellBg}
              showReset
              onChange={(hex) =>
                onUpdateCell(selectedCell, {
                  bgColor: hex,
                  bgOpacity: cell.bgOpacity ?? 0.38,
                })
              }
              onReset={() =>
                onUpdateCell(selectedCell, { bgColor: null, bgOpacity: null })
              }
            />

            {cell.bgColor && (
              <SliderRow
                label="Opacidad de esta celda"
                value={Math.round((cell.bgOpacity ?? 0.38) * 100)}
                min={5}
                max={100}
                unit="%"
                onChange={(v) => onUpdateCell(selectedCell, { bgOpacity: v / 100 })}
              />
            )}

            <ColorPickerRow
              label="Color de texto (celda)"
              value={cell.textColor}
              fallback={cell.isFreeSpace ? style.freeSpaceTextColor : style.cellTextColor}
              showReset
              onChange={(hex) => onUpdateCell(selectedCell, { textColor: hex })}
              onReset={() => onUpdateCell(selectedCell, { textColor: null })}
            />

            {/* Individual Font */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="bingo-cell-font" className={ui.label}>
                  Tipografía de esta celda
                </label>
                {cell.fontId && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateCell(selectedCell, {
                        fontId: null,
                        fontSize: null,
                        fontWeight: null,
                        uppercase: null,
                      })
                    }
                    className="font-mono text-[9px] uppercase text-white/50 hover:text-white cursor-pointer"
                  >
                    Global
                  </button>
                )}
              </div>
              <select
                id="bingo-cell-font"
                value={cell.fontId || ""}
                onChange={(e) =>
                  onUpdateCell(selectedCell, {
                    fontId: e.target.value || null,
                  })
                }
                className={`${ui.input} w-full px-3 py-2 text-xs font-mono`}
              >
                <option value="" className="bg-[#121215]">
                  Usar fuente global
                </option>
                {BINGO_FONTS.map((f) => (
                  <option key={f.id} value={f.id} className="bg-[#121215]">
                    {f.label}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCell(selectedCell, {
                      fontWeight:
                        (cell.fontWeight || style.fontWeight) === "700" ? "400" : "700",
                    })
                  }
                  className={`py-1.5 text-[11px] font-mono rounded-xl cursor-pointer ${
                    (cell.fontWeight || style.fontWeight) === "700"
                      ? ui.btnActive
                      : ui.btnGhost
                  }`}
                >
                  Negrita
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateCell(selectedCell, {
                      uppercase: !(
                        cell.uppercase !== null && cell.uppercase !== undefined
                          ? cell.uppercase
                          : style.uppercase
                      ),
                    })
                  }
                  className={`py-1.5 text-[11px] font-mono rounded-xl cursor-pointer ${
                    (
                      cell.uppercase !== null && cell.uppercase !== undefined
                        ? cell.uppercase
                        : style.uppercase
                    )
                      ? ui.btnActive
                      : ui.btnGhost
                  }`}
                >
                  MAYÚSCULAS
                </button>
              </div>

              <SliderRow
                label="Tamaño de letra (celda)"
                value={cell.fontSize || style.fontSize || 13}
                min={9}
                max={24}
                unit="px"
                onChange={(v) => onUpdateCell(selectedCell, { fontSize: v })}
              />
            </div>

            <button
              type="button"
              onClick={() => onApplyCellStyleToAll(selectedCell)}
              className={`${ui.btnGhost} w-full py-2 text-[11px] flex items-center justify-center gap-1.5`}
            >
              <CopyCheck size={13} />
              Aplicar estilo de esta celda a todas
            </button>
          </>
        )}

        {/* ================= TAB 2: PRESETS ================= */}
        {activeTab === "presets" && (
          <div className="space-y-3">
            <div>
              <p className={ui.label}>Estilos predeterminados</p>
              <p className="mt-1 text-xs text-white/50">
                Aplica un estilo visual completo sin borrar tus textos ni tus fotos.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
              {BINGO_PRESETS.map((preset) => {
                const active = state.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className={`group flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                      active
                        ? "border-white/50 bg-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
                        : "border-white/[0.08] bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.07]"
                    }`}
                  >
                    {/* Mini 3x3 swatch preview */}
                    <div
                      className="grid h-12 w-12 shrink-0 grid-cols-3 gap-0.5 rounded-lg border p-1"
                      style={{
                        backgroundColor: preset.preview.bg,
                        borderColor: `${preset.preview.border}40`,
                      }}
                    >
                      {Array.from({ length: 9 }, (_, i) => (
                        <span
                          key={i}
                          className="rounded-[2px]"
                          style={{
                            backgroundColor:
                              i === 4 ? preset.preview.text : preset.preview.cell,
                            border: `1px solid ${preset.preview.border}33`,
                          }}
                        />
                      ))}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-white">
                          {preset.name}
                        </span>
                        {active && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-black">
                            <Check size={10} strokeWidth={3} />
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                        {preset.tag}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= TAB 3: GLOBAL DESIGN ================= */}
        {activeTab === "design" && (
          <>
            {/* Grid Size */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5">
                <Grid3x3 size={12} className="text-white/50" />
                <span className={ui.label}>Cuadrícula (siempre cuadrada)</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[3, 4, 5, 6, 7].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onGridSizeChange(n)}
                    className={`py-2 text-xs font-mono rounded-xl transition-all cursor-pointer ${
                      gridSize === n ? ui.btnPrimary : ui.btnGhost
                    }`}
                  >
                    {n}×{n}
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className={`${ui.panelSubtle} p-3 space-y-2.5`}>
              <div className="flex items-center justify-between">
                <span className={ui.label}>Encabezado</span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateState({ showHeader: !state.showHeader })
                  }
                  className={`px-2.5 py-1 rounded-lg font-mono text-[10px] cursor-pointer ${
                    state.showHeader
                      ? "bg-white text-black font-semibold"
                      : "border border-white/15 bg-white/5 text-white/60"
                  }`}
                >
                  {state.showHeader ? "Visible" : "Oculto"}
                </button>
              </div>
              {state.showHeader && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={state.title}
                    onChange={(e) => onUpdateState({ title: e.target.value })}
                    placeholder="Título del Bingo"
                    className={`${ui.input} w-full px-3 py-1.5 text-xs`}
                  />
                  <input
                    type="text"
                    value={state.subtitle}
                    onChange={(e) => onUpdateState({ subtitle: e.target.value })}
                    placeholder="Subtítulo (opcional)"
                    className={`${ui.input} w-full px-3 py-1.5 text-xs font-mono`}
                  />
                </div>
              )}
            </div>

            {/* Global Typography */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5">
                <Type size={12} className="text-white/50" />
                <span className={ui.label}>Tipografía global</span>
              </div>
              <select
                value={style.fontId}
                onChange={(e) => onUpdateStyle({ fontId: e.target.value })}
                className={`${ui.input} w-full px-3 py-2 text-xs font-mono`}
              >
                {BINGO_FONTS.map((f) => (
                  <option key={f.id} value={f.id} className="bg-[#121215]">
                    {f.label}
                  </option>
                ))}
              </select>

              <SliderRow
                label="Tamaño de letra"
                value={style.fontSize}
                min={9}
                max={22}
                unit="px"
                onChange={(v) => onUpdateStyle({ fontSize: v })}
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateStyle({
                      fontWeight: style.fontWeight === "700" ? "500" : "700",
                    })
                  }
                  className={`py-1.5 text-[11px] font-mono rounded-xl cursor-pointer ${
                    style.fontWeight === "700" ? ui.btnActive : ui.btnGhost
                  }`}
                >
                  Negrita
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateStyle({ uppercase: !style.uppercase })}
                  className={`py-1.5 text-[11px] font-mono rounded-xl cursor-pointer ${
                    style.uppercase ? ui.btnActive : ui.btnGhost
                  }`}
                >
                  MAYÚSCULAS
                </button>
              </div>
            </div>

            {/* Global Colors */}
            <div className="space-y-4 pt-1 border-t border-white/[0.08]">
              <div className="flex items-center gap-1.5">
                <Palette size={12} className="text-white/50" />
                <span className={ui.label}>Colores del cartón</span>
              </div>

              <ColorPickerRow
                label="Fondo del cartón"
                value={style.cardBg}
                onChange={(hex) =>
                  onUpdateStyle({ cardBg: hex, cardUseGradient: false })
                }
              />

              <ColorPickerRow
                label="Fondo de recuadros"
                value={style.cellBg}
                onChange={(hex) => onUpdateStyle({ cellBg: hex })}
              />

              <ColorPickerRow
                label="Color de letra"
                value={style.cellTextColor}
                onChange={(hex) =>
                  onUpdateStyle({ cellTextColor: hex, headerColor: hex })
                }
              />

              <ColorPickerRow
                label="Color de bordes"
                value={style.cellBorderColor}
                onChange={(hex) =>
                  onUpdateStyle({
                    cellBorderColor: hex,
                    cardBorderColor: hex,
                  })
                }
              />

              <ColorPickerRow
                label="Fondo espacio libre"
                value={style.freeSpaceBg}
                onChange={(hex) => onUpdateStyle({ freeSpaceBg: hex })}
              />

              <ColorPickerRow
                label="Texto espacio libre"
                value={style.freeSpaceTextColor}
                onChange={(hex) => onUpdateStyle({ freeSpaceTextColor: hex })}
              />
            </div>

            {/* Geometry & Glassmorphism */}
            <div className="space-y-3 pt-2 border-t border-white/[0.08]">
              <span className={ui.label}>Vidrio y geometría</span>
              <SliderRow
                label="Opacidad de recuadros"
                value={Math.round((style.cellOpacity ?? 0.08) * 100)}
                min={2}
                max={100}
                unit="%"
                onChange={(v) => onUpdateStyle({ cellOpacity: v / 100 })}
              />
              <SliderRow
                label="Desenfoque vidrio (Glass)"
                value={style.cellGlassBlur ?? 14}
                min={0}
                max={24}
                unit="px"
                onChange={(v) => onUpdateStyle({ cellGlassBlur: v })}
              />
              <SliderRow
                label="Redondeo de esquinas"
                value={style.cellRadius ?? 12}
                min={0}
                max={22}
                unit="px"
                onChange={(v) => onUpdateStyle({ cellRadius: v })}
              />
              <SliderRow
                label="Espaciado entre casillas"
                value={style.cellGap ?? 8}
                min={0}
                max={18}
                unit="px"
                onChange={(v) => onUpdateStyle({ cellGap: v })}
              />
              <SliderRow
                label="Grosor de borde"
                value={style.cellBorderWidth ?? 1}
                min={0}
                max={4}
                unit="px"
                onChange={(v) => onUpdateStyle({ cellBorderWidth: v })}
              />
            </div>
          </>
        )}

        {/* ================= TAB 4: BACKGROUND & MEDIA ================= */}
        {activeTab === "media" && (
          <div className="space-y-4">
            {/* Card Background Photo */}
            <div className={`${ui.panelSubtle} p-3.5 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-white">Fondo del cartón</p>
                  <p className="text-[10px] text-white/45">
                    Usa cualquier imagen detrás de las casillas
                  </p>
                </div>
                <input
                  ref={bgPhotoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadBgImage(file);
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => bgPhotoInputRef.current?.click()}
                    className={`${ui.btnPrimary} flex items-center gap-1.5 px-3 py-1.5 text-[11px]`}
                  >
                    <ImagePlus size={13} />
                    {state.cardBgImage ? "Cambiar" : "Subir"}
                  </button>
                  {state.cardBgImage && (
                    <button
                      type="button"
                      onClick={() => onUpdateState({ cardBgImage: null })}
                      className={`${ui.btnDanger} p-1.5`}
                      title="Quitar fondo"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>

              {state.cardBgImage && (
                <div className="space-y-3 pt-1">
                  <div className="relative h-24 w-full overflow-hidden rounded-lg border border-white/15">
                    <img
                      src={state.cardBgImage}
                      alt="Fondo actual"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateState({ cardBgImageFit: "cover" })}
                      className={`py-1.5 text-[11px] font-mono rounded-lg cursor-pointer ${
                        (state.cardBgImageFit || "cover") === "cover"
                          ? "bg-white text-black font-semibold"
                          : "border border-white/10 bg-white/5 text-white/70"
                      }`}
                    >
                      Cubrir
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateState({ cardBgImageFit: "contain" })}
                      className={`py-1.5 text-[11px] font-mono rounded-lg cursor-pointer ${
                        state.cardBgImageFit === "contain"
                          ? "bg-white text-black font-semibold"
                          : "border border-white/10 bg-white/5 text-white/70"
                      }`}
                    >
                      Ajustar
                    </button>
                  </div>

                  <SliderRow
                    label="Oscurecer fondo"
                    value={Math.round((state.cardBgImageDim ?? 0.45) * 100)}
                    min={0}
                    max={85}
                    unit="%"
                    onChange={(v) => onUpdateState({ cardBgImageDim: v / 100 })}
                  />
                  <SliderRow
                    label="Desenfoque de fondo"
                    value={state.cardBgImageBlur ?? 0}
                    min={0}
                    max={16}
                    unit="px"
                    onChange={(v) => onUpdateState({ cardBgImageBlur: v })}
                  />
                </div>
              )}
            </div>

            {/* Header Logo / Icon */}
            <div className={`${ui.panelSubtle} p-3.5 space-y-2.5`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-white">Ícono / Logo del título</p>
                  <p className="text-[10px] text-white/45">
                    Aparece arriba del título del Bingo
                  </p>
                </div>
                <input
                  ref={headerPhotoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadHeaderImage(file);
                    e.target.value = "";
                  }}
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => headerPhotoInputRef.current?.click()}
                    className={`${ui.btnGhost} flex items-center gap-1.5 px-2.5 py-1.5 text-[11px]`}
                  >
                    <ImagePlus size={12} />
                    {state.headerImage ? "Cambiar" : "Subir"}
                  </button>
                  {state.headerImage && (
                    <button
                      type="button"
                      onClick={() => onUpdateState({ headerImage: null })}
                      className={`${ui.btnDanger} p-1.5`}
                      title="Quitar ícono"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Cell Photos Summary */}
            <div className={`${ui.panelSubtle} p-3.5 space-y-2`}>
              <div className="flex items-center justify-between">
                <span className={ui.label}>Fotos en casillas</span>
                <span className="font-mono text-xs text-white/80">
                  {cellPhotosCount} / {gridSize * gridSize}
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-white/50">
                Puedes subir una foto en la pestaña <strong className="text-white/80">Celda</strong> o
                arrastrar cualquier imagen directamente encima de un recuadro del tablero.
              </p>
              {cellPhotosCount > 0 && (
                <button
                  type="button"
                  onClick={onClearAllCellPhotos}
                  className={`${ui.btnDanger} mt-1 w-full py-1.5 text-[11px] flex items-center justify-center gap-1.5`}
                >
                  <Trash2 size={12} />
                  Quitar todas las fotos de casillas
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BingoInspector;
