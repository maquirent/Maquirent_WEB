"use client";
import { useState, type ChangeEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CircleHelp, Eye, FileImage, Save, Undo2, Upload } from "lucide-react";
import { ease, reveal as pageReveal } from "./animation";
import { useSite } from "./site-provider";

export const enter = (delay = 0, y = 16) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease },
});
export const reveal = (delay = 0, distance = 18) => ({
  ...pageReveal(delay, distance),
  viewport: { once: true, amount: 0.01 },
});

const library = [
  "hero.jpg",
  "excavadora.jpg",
  "excavadoras.jpg",
  "volteo.jpg",
  "lowboy.jpg",
  "flota.jpg",
  "cargador.jpg",
  "mini.jpg",
  "hyundai.jpg",
];

export function ImageUpload({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const { notify } = useSite();
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  async function select(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5_242_880
    ) {
      notify("Selecciona una imagen JPG, PNG o WebP de hasta 5 MB.");
      e.target.value = "";
      return;
    }
    const form = new FormData();
    form.set("file", file);
    setUploading(true);
    try {
      const response = await fetch("/api/media", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "No se pudo subir la imagen.");
      onChange(result.url);
      notify("Imagen subida. Guarda los cambios para publicarla.");
    } catch (error) {
      notify(error instanceof Error ? error.message : "No se pudo subir la imagen.");
    } finally { setUploading(false); }
    e.target.value = "";
  }
  return (
    <div className="image-upload">
      <div className="upload-preview">
        {value ? (
          <img src={value} alt={`Vista previa: ${label}`} />
        ) : (
          <FileImage size={40} />
        )}
      </div>
      <div>
        <strong>{label}</strong>
        <p>JPG, PNG o WebP · Máximo 5 MB</p>
        <label className="button button-small button-outline-dark upload-label">
          <Upload size={15} />
          {uploading ? "Subiendo imagen…" : "Cambiar imagen"}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={uploading}
            onChange={select}
          />
        </label>
        <button
          className="library-toggle"
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Elegir de la biblioteca
        </button>
      </div>
      {open && (
        <div className="image-library" aria-label="Biblioteca de Maquirent">
          {(label.toLowerCase().includes("logo") ? ["logo.png"] : library).map((name, i) => (
            <button
              key={name}
              type="button"
              aria-label={`Usar fotografía ${i + 1}`}
              onClick={() => {
                onChange(`/images/${name}`);
                setOpen(false);
              }}
            >
              <img src={`/images/${name}`} alt={`Fotografía ${i + 1} de la biblioteca`} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function Panel({
  title,
  description,
  children,
  icon,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <motion.section className="admin-panel" {...reveal(0, 18)}>
      <div className="panel-heading">
        {icon && <span>{icon}</span>}
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </motion.section>
  );
}

/** Barra fija para guardar. `pending` es el número de cambios sin publicar. */
export function SaveBar({ pending, onDiscard, onPreview, children }: { pending?: number; onDiscard?: () => void; onPreview?: () => void; children?: ReactNode }) {
  const { saving } = useSite();
  const clean = pending === 0;
  return (
    <div className="save-bar">
      <span>
        <CircleHelp size={18} />
        {children ?? (clean ? "No hay cambios pendientes." : pending === 1 ? "1 cambio sin guardar." : `${pending} cambios sin guardar.`)}
      </span>
      <div className="save-bar-actions">
        {onPreview && (
          <button className="button button-outline-dark save-bar-preview" type="button" onClick={onPreview}>
            <Eye size={18} />
            Vista previa
          </button>
        )}
        {onDiscard && !clean && (
          <button className="button button-outline-dark" type="button" onClick={onDiscard} disabled={saving}>
            <Undo2 size={17} />
            Descartar
          </button>
        )}
        <button className="button button-yellow" type="submit" disabled={saving || clean}>
          <Save size={18} />
          {saving ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </div>
  );
}
