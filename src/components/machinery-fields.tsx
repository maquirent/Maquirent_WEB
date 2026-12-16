"use client";
import { Plus, Trash2 } from "lucide-react";
import type { Machinery, MachineryMode } from "@/lib/machinery-catalog";
import styles from "./editor.module.css";

const empty: Machinery = { mode: "renta", brand: "", model: "", type: "", specifications: [{ label: "", value: "" }] };

/** Ficha técnica de maquinaria y camiones dentro del formulario de producto. */
export function MachineryFields({ value, onChange }: { value?: Machinery; onChange: (value?: Machinery) => void }) {
  const set = (changes: Partial<Machinery>) => onChange({ ...(value ?? empty), ...changes });
  const setRow = (index: number, row: Partial<Machinery["specifications"][number]>) =>
    set({ specifications: value!.specifications.map((item, position) => (position === index ? { ...item, ...row } : item)) });
  return (
    <>
      <label>
        Modalidad y ficha técnica
        <select value={value?.mode ?? ""} onChange={(event) => (event.target.value ? set({ mode: event.target.value as MachineryMode }) : onChange(undefined))}>
          <option value="">Sin ficha técnica</option>
          <option value="renta">En renta</option>
          <option value="venta">En venta</option>
        </select>
      </label>
      {value && (
        <>
          <div className="form-grid">
            <label>Marca<input value={value.brand} onChange={(event) => set({ brand: event.target.value })} required maxLength={50} /></label>
            <label>Modelo<input value={value.model} onChange={(event) => set({ model: event.target.value })} required maxLength={50} /></label>
            <label>Tipo de equipo<input value={value.type} onChange={(event) => set({ type: event.target.value })} placeholder="Ej. Retroexcavadora" required maxLength={100} /></label>
            <label>Año (opcional)<input type="number" min={1900} max={2200} value={value.year ?? ""} onChange={(event) => set({ year: event.target.value ? Number(event.target.value) : undefined })} /></label>
          </div>
          <div className={styles.specs}>
            <strong>Especificaciones</strong>
            {value.specifications.map((row, index) => (
              <div key={index}>
                <input aria-label={`Dato ${index + 1}`} placeholder="Ej. Potencia" value={row.label} onChange={(event) => setRow(index, { label: event.target.value })} required maxLength={70} />
                <input aria-label={`Valor ${index + 1}`} placeholder="Ej. 167 HP" value={row.value} onChange={(event) => setRow(index, { value: event.target.value })} required maxLength={160} />
                <button type="button" className="icon-button" aria-label={`Quitar especificación ${index + 1}`} disabled={value.specifications.length === 1} onClick={() => set({ specifications: value.specifications.filter((_, position) => position !== index) })}><Trash2 size={17} /></button>
              </div>
            ))}
            {value.specifications.length < 24 && (
              <button type="button" className="button button-outline-dark button-small" onClick={() => set({ specifications: [...value.specifications, { label: "", value: "" }] })}><Plus size={16} /> Agregar especificación</button>
            )}
          </div>
        </>
      )}
    </>
  );
}
