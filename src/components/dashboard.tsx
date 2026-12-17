"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  ALargeSmall,
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  CircleDot,
  ExternalLink,
  FileImage,
  Globe,
  Inbox,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  MapPin,
  Menu,
  Package,
  Pencil,
  Phone,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type { Category, Product } from "@/lib/data";
import { useSite } from "./site-provider";
import { Modal } from "./site";
import { enter, ImageUpload, Panel, reveal, SaveBar } from "./dashboard-ui";
import { MachineryFields } from "./machinery-fields";
import { PagesEditor } from "./pages-editor";
import { TypographyEditor } from "./typography-editor";

const MotionLink = motion.create(Link);
type Section = "home" | "paginas" | "tipografia" | "contacto" | "catalogo" | "llantas" | "consultas";
const navItems = [
  { id: "home", href: "/dashboard", label: "Resumen", icon: LayoutDashboard },
  { id: "paginas", href: "/dashboard/paginas", label: "Páginas", icon: LayoutTemplate },
  { id: "tipografia", href: "/dashboard/tipografia", label: "Tamaño de letra", icon: ALargeSmall },
  {
    id: "contacto",
    href: "/dashboard/contacto",
    label: "Contacto y marca",
    icon: Phone,
  },
  {
    id: "catalogo",
    href: "/dashboard/catalogo",
    label: "Catálogo",
    icon: Package,
  },
  { id: "llantas", href: "/dashboard/llantas", label: "Llantra", icon: CircleDot },
  { id: "consultas", href: "/dashboard/consultas", label: "Consultas", icon: Inbox },
];
function Overview() {
  const { data } = useSite();
  return (
    <>
      <motion.div className="dashboard-welcome" {...reveal(0, 18)}>
        <div>
          <span>TU SITIO, EN TUS MANOS</span>
          <h2>
            Todo listo para
            <br />
            seguir construyendo.
          </h2>
          <p>
            Administra la información y el catálogo de Maquirent desde un mismo lugar.
          </p>
          <Link href="/" target="_blank" className="button button-yellow">
            Ver sitio web <ArrowUpRight size={17} />
          </Link>
        </div>
        <motion.img src="/images/excavadora.jpg" alt="Excavadora Maquirent" initial={{ scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
        <div className="welcome-image-shade" />
        <span className="welcome-mark" aria-hidden="true">
          M / GT
        </span>
      </motion.div>
      <div className="stats-grid">
        <motion.div {...reveal(0.06, 18)}>
          <span className="stat-icon">
            <Package size={21} />
          </span>
          <div>
            <small>PRODUCTOS DEL CATÁLOGO</small>
            <strong>{data.products.length.toString().padStart(2, "0")}</strong>
            <p>
              {data.products.filter((p) => p.active).length} visibles en el
              sitio
            </p>
          </div>
        </motion.div>
        <motion.div {...reveal(0.13, 18)}>
          <span className="stat-icon">
            <LayoutTemplate size={21} />
          </span>
          <div>
            <small>CATEGORÍAS DE PRODUCTOS</small>
            <strong>03</strong>
            <p>Maquinaria, camiones y llantas</p>
          </div>
        </motion.div>
        <motion.div {...reveal(0.2, 18)}>
          <span className="stat-icon">
            <MapPin size={21} />
          </span>
          <div>
            <small>UBICACIONES</small>
            <strong>
              {data.contact.locations.length.toString().padStart(2, "0")}
            </strong>
            <p>Información para tus clientes</p>
          </div>
        </motion.div>
      </div>
      <motion.div className="dashboard-section-title" {...reveal(0, 14)}>
        <h2>¿Qué vamos a actualizar hoy?</h2>
        <span>Accesos rápidos</span>
      </motion.div>
      <div className="quick-grid">
        {[
          {
            icon: LayoutTemplate,
            title: "Páginas",
            desc: "Cambia títulos, textos y fotografías de cada página, con vista previa.",
            href: "/dashboard/paginas",
          },
          {
            icon: ALargeSmall,
            title: "Tamaño de letra",
            desc: "Agranda o reduce la letra de todo el sitio o por categoría.",
            href: "/dashboard/tipografia",
          },
          {
            icon: Phone,
            title: "Contacto y marca",
            desc: "Edita el logo, teléfonos, redes sociales y ubicaciones.",
            href: "/dashboard/contacto",
          },
          {
            icon: Package,
            title: "Catálogo de productos",
            desc: "Agrega equipos y organiza sus fotografías e información.",
            href: "/dashboard/catalogo",
          },
          {
            icon: CircleDot,
            title: "Llantra",
            desc: "Actualiza el logo y los teléfonos de Llantra.",
            href: "/dashboard/llantas",
          },
          {
            icon: Inbox,
            title: "Consultas",
            desc: "Revisa las solicitudes recibidas desde el sitio.",
            href: "/dashboard/consultas",
          },
        ].map((c, index) => (
          <MotionLink className="quick-card" href={c.href} key={c.href} {...reveal(index * 0.07, 18)} whileHover={{ y: -3 }}>
            <c.icon size={26} />
            <ArrowUpRight size={18} className="quick-arrow" />
            <h3>{c.title}</h3>
            <p>{c.desc}</p>
            <span>
              Administrar <ArrowRight size={16} />
            </span>
          </MotionLink>
        ))}
      </div>
      <motion.div className="prototype-info" {...reveal(0, 14)}><ShieldCheck size={24} /><div><h3>Contenido conectado al sitio</h3><p>Los cambios guardados se muestran en la web pública. Revisa los datos antes de publicarlos.</p></div><span>ADMINISTRACIÓN</span></motion.div>
    </>
  );
}
function ContactEditor() {
  const { data, save, notify } = useSite();
  const [draft, setDraft] = useState(data.contact);
  useEffect(() => {
    setDraft(data.contact);
  }, [data.contact]);
  const set = (key: keyof typeof draft, value: string) =>
    setDraft({ ...draft, [key]: value });
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!/^\d{8,15}$/.test(draft.whatsapp.replace(/\D/g, ""))) {
          notify("Revisa el número de WhatsApp e incluye el código de país.");
          return;
        }
        await save({ ...data, contact: draft });
      }}
    >
      <div className="editor-columns contact-editor-columns">
        <div>
          <Panel
            title="Información de contacto"
            description="Estos datos se muestran en el sitio público."
            icon={<Phone size={20} />}
          >
            <div className="admin-form form-grid">
              <label>
                Teléfono
                <input
                  value={draft.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  required
                />
              </label>
              <label>
                WhatsApp (con código de país)
                <input
                  value={draft.whatsapp}
                  onChange={(e) => set("whatsapp", e.target.value)}
                  placeholder="50248202303"
                  required
                />
              </label>
              <label className="span-2">
                Correo electrónico
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => set("email", e.target.value)}
                  required
                />
              </label>
              <label className="span-2">
                Horario de atención
                <input
                  value={draft.hours}
                  onChange={(e) => set("hours", e.target.value)}
                  required
                />
              </label>
            </div>
          </Panel>
          <Panel
            title="Redes sociales"
            description="Actualiza los enlaces de los perfiles de la empresa."
            icon={<Globe size={20} />}
          >
            <div className="admin-form">
              <label>
                Enlace de Facebook
                <input
                  type="url"
                  pattern="https?://.*"
                  value={draft.facebook}
                  onChange={(e) => set("facebook", e.target.value)}
                  required
                />
              </label>
              <label>
                Enlace de Instagram
                <input
                  type="url"
                  pattern="https?://.*"
                  value={draft.instagram}
                  onChange={(e) => set("instagram", e.target.value)}
                  required
                />
              </label>
            </div>
          </Panel>
          <Panel
            title="Ubicaciones"
            description="Administra los puntos de atención de Maquirent."
            icon={<MapPin size={20} />}
          >
            <div className="admin-form">
              {draft.locations.map((l, i) => (
                <div className="location-editor" key={l.id}>
                  <div className="location-editor-title">
                    <strong>Ubicación {i + 1}</strong>
                    {draft.locations.length > 1 && (
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Quitar ubicación ${i + 1}`}
                        onClick={() =>
                          setDraft({
                            ...draft,
                            locations: draft.locations.filter(
                              (x) => x.id !== l.id,
                            ),
                          })
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                  {(
                    [
                      ["name", "Nombre de la ubicación"],
                      ["address", "Dirección"],
                      ["map", "Enlace de Google Maps"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <input
                        type={key === "map" ? "url" : "text"}
                        pattern={key === "map" ? "https?://.*" : undefined}
                        value={l[key]}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            locations: draft.locations.map((x) =>
                              x.id === l.id
                                ? { ...x, [key]: e.target.value }
                                : x,
                            ),
                          })
                        }
                        required
                      />
                    </label>
                  ))}
                  <label>
                    Mapa interactivo (enlace de inserción)
                    <input
                      type="url"
                      value={l.embed ?? ""}
                      placeholder="https://www.google.com/maps?q=...&output=embed"
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          locations: draft.locations.map((x) =>
                            x.id === l.id
                              ? { ...x, embed: e.target.value || undefined }
                              : x,
                          ),
                        })
                      }
                    />
                    <small>Para marcar el punto exacto usa https://www.google.com/maps?q=LAT,LON&amp;output=embed. Si se deja vacío, se buscará la dirección.</small>
                  </label>
                </div>
              ))}
              <button
                className="button button-outline-dark button-small"
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    locations: [
                      ...draft.locations,
                      {
                        id: crypto.randomUUID(),
                        name: "",
                        address: "",
                        map: "",
                      },
                    ],
                  })
                }
              >
                <Plus size={16} />
                Agregar ubicación
              </button>
            </div>
          </Panel>
        </div>
        <aside>
          <Panel
            title="Identidad de marca"
            description="Logo utilizado en el sitio y en el panel."
          >
            <ImageUpload
              label="Logo de la empresa"
              value={draft.logo}
              onChange={(logo) => set("logo", logo)}
            />
            <p className="panel-footnote">
              Recomendamos un PNG con fondo transparente.
            </p>
          </Panel>
          <motion.div className="contact-preview" {...reveal(0.12, 18)}>
            <span>VISTA PREVIA DEL CONTACTO</span>
            <Phone size={25} />
            <h3>{draft.phone}</h3>
            <p>{draft.email}</p>
            <hr />
            <MapPin size={21} />
            <strong>{draft.locations[0]?.name}</strong>
            <p>{draft.locations[0]?.address}</p>
          </motion.div>
        </aside>
      </div>
      <SaveBar>Se actualizará la vista pública del sitio.</SaveBar>
    </form>
  );
}
function CatalogEditor() {
  const { data, save } = useSite();
  const [filter, setFilter] = useState("todos");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [remove, setRemove] = useState<Product | null>(null);
  const [categoryEditing, setCategoryEditing] = useState<Category | null>(null);
  const items = data.products.filter(
    (p) =>
      (filter === "todos" || p.category === filter) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  );
  function newProduct() {
    const category = filter === "todos" ? "maquinaria-pesada" : filter;
    setEditing({
      id: crypto.randomUUID(),
      name: "",
      category,
      image: "",
      description: "",
      active: true,
      featured: false,
      ...(category === "llantas-de-trabajo" ? { tire: { brand: "", model: "", size: "", loadIndex: "", plyRating: 18, usage: "", originalImage: "", offerImage: "", pricing: [{quantity:2,unitPrice:0,from:false},{quantity:4,unitPrice:0,from:false},{quantity:6,unitPrice:0,from:true}] } } : {}),
    });
  }
  async function persist() {
    if (!editing) return;
    const next = data.products.some((p) => p.id === editing.id)
      ? data.products.map((p) => (p.id === editing.id ? editing : p))
      : [...data.products, editing];
    if (await save({ ...data, products: next })) setEditing(null);
  }
  return (
    <>
      <motion.div className="catalog-admin-header" {...enter(0.08)}>
        <div>
          <h2>Tu catálogo, siempre al día.</h2>
          <p>Administra lo que tus clientes ven en el sitio web.</p>
        </div>
        <button className="button button-yellow" onClick={newProduct}>
          <Plus size={18} />
          Agregar producto
        </button>
      </motion.div>
      <motion.div className="admin-panel catalog-table-panel" {...reveal(0.12, 18)}>
        <div className="admin-catalog-toolbar">
          <div className="filter-tabs h-scroll">
            {[{ id: "todos", name: "Todos" }, ...data.categories].map((c) => (
              <button
                key={c.id}
                aria-pressed={filter === c.id}
                className={filter === c.id ? "selected" : ""}
                onClick={() => setFilter(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
          <label className="search-field">
            <Search size={17} />
            <input
              placeholder="Buscar producto…"
              aria-label="Buscar producto"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
        <div className="table-scroll">
          <table className="catalog-table">
            <thead>
              <tr>
                <th>PRODUCTO</th>
                <th>CATEGORÍA</th>
                <th>VISIBILIDAD</th>
                <th>ACCIONES</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="table-product">
                      <img src={p.image} alt={p.name} />
                      <div>
                        <strong>{p.name}</strong>
                        <span>{p.description}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    {data.categories.find((c) => c.id === p.category)?.name}
                  </td>
                  <td>
                    <span
                      className={`visibility-badge ${p.active ? "visible" : "hidden"}`}
                    >
                      <span />
                      {p.active ? "Visible" : "Oculto"}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="icon-button"
                        aria-label={`Editar ${p.name}`}
                        title="Editar producto"
                        onClick={() => setEditing({ ...p })}
                      >
                        <Pencil size={17} />
                      </button>
                      <button
                        className="icon-button delete-button"
                        aria-label={`Eliminar ${p.name}`}
                        title="Eliminar producto"
                        onClick={() => setRemove(p)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!items.length && (
          <div className="empty-state admin-empty">
            <Package size={35} />
            <h3>
              {filter === "llantas-de-trabajo"
                ? "Agrega las primeras llantas de trabajo"
                : "Todavía no hay productos aquí"}
            </h3>
            <p>
              Incorpora fotografías y datos reales para completar esta
              categoría.
            </p>
            <button
              className="button button-yellow button-small"
              onClick={newProduct}
            >
              <Plus size={16} />
              Agregar producto
            </button>
          </div>
        )}
        <div className="table-footer">
          <span>{items.length} productos en esta vista</span>
          <span>3 categorías</span>
        </div>
      </motion.div>
      <motion.details className="category-admin-section" {...reveal(0, 18)}>
        <summary>
          <div>
            <LayoutTemplate size={20} />
            <strong>Apartados del catálogo</strong>
          </div>
          <span>
            Editar imágenes y textos <ChevronRight size={16} />
          </span>
        </summary>
        <div className="category-admin-grid">
          {data.categories.map((c) => (
            <article key={c.id}>
              <img
                src={c.image || "/images/llanta-referencia.png"}
                alt={c.name}
              />
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <button
                className="text-link"
                onClick={() => setCategoryEditing({ ...c })}
              >
                Editar apartado <Pencil size={14} />
              </button>
            </article>
          ))}
        </div>
      </motion.details>
      <motion.div className="prototype-info" {...reveal(0, 14)}>
        <FileImage size={23} />
        <div>
          <h3>Un catálogo con información real</h3>
          <p>
            Edita las fotografías, datos y precios de cada producto. La ficha de AULICE AW002 incluye los datos proporcionados por Llantra.
          </p>
        </div>
      </motion.div>
      {categoryEditing && (
        <Modal
          label="Editar apartado del catálogo"
          onClose={() => setCategoryEditing(null)}
        >
          <form
            className="product-editor"
            onSubmit={async (e) => {
              e.preventDefault();
              if (
                await save({
                  ...data,
                  categories: data.categories.map((c) =>
                    c.id === categoryEditing.id ? categoryEditing : c,
                  ),
                })
              )
                setCategoryEditing(null);
            }}
          >
            <span className="eyebrow">APARTADOS DEL CATÁLOGO</span>
            <h2>Editar categoría</h2>
            <div className="admin-form">
              <ImageUpload
                label="Portada de la categoría"
                value={categoryEditing.image || "/images/llanta-referencia.png"}
                onChange={(image) =>
                  setCategoryEditing({ ...categoryEditing, image })
                }
              />
              <label>
                Nombre del apartado
                <input
                  required
                  maxLength={35}
                  value={categoryEditing.name}
                  onChange={(e) =>
                    setCategoryEditing({
                      ...categoryEditing,
                      name: e.target.value,
                    })
                  }
                />
              </label>
              <label>
                Descripción breve
                <textarea
                  required
                  rows={3}
                  maxLength={120}
                  value={categoryEditing.description}
                  onChange={(e) =>
                    setCategoryEditing({
                      ...categoryEditing,
                      description: e.target.value,
                    })
                  }
                />
              </label>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="button button-outline-dark"
                onClick={() => setCategoryEditing(null)}
              >
                Cancelar
              </button>
              <button className="button button-yellow" type="submit">
                <Save size={16} />
                Guardar apartado
              </button>
            </div>
          </form>
        </Modal>
      )}
      {editing && (
        <Modal
          label={
            data.products.some((p) => p.id === editing.id)
              ? "Editar producto"
              : "Agregar producto"
          }
          onClose={() => setEditing(null)}
        >
          <form
            className="product-editor"
            onSubmit={async (e) => {
              e.preventDefault();
              await persist();
            }}
          >
            <span className="eyebrow">CATÁLOGO DE MAQUIRENT</span>
            <h2>
              {data.products.some((p) => p.id === editing.id)
                ? "Editar producto"
                : "Agregar producto"}
            </h2>
            <div className="admin-form">
              <ImageUpload
                label="Fotografía del producto"
                value={editing.image}
                onChange={(image) => setEditing({ ...editing, image })}
              />
              <label>
                Nombre del producto
                <input
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  placeholder="Ej. Excavadora"
                  required
                  maxLength={70}
                />
              </label>
              <label>
                Categoría
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value, ...(e.target.value === "llantas-de-trabajo" && !editing.tire ? { tire: { brand: "", model: "", size: "", loadIndex: "", plyRating: 18, usage: "", originalImage: "", offerImage: "", pricing: [{quantity:2,unitPrice:0,from:false},{quantity:4,unitPrice:0,from:false},{quantity:6,unitPrice:0,from:true}] } } : {}) })}
                >
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Descripción
                <textarea
                  rows={4}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  placeholder="Describe el equipo sin incluir datos que no hayas confirmado."
                  required
                  maxLength={400}
                />
              </label>
              {editing.category !== "llantas-de-trabajo" && (
                <MachineryFields value={editing.machinery} onChange={(machinery) => setEditing({ ...editing, machinery })} />
              )}
              {editing.category === "llantas-de-trabajo" && editing.tire && <>
                <h3>Ficha técnica y precios de Llantra</h3>
                {([
                  ["brand", "Marca"], ["model", "Modelo"], ["size", "Medida"], ["loadIndex", "Índice de carga"], ["usage", "Uso"], ["construction", "Construcción"], ["speedIndex", "Índice de velocidad"], ["treadDepthMm", "Profundidad de banda (mm)"], ["applications", "Aplicaciones"],
                ] as const).map(([key, label]) => <label key={key}>{label}<input value={editing.tire?.[key] || ""} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, [key]: e.target.value } })} required={!(["construction", "speedIndex", "treadDepthMm", "applications"] as string[]).includes(key)} maxLength={key === "applications" ? 200 : 100}/></label>)}
                <label>Clasificación PR<input type="number" min="1" max="100" value={editing.tire.plyRating} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, plyRating: Number(e.target.value) } })} required/></label>
                <label>Capacidad sencilla (kg)<input type="number" min="1" value={editing.tire.loadCapacitySingleKg ?? ""} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, loadCapacitySingleKg: e.target.value ? Number(e.target.value) : undefined } })}/></label>
                <label>Capacidad dual (kg)<input type="number" min="1" value={editing.tire.loadCapacityDualKg ?? ""} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, loadCapacityDualKg: e.target.value ? Number(e.target.value) : undefined } })}/></label>
                <label>Velocidad máxima (km/h)<input type="number" min="1" value={editing.tire.speedLimitKmh ?? ""} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, speedLimitKmh: e.target.value ? Number(e.target.value) : undefined } })}/></label>
                <ImageUpload label="Fotografía original de la llanta" value={editing.tire.originalImage} onChange={image => setEditing({ ...editing, tire: { ...editing.tire!, originalImage: image } })}/>
                <ImageUpload label="Pieza comercial de Llantra" value={editing.tire.offerImage} onChange={image => setEditing({ ...editing, tire: { ...editing.tire!, offerImage: image } })}/>
                <h3>Precios por cantidad · IVA incluido</h3>
                {editing.tire.pricing.map((price, index) => <div key={index} className="form-grid"><label>Cantidad mínima<input type="number" min="1" value={price.quantity} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, pricing: editing.tire!.pricing.map((p,i) => i === index ? { ...p, quantity: Number(e.target.value) } : p) } })} required/></label><label>Precio por llanta (Q)<input type="number" min="0.01" step="0.01" value={price.unitPrice || ""} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, pricing: editing.tire!.pricing.map((p,i) => i === index ? { ...p, unitPrice: Number(e.target.value) } : p) } })} required/></label><label className="checkbox-label"><input type="checkbox" checked={price.from} onChange={e => setEditing({ ...editing, tire: { ...editing.tire!, pricing: editing.tire!.pricing.map((p,i) => i === index ? { ...p, from: e.target.checked } : p) } })}/>Aplicar a esta cantidad o más</label><button type="button" className="text-link" onClick={() => setEditing({ ...editing, tire: { ...editing.tire!, pricing: editing.tire!.pricing.filter((_,i) => i !== index) } })}>Quitar tramo</button></div>)}
                <button type="button" className="text-link" onClick={() => setEditing({ ...editing, tire: { ...editing.tire!, pricing: [...editing.tire!.pricing, {quantity:1,unitPrice:0,from:false}] } })}>Agregar tramo de precio</button>
              </>}
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) =>
                    setEditing({ ...editing, active: e.target.checked })
                  }
                />
                Visible en el sitio público
              </label>
              {!editing.image && (
                <p className="field-hint">
                  Agrega una fotografía para guardar el producto.
                </p>
              )}
            </div>
            <div className="modal-actions">
              <button
                className="button button-outline-dark"
                type="button"
                onClick={() => setEditing(null)}
              >
                Cancelar
              </button>
              <button
                className="button button-yellow"
                disabled={!editing.image || (editing.category === "llantas-de-trabajo" && (!editing.tire?.originalImage || !editing.tire.offerImage))}
                type="submit"
              >
                <Save size={17} />
                Guardar producto
              </button>
            </div>
          </form>
        </Modal>
      )}
      {remove && (
        <Modal
          label="Eliminar producto"
          onClose={() => setRemove(null)}
        >
          <div className="delete-confirm">
            <Trash2 size={30} />
            <h2>¿Eliminar {remove.name}?</h2>
            <p>
              Se quitará del catálogo público. Esta acción se guarda en la base de datos.
            </p>
            <div className="modal-actions">
              <button
                className="button button-outline-dark"
                onClick={() => setRemove(null)}
              >
                Cancelar
              </button>
              <button
                className="button button-danger"
                onClick={async () => {
                  if (
                    await save({
                      ...data,
                      products: data.products.filter((p) => p.id !== remove.id),
                    })
                  )
                    setRemove(null);
                }}
              >
                Eliminar producto
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
function LlantraEditor() {
  const { data, save } = useSite();
  const [draft, setDraft] = useState(data.llantra);
  useEffect(() => setDraft(data.llantra), [data.llantra]);
  return <form onSubmit={async e => { e.preventDefault(); await save({ ...data, llantra: { ...data.llantra, logo: draft.logo, phone: draft.phone, whatsapp: draft.whatsapp } }); }}>
    <div className="editor-columns"><div><Panel title="Marca y contacto de Llantra" description="Esta información aparece en la página de venta de llantas." icon={<CircleDot size={20}/>}><div className="admin-form">
      <ImageUpload label="Logo de Llantra" value={draft.logo} onChange={logo => setDraft({ ...draft, logo })}/>
      <label>Teléfono<input value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} required maxLength={30}/></label>
      <label>WhatsApp con código de país, solo números<input value={draft.whatsapp} onChange={e => setDraft({ ...draft, whatsapp: e.target.value.replace(/\D/g, "") })} required pattern="[0-9]{8,15}"/></label>
    </div></Panel></div><motion.aside className="editor-preview" {...reveal(0.12, 18)}><span>VISTA DEL PRODUCTO</span><img src={data.products.find(p => p.category === "llantas-de-trabajo")?.image} alt="Llanta del catálogo"/><p>Las especificaciones y los precios se editan desde el producto correspondiente en Catálogo.</p><Link href="/dashboard/paginas?pagina=llantas" className="text-link">Editar textos de la página <ArrowUpRight size={15}/></Link><Link href="/dashboard/catalogo" className="text-link">Editar llantas y precios <ArrowUpRight size={15}/></Link><Link href="/llantas" target="_blank" className="text-link">Abrir página Llantra <ExternalLink size={15}/></Link></motion.aside></div>
    <SaveBar>Los cambios se publican al guardar.</SaveBar>
  </form>;
}

type Inquiry = { id:string; name:string; phone:string; email:string; service:string; location:string; message:string; status:"new"|"contacted"|"closed"; created_at:string };
function InquiriesEditor() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string|null>(null);
  useEffect(() => { let active=true; fetch("/api/inquiries", {cache:"no-store"}).then(async r => {const result=await r.json();if(!r.ok)throw new Error(result.error || "No se pudieron cargar las consultas.");if(active)setItems(result.data || []);}).catch(e => {if(active)setError(e instanceof Error?e.message:"No se pudieron cargar las consultas.");}).finally(() => {if(active)setLoading(false);});return () => {active=false;}; }, []);
  async function update(item:Inquiry,status:Inquiry["status"]) {setBusy(item.id);setError("");try {const r=await fetch("/api/inquiries",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:item.id,status})});const result=await r.json();if(!r.ok)throw new Error(result.error || "No se pudo actualizar la consulta.");setItems(current=>current.map(entry=>entry.id===item.id?{...entry,status}:entry));}catch(e){setError(e instanceof Error?e.message:"No se pudo actualizar la consulta.");}finally{setBusy(null);}}
  return <>
    <motion.div className="catalog-admin-header" {...enter(0.08)}>
      <div><h2>Consultas de clientes</h2><p>Solicitudes enviadas desde el formulario del sitio.</p></div>
    </motion.div>
    {loading && <motion.p {...enter(0.12)}>Cargando consultas…</motion.p>}
    {error && <p className="login-notice" role="alert">{error}</p>}
    {!loading && !error && items.length === 0 && (
      <motion.div className="admin-panel admin-empty" {...enter(0.12)}>
        <FileImage size={35}/><h3>Aún no hay consultas</h3><p>Las nuevas solicitudes aparecerán aquí.</p>
      </motion.div>
    )}
    {items.map((item, index) => (
      <motion.article className="admin-panel" key={item.id} {...reveal(index * 0.05, 16)}>
        <div className="panel-heading"><div><h2>{item.name}</h2><p>{new Date(item.created_at).toLocaleString("es-GT")} · {item.service}</p></div></div>
        <div className="admin-form">
          <p><strong>Teléfono:</strong> <a href={`tel:${item.phone}`}>{item.phone}</a></p>
          <p><strong>Correo:</strong> <a href={`mailto:${item.email}`}>{item.email}</a></p>
          <p><strong>Ubicación:</strong> {item.location}</p>
          <p><strong>Mensaje:</strong> {item.message}</p>
          <label>Estado<select value={item.status} disabled={busy === item.id} onChange={e => void update(item, e.target.value as Inquiry["status"])}><option value="new">Nueva</option><option value="contacted">Contactada</option><option value="closed">Cerrada</option></select></label>
        </div>
      </motion.article>
    ))}
  </>;
}

export function Dashboard({ section = "home" }: { section?: Section }) {
  const { data, ready } = useSite();
  const [menu, setMenu] = useState(false);
  const current = navItems.find((i) => i.id === section)!;
  useEffect(() => {
    if (!menu) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setMenu(false); };
    document.documentElement.classList.add("is-locked");
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("is-locked");
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);
  return (
    <MotionConfig reducedMotion="user">
    <div className={`dashboard ${menu ? "sidebar-open" : ""}`}>
      <motion.aside className="admin-sidebar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
        <button type="button" className="sidebar-close" aria-label="Cerrar menú del panel" onClick={() => setMenu(false)}><X size={22} /></button>
        <Link className="admin-logo" href="/dashboard">
          <img
            src={data.contact.logo}
            alt="Maquirent"
            width="170"
            height="96"
          />
        </Link>
        <div className="sidebar-caption">PANEL DE ADMINISTRACIÓN</div>
        <nav aria-label="Navegación del panel">
          {navItems.map((n, index) => (
            <MotionLink
              href={n.href}
              key={n.id}
              className={section === n.id ? "active" : ""}
              onClick={() => setMenu(false)}
              {...enter(0.08 + index * 0.045, 10)}
            >
              <n.icon size={19} />
              {n.label}
              {section === n.id && <ChevronRight size={14} />}
            </MotionLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-demo"><span className="demo-pill"><span />ADMINISTRACIÓN</span><p>Contenido de Maquirent y Llantra.</p></div>
          <Link href="/" target="_blank">
            <Globe size={18} />
            Ver sitio web <ArrowUpRight size={15} />
          </Link>
          <button type="button" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.assign("/login"); }}>
            <LogOut size={18} />
            Cerrar sesión
          </button>
        </div>
      </motion.aside>
      {menu && (
        <button
          className="sidebar-backdrop"
          aria-label="Cerrar menú del panel"
          onClick={() => setMenu(false)}
        />
      )}
      <div className="admin-main">
        <motion.header className="admin-topbar" {...enter(0.06, -12)}>
          <div>
            <button
              className="admin-menu-button icon-button"
              aria-label="Abrir menú del panel"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Menu size={21} />
            </button>
            <span>Administración</span>
            <ChevronRight size={14} />
            <strong>{current.label}</strong>
          </div>
          <div>
            <Link className="admin-visit" href="/" target="_blank">
              Vista del sitio <ArrowUpRight size={14} />
            </Link>
            <span className="admin-avatar">M</span>
            <span className="admin-user">
              Equipo Maquirent<small>Administrador</small>
            </span>
          </div>
        </motion.header>
        <main className="admin-content">
          <motion.div className="admin-title" {...enter(0.12)}>
            <div>
              <p>MAQUIRENT · GESTIÓN DEL SITIO</p>
              <h1>
                {section === "home" ? "Bienvenido a tu panel." : current.label}
              </h1>
            </div>
            <span className="local-badge">
              <span />
              {ready ? "Conectado" : "Sin datos"}
            </span>
          </motion.div>
          {section === "home" && <Overview />}
          {section === "paginas" && <PagesEditor />}
          {section === "tipografia" && <TypographyEditor />}
          {section === "contacto" && <ContactEditor />}
          {section === "catalogo" && <CatalogEditor />}
          {section === "llantas" && <LlantraEditor />}
          {section === "consultas" && <InquiriesEditor />}
          <motion.footer className="admin-footer" {...reveal(0, 10)}>
            <span>Maquirent · Panel de administración</span>
            <span>Panel privado / 2026</span>
          </motion.footer>
        </main>
      </div>
    </div>
    </MotionConfig>
  );
}
