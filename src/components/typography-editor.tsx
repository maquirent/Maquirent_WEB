"use client";
import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { ALargeSmall, RotateCcw, SlidersHorizontal } from "lucide-react";
import { defaultTypography, typeCategories, typeScale, typographyLimits, typographyPresets, type TypeCategory, type Typography } from "@/lib/typography";
import { ease } from "./animation";
import { Panel, SaveBar } from "./dashboard-ui";
import { LivePreview, PreviewSheet } from "./live-preview";
import { useSite } from "./site-provider";
import styles from "./editor.module.css";

// Tamaño de muestra dentro del panel; los títulos se reducen para que quepan.
const sampleSize: Record<TypeCategory, number> = { titles: 34, subtitles: 26, text: 17, labels: 14, ui: 16 };
const pages = [
  { path: "/", name: "Inicio" },
  { path: "/servicios", name: "Servicios" },
  { path: "/productos", name: "Productos" },
  { path: "/llantas", name: "Llantas" },
  { path: "/contacto", name: "Contacto" },
];

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const { min, max, step } = typographyLimits;
  return (
    <div className={styles.slider}>
      <button type="button" aria-label={`Reducir ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>A−</button>
      <input
        type="range" min={min} max={max} step={step} value={value} aria-label={label} aria-valuetext={`${value} por ciento`}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <button type="button" aria-label={`Aumentar ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>A+</button>
      <output>{value}%</output>
    </div>
  );
}

export function TypographyEditor() {
  const { data, save } = useSite();
  const saved = data.typography ?? defaultTypography;
  const [draft, setDraft] = useState<Typography | null>(null);
  const [path, setPath] = useState("/");
  const [previewing, setPreviewing] = useState(false);
  const closePreview = useCallback(() => setPreviewing(false), []);
  const current = draft ?? saved;
  const set = (key: keyof Typography, value: number) => setDraft({ ...current, [key]: value });
  const pending = (Object.keys(current) as (keyof Typography)[]).filter((key) => current[key] !== saved[key]).length;
  const original = (Object.keys(current) as (keyof Typography)[]).every((key) => current[key] === 100);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (await save({ ...data, typography: current })) setDraft(null);
      }}
    >
      <div className={styles.columns}>
        <div className={styles.sections}>
          <Panel title="Tamaño general" description="Cambia toda la letra del sitio de una sola vez." icon={<ALargeSmall size={22} />}>
            <div className={styles.typeGeneral}>
              <div className={styles.presets}>
                {typographyPresets.map((preset) => (
                  <button key={preset.name} type="button" aria-pressed={current.general === preset.general} onClick={() => set("general", preset.general)}>
                    {current.general === preset.general && <motion.i layoutId="preset" aria-hidden="true" transition={{ duration: 0.35, ease }} />}
                    <span style={{ fontSize: 26 * (preset.general / 100) }}>Aa</span>
                    {preset.name}
                  </button>
                ))}
              </div>
              <Slider label="tamaño general" value={current.general} onChange={(value) => set("general", value)} />
            </div>
          </Panel>
          <Panel title="Ajuste por categoría" description="Afina cada tipo de texto. Se combina con el tamaño general." icon={<SlidersHorizontal size={20} />}>
            <div className={styles.categories}>
              {typeCategories.map((category) => {
                const scale = typeScale(current, category.id);
                const capped = (current.general * current[category.id]) / 10_000 > category.max;
                return (
                  <div key={category.id}>
                    <div className={styles.categoryHead}>
                      <strong>{category.name}</strong>
                      <small>{category.hint}</small>
                    </div>
                    <p className={`${styles.sample} ${styles[category.id]}`} style={{ fontSize: sampleSize[category.id] * scale }}>{category.sample}</p>
                    <Slider label={category.name} value={current[category.id]} onChange={(value) => set(category.id, value)} />
                    {capped && <small className={styles.capped}>Llegó al máximo que admite el diseño.</small>}
                  </div>
                );
              })}
            </div>
          </Panel>
          {!original && (
            <button type="button" className={styles.restore} onClick={() => setDraft(defaultTypography)}>
              <RotateCcw size={15} /> Volver a los tamaños originales
            </button>
          )}
        </div>
        <PreviewSheet open={previewing} onClose={closePreview}>
          <div className="filter-tabs h-scroll" role="group" aria-label="Página de la vista previa">
            {pages.map((page) => (
              <button key={page.path} type="button" className={path === page.path ? "selected" : ""} aria-pressed={path === page.path} onClick={() => setPath(page.path)}>{page.name}</button>
            ))}
          </div>
          <LivePreview path={path} data={{ ...data, typography: current }} />
        </PreviewSheet>
      </div>
      <SaveBar pending={pending} onDiscard={() => setDraft(null)} onPreview={() => setPreviewing(true)} />
    </form>
  );
}
