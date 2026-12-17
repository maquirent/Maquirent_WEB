"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, RotateCcw } from "lucide-react";
import { contentFields, contentPages, readField, writeField, type ContentField } from "@/lib/page-content";
import { ease } from "./animation";
import { enter, ImageUpload, SaveBar } from "./dashboard-ui";
import { LivePreview, PreviewSheet } from "./live-preview";
import { useSite } from "./site-provider";
import styles from "./editor.module.css";

function Field({ field, value, onChange }: { field: ContentField; value: string; onChange: (value: string) => void }) {
  const edited = value.trim() !== field.value;
  const restore = edited && (
    <button type="button" className={styles.restore} onClick={() => onChange(field.value)}>
      <RotateCcw size={14} /> Restaurar original
    </button>
  );
  if (field.kind === "image") {
    return <div className={styles.field}><ImageUpload label={field.label} value={value} onChange={onChange} />{restore}</div>;
  }
  const props = { value, maxLength: field.max, placeholder: field.optional ? "Vacío: no se muestra" : field.value.replace(/\n/g, " ") };
  return (
    <div className={styles.field}>
      <label>
        <span className={styles.fieldLabel}>
          {field.label}
          <small>{value.length}/{field.max}</small>
        </span>
        {field.kind === "line"
          ? <input {...props} onChange={(event) => onChange(event.target.value)} />
          : <textarea {...props} rows={field.kind === "title" ? 2 : Math.min(6, Math.max(2, Math.ceil(value.length / 60)))} onChange={(event) => onChange(event.target.value)} />}
      </label>
      <div className={styles.fieldFoot}>
        {field.kind === "title" && <small>Presiona Enter para pasar a otra línea.</small>}
        {field.optional && <small>Déjalo vacío para ocultarlo.</small>}
        {restore}
      </div>
    </div>
  );
}

export function PagesEditor() {
  const { data, save } = useSite();
  const [pageId, setPageId] = useState(contentPages[0].id);
  const [open, setOpen] = useState<string | null>(contentPages[0].sections[0].id);
  const [changes, setChanges] = useState<Record<string, string>>({});
  const [focus, setFocus] = useState<{ section: string; at: number }>();
  const [previewing, setPreviewing] = useState(false);
  const closePreview = useCallback(() => setPreviewing(false), []);
  const page = contentPages.find((item) => item.id === pageId)!;

  // Un campo obligatorio vacío vuelve a su texto original.
  const draft = useMemo(() => Object.entries(changes).reduce((current, [key, value]) => {
    const field = contentFields.get(key)!;
    return writeField(current, field, value.trim() || field.optional ? value : field.value);
  }, data), [changes, data]);
  const pending = [...contentFields.values()].filter((field) => field.key in changes && readField(draft, field) !== readField(data, field));

  function select(id: string) {
    const next = contentPages.find((item) => item.id === id);
    if (!next) return;
    setPageId(id);
    setOpen(next.sections[0].id);
    setFocus(undefined);
    window.history.replaceState(null, "", `?pagina=${id}`);
  }
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("pagina");
    if (requested) select(requested);
  }, []);
  useEffect(() => {
    if (!pending.length) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending.length]);

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        if (await save(draft)) setChanges({});
      }}
    >
      <motion.div className={styles.pages} role="tablist" aria-label="Páginas del sitio" {...enter(0.08)}>
        {contentPages.map((item) => {
          const count = pending.filter((field) => item.sections.some((section) => section.fields.includes(field))).length;
          return (
            <button key={item.id} type="button" role="tab" aria-selected={item.id === pageId} onClick={(event) => { select(item.id); event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" }); }}>
              {item.id === pageId && <motion.i layoutId="page-tab" aria-hidden="true" transition={{ duration: 0.4, ease }} />}
              {item.name}
              {count > 0 && <b aria-label={`${count} cambios sin guardar`}>{count}</b>}
            </button>
          );
        })}
      </motion.div>
      <div className={styles.columns}>
        <motion.div key={pageId} className={styles.sections} {...enter(0.05)}>
          <p className={styles.intro}>{page.description} Abre una sección para editarla.</p>
          {page.sections.map((section) => {
            const expanded = open === section.id;
            const edited = pending.some((field) => section.fields.includes(field));
            return (
              <section key={section.id} className={`admin-panel ${styles.section}`} onFocus={() => setFocus((current) => current?.section === section.id ? current : { section: section.id, at: Date.now() })}>
                <button type="button" className={styles.sectionToggle} aria-expanded={expanded} onClick={() => { setOpen(expanded ? null : section.id); setFocus({ section: section.id, at: Date.now() }); }}>
                  <span>
                    <strong>{section.title}</strong>
                    {section.hint && <small>{section.hint}</small>}
                  </span>
                  {edited && <em>Sin guardar</em>}
                  <ChevronDown size={20} />
                </button>
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div className={styles.sectionBody} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease }}>
                      <div className="admin-form">
                        {section.fields.map((field) => (
                          <Field
                            key={field.key}
                            field={field}
                            value={changes[field.key] ?? readField(data, field)}
                            onChange={(value) => setChanges((current) => ({ ...current, [field.key]: value }))}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>
            );
          })}
        </motion.div>
        <PreviewSheet open={previewing} onClose={closePreview}>
          <LivePreview path={page.path} data={draft} focus={focus} />
        </PreviewSheet>
      </div>
      <SaveBar pending={pending.length} onDiscard={() => setChanges({})} onPreview={() => setPreviewing(true)} />
    </form>
  );
}
