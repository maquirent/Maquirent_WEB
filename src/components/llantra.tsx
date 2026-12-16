"use client";
import Link from "next/link";
import { useState } from "react";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleDot,
  FileText,
  Maximize2,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Header, Footer, Modal } from "./site";
import { useSite, useText, whatsappLink } from "./site-provider";
import { cascade, cascadeItem, ease, pageEntrance, reveal } from "./animation";
import { AnimatedNumber, RevealTitle } from "./motion-kit";
import { TireStudio } from "./rolling-tire";
import { SpecificationsCarousel } from "./specifications-carousel";

const heroEntrance = (delay = 0, x = -56) => ({
  initial: { opacity: 0, x },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 1.1, delay, ease },
});

const sectionEntrance = (delay = 0, distance = 42) => ({
  ...reveal(delay, distance),
  transition: { duration: 0.9, delay, ease },
});

const money = (value: number) =>
  new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
export function Llantra() {
  const { data } = useSite();
  const text = useText();
  const tires = data.products.filter(
    (p) => p.active && p.category === "llantas-de-trabajo" && p.tire,
  );
  const [chosen, setChosen] = useState("");
  const product = tires.find((p) => p.id === chosen) || tires[0];
  const tire = product?.tire;
  const [quantity, setQuantity] = useState(2);
  const [modal, setModal] = useState<"image" | "offer" | null>(null);
  const tier =
    tire?.pricing.find((p) => !p.from && p.quantity === quantity) ||
    tire?.pricing
      .filter((p) => p.from && quantity >= p.quantity)
      .sort((a, b) => b.quantity - a.quantity)[0];
  const from = tire ? Math.min(...tire.pricing.map((p) => p.unitPrice)) : null;
  // Sin saltos escritos en el panel, cada oración ocupa su propia línea.
  const headline = data.llantra.headline.includes("\n") ? data.llantra.headline : data.llantra.headline.replace(/([.!?])\s+/g, "$1\n");
  const image = product?.image;
  const kilograms = (value?: number) => value && `${value.toLocaleString("es-GT")} kg por llanta`;
  const specifications = (tire ? [
    ["Marca", tire.brand],
    ["Modelo", tire.model],
    ["Medida", tire.size || "Consulta la medida disponible"],
    ["Índice de carga", tire.loadIndex],
    ["Clasificación de capas", `${tire.plyRating}PR`],
    ["Uso", tire.usage],
    ["Condición", "Nueva"],
    ["Construcción", tire.construction],
    ["Carga sencilla", kilograms(tire.loadCapacitySingleKg)],
    ["Carga dual", kilograms(tire.loadCapacityDualKg)],
    ["Índice de velocidad", tire.speedIndex && `${tire.speedIndex}${tire.speedLimitKmh ? ` · hasta ${tire.speedLimitKmh} km/h` : ""}`],
    ["Profundidad de banda", tire.treadDepthMm && `${tire.treadDepthMm} mm`],
    ["Aplicaciones", tire.applications],
  ] : []).filter((row): row is [string, string] => Boolean(row[1]));
  const quote = whatsappLink(
    data.llantra.whatsapp,
    product
      ? `Hola, me interesa cotizar ${quantity} llantas ${product.name}${tire?.size ? `, medida ${tire.size}` : ""}${tier ? `. Precio de referencia por llanta: ${money(tier.unitPrice)} (IVA incluido). Total de referencia: ${money(tier.unitPrice * quantity)}` : ""}. ¿Me confirman disponibilidad y condiciones?`
      : "Hola, me gustaría conocer las opciones de llantas de Llantra.",
  );
  return (
    <MotionConfig reducedMotion="user">
      <Header active="llantas" />
      <motion.main id="main" className="llantra-page" {...pageEntrance}>
        <section className="llantra-hero" data-section="llantas.hero">
          <div className="container">
            <motion.div className="breadcrumb" {...reveal(0, 14)}>
              <Link href="/">Inicio</Link>
              <ChevronRight size={12} />
              <span>Llantas · Llantra</span>
            </motion.div>
            <div className="llantra-hero-grid">
              <div className="llantra-hero-copy">
                <motion.div
                  className="llantra-wordmark"
                  {...heroEntrance(0.05)}
                >
                  <img
                    src={data.llantra.logo}
                    alt="Llantra — Llantas de trabajo"
                    width="2000"
                    height="2000"
                  />
                </motion.div>
                <motion.p className="eyebrow" {...heroEntrance(0.14)}>
                  <span />
                  {text("llantas.hero.eyebrow")}
                </motion.p>
                <RevealTitle as="h1" lines={headline} delay={0.25} />
                <motion.p className="llantra-intro" {...heroEntrance(0.36)}>
                  {data.llantra.description}
                </motion.p>
                <motion.div
                  className="llantra-hero-actions"
                  {...heroEntrance(0.48)}
                >
                  <a href="#catalogo" className="button button-yellow">
                    {text("llantas.hero.button")} <ArrowDown size={19} />
                  </a>
                  <a
                    href={`tel:${data.llantra.phone.replace(/[^+\d]/g, "")}`}
                    className="llantra-phone"
                  >
                    <Phone size={17} />
                    {data.llantra.phone}
                  </a>
                </motion.div>
                {text("llantas.hero.note") && (
                  <motion.div
                    className="llantra-hero-foot"
                    {...heroEntrance(0.58, -28)}
                  >
                    <CircleDot size={20} />
                    <span>{text("llantas.hero.note")}</span>
                  </motion.div>
                )}
              </div>
              <TireStudio
                src={image}
                alt={`Visualización ilustrativa de ${product?.name}`}
                model={tire?.model || "LLANTRA"}
              >
                {text("llantas.hero.topline") && (
                  <span className="studio-topline">{text("llantas.hero.topline")}</span>
                )}
                {from !== null && (
                  <motion.div
                    className="studio-price"
                    {...heroEntrance(1.15, 42)}
                  >
                    <span>DESDE / POR LLANTA</span>
                    <strong>{money(from)}</strong>
                    <small>IVA incluido · consulta precios por cantidad</small>
                  </motion.div>
                )}
                <div className="studio-bottom">
                  <span>VISTA DE ESTUDIO · IMAGEN ILUSTRATIVA</span>
                  {image && (
                    <button
                      aria-label="Ampliar imagen de la llanta"
                      onClick={() => setModal("image")}
                    >
                      <Maximize2 size={16} />
                    </button>
                  )}
                </div>
              </TireStudio>
            </div>
          </div>
        </section>
        {tire && (
          <SpecificationsCarousel
            key={product.id}
            label={`Especificaciones de ${product.name}`}
            items={[
              { label: "Marca", value: tire.brand },
              { label: "Modelo", value: tire.model },
              { label: "Medida", value: tire.size },
              { label: "Índice de carga", value: tire.loadIndex },
              { label: "Clasificación", value: `${tire.plyRating}PR` },
              { label: "Aplicación", value: tire.usage },
            ]}
          />
        )}
        <section className="container section llantra-catalog" id="catalogo" data-section="llantas.catalog">
          <div className="section-heading">
            <motion.div {...sectionEntrance()}>
              <p className="eyebrow">
                <span />
                {text("llantas.catalog.eyebrow")}
              </p>
              <RevealTitle lines={text("llantas.catalog.title")} />
            </motion.div>
            <motion.p
              className="llantra-section-description multiline"
              {...sectionEntrance(0.12)}
            >
              {text("llantas.catalog.description")}
            </motion.p>
          </div>
          {product && tire ? (
            <>
              <div className="llantra-product-layout">
                <motion.div className="tire-technical" {...sectionEntrance()}>
                  <motion.div
                    className="tire-product-title"
                    {...sectionEntrance(0.08, 16)}
                  >
                    <span>LLANTA NUEVA · {tire.usage.toUpperCase()}</span>
                    <h3>
                      {tire.brand} <em>{tire.model}</em>
                    </h3>
                    <p>{product.description}</p>
                  </motion.div>
                  <motion.dl className="tire-spec-table" {...cascade(0.05, 0.1)}>
                    {specifications.map(([label, value]) => (
                      <motion.div key={label} {...cascadeItem}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </motion.div>
                    ))}
                  </motion.dl>
                  <button
                    className="text-link"
                    onClick={() => setModal("offer")}
                  >
                    <FileText size={16} />
                    Ver pieza comercial original <ArrowUpRight size={16} />
                  </button>
                  {text("llantas.catalog.note") && (
                    <p className="tire-spec-note">{text("llantas.catalog.note")}</p>
                  )}
                </motion.div>
                <motion.div className="tire-quote" {...sectionEntrance(0.12)}>
                  <div className="quote-heading">
                    <span>{text("llantas.quote.kicker")}</span>
                    <RevealTitle as="h3" lines={text("llantas.quote.title")} />
                    <p>Precios por llanta · IVA incluido</p>
                  </div>
                  <div
                    className="tire-price-tiers"
                    aria-label="Precios por cantidad"
                  >
                    {tire.pricing.map((p) => (
                      <button
                        key={p.quantity}
                        className={
                          tier?.quantity === p.quantity ? "selected" : ""
                        }
                        aria-pressed={tier?.quantity === p.quantity}
                        onClick={() => setQuantity(p.quantity)}
                      >
                        {tier?.quantity === p.quantity && (
                          <motion.i layoutId="tier" aria-hidden="true" transition={{ duration: 0.45, ease }} />
                        )}
                        <span>
                          {p.quantity}
                          {p.from ? " o más" : ""} llantas
                        </span>
                        <strong>{money(p.unitPrice)}</strong>
                        <small>por llanta</small>
                        {tier?.quantity === p.quantity && <Check size={16} />}
                      </button>
                    ))}
                  </div>
                  <label className="quote-quantity">
                    Cantidad de llantas
                    <select
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                    >
                      {[
                        ...new Set([
                          2,
                          4,
                          6,
                          8,
                          10,
                          12,
                          ...tire.pricing.map((p) => p.quantity),
                        ]),
                      ]
                        .sort((a, b) => a - b)
                        .map((n) => (
                          <option key={n} value={n}>
                            {n} llantas
                          </option>
                        ))}
                    </select>
                  </label>
                  <div className="quote-total">
                    <span>
                      Total de referencia
                      <strong>
                        {tier ? <AnimatedNumber value={tier.unitPrice * quantity} format={money} /> : "Consultar"}
                      </strong>
                    </span>
                    <small>
                      {quantity} ×{" "}
                      {tier ? money(tier.unitPrice) : "precio por confirmar"}
                      <br />
                      IVA incluido
                    </small>
                  </div>
                  <a
                    className="button button-yellow"
                    href={quote}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={18} />
                    {text("llantas.quote.button")} <ArrowUpRight size={20} />
                  </a>
                  <p className="quote-note">{data.llantra.priceNote}</p>
                </motion.div>
              </div>
              {tires.length > 1 && (
                <motion.div className="other-tires" {...sectionEntrance()}>
                  <h3>Otras opciones para tu trabajo</h3>
                  <div>
                    {tires.map((p) => (
                      <button
                        key={p.id}
                        aria-pressed={p.id === product.id}
                        onClick={() => {
                          setChosen(p.id);
                          setQuantity(2);
                        }}
                      >
                        <img src={p.image} alt={p.name} />
                        <strong>{p.name}</strong>
                        <ArrowRight size={17} />
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </>
          ) : (
            <motion.div className="empty-state" {...sectionEntrance()}>
              <CircleDot size={38} />
              <h2>ENCONTREMOS TU PRÓXIMA LLANTA.</h2>
              <p>
                Consulta con Llantra las opciones disponibles para tu vehículo.
              </p>
              <a href={quote} className="button button-yellow">
                Hablar con un asesor <ArrowUpRight size={17} />
              </a>
            </motion.div>
          )}
        </section>
        <section className="llantra-contact-band" data-section="llantas.contact">
          <motion.div className="container" {...sectionEntrance()}>
            <div>
              <span>{text("llantas.contact.kicker")}</span>
              <RevealTitle lines={text("llantas.contact.title")} />
            </div>
            <div>
              <a
                className="button button-yellow"
                href={quote}
                target="_blank"
                rel="noreferrer"
              >
                {text("llantas.contact.button")} <MessageCircle size={20} />
              </a>
              <a
                className="llantra-contact-number"
                href={`tel:${data.llantra.phone.replace(/[^+\d]/g, "")}`}
              >
                <Phone size={16} />
                {data.llantra.phone}
              </a>
            </div>
          </motion.div>
        </section>
      </motion.main>
      <Footer />
      <a
        className="floating-whatsapp"
        href={quote}
        target="_blank"
        rel="noreferrer"
        aria-label="Cotizar llantas con Llantra"
      >
        <MessageCircle size={25} />
      </a>
      {modal && image && (
        <Modal
          label={
            modal === "offer"
              ? "Oferta comercial original de Llantra"
              : "Imagen del producto Llantra"
          }
          onClose={() => setModal(null)}
        >
          <div className="tire-image-modal">
            <img
              src={modal === "offer" ? tire?.offerImage : image}
              alt={
                modal === "offer"
                  ? "Pieza comercial proporcionada por Llantra"
                  : `Llanta ${product?.name}`
              }
            />
            <p>
              {modal === "offer"
                ? "Pieza comercial proporcionada por Llantra. Consulta vigencia y disponibilidad."
                : "Visualización ilustrativa creada a partir de la referencia del producto."}
            </p>
          </div>
        </Modal>
      )}
    </MotionConfig>
  );
}
