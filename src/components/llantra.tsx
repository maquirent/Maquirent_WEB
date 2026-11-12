"use client";
import Link from "next/link";
import { useState } from "react";
import { motion, MotionConfig, useReducedMotion } from "framer-motion";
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
import { useSite, whatsappLink } from "./site-provider";
import { pageEntrance, reveal } from "./animation";

const heroEntrance = (delay = 0, x = -56) => ({
  initial: { opacity: 0, x },
  animate: { opacity: 1, x: 0 },
  transition: { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] as const },
});

const sectionEntrance = (delay = 0, distance = 42) => ({
  ...reveal(delay, distance),
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] as const },
});

function AnimatedTire({ src, alt }: { src: string; alt: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className="studio-product-frame"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, x: 110, y: 48, rotate: -14, scale: 0.82 }
      }
      animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
      transition={{ duration: 1.35, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.img
        className="studio-product"
        src={src}
        alt={alt}
        fetchPriority="high"
        initial={{ y: 0, rotate: -8 }}
        animate={
          reduceMotion
            ? { y: 0, rotate: -8 }
            : { y: [0, -14, 0], rotate: [-8, -4, -8] }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 4.8, repeat: Infinity, ease: "easeInOut" }
        }
      />
    </motion.div>
  );
}

const money = (value: number) =>
  new Intl.NumberFormat("es-GT", {
    style: "currency",
    currency: "GTQ",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
export function Llantra() {
  const { data } = useSite();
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
  const image = product?.image;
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
        <section className="llantra-hero">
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
                  UNA EMPRESA DE MAQUIRENT
                </motion.p>
                <motion.h1 {...heroEntrance(0.24, -72)}>
                  {data.llantra.headline}
                </motion.h1>
                <motion.p className="llantra-intro" {...heroEntrance(0.36)}>
                  {data.llantra.description}
                </motion.p>
                <motion.div
                  className="llantra-hero-actions"
                  {...heroEntrance(0.48)}
                >
                  <a href="#catalogo" className="button button-yellow">
                    Conocer la llanta <ArrowDown size={17} />
                  </a>
                  <a
                    href={`tel:${data.llantra.phone.replace(/[^+\d]/g, "")}`}
                    className="llantra-phone"
                  >
                    <Phone size={17} />
                    {data.llantra.phone}
                  </a>
                </motion.div>
                <motion.div
                  className="llantra-hero-foot"
                  {...heroEntrance(0.58, -28)}
                >
                  <CircleDot size={18} />
                  <span>Llantas nuevas · Uso comercial · Guatemala</span>
                </motion.div>
              </div>
              <div className="tire-studio">
                <div className="tire-orbit" aria-hidden="true" />
                <motion.span
                  className="studio-model"
                  aria-hidden="true"
                  {...heroEntrance(0.2, 56)}
                >
                  {tire?.model || "LLANTRA"}
                </motion.span>
                <span className="studio-topline">
                  EL TRABAJO EMPIEZA DESDE EL SUELO.
                </span>
                {image && (
                  <AnimatedTire
                    key={image}
                    src={image}
                    alt={`Visualización ilustrativa de ${product?.name}`}
                  />
                )}
                {from !== null && (
                  <motion.div
                    className="studio-price"
                    {...heroEntrance(0.75, 42)}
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
              </div>
            </div>
          </div>
        </section>
        {tire && (
          <section className="llantra-spec-strip">
            <div className="container">
              <motion.div {...sectionEntrance(0)}>
                <span>MARCA</span>
                <strong>{tire.brand}</strong>
              </motion.div>
              <motion.div {...sectionEntrance(0.06)}>
                <span>MODELO</span>
                <strong>{tire.model}</strong>
              </motion.div>
              <motion.div {...sectionEntrance(0.12)}>
                <span>MEDIDA</span>
                <strong>{tire.size}</strong>
              </motion.div>
              <motion.div {...sectionEntrance(0.18)}>
                <span>ÍNDICE DE CARGA</span>
                <strong>{tire.loadIndex}</strong>
              </motion.div>
              <motion.div {...sectionEntrance(0.24)}>
                <span>CLASIFICACIÓN</span>
                <strong>{tire.plyRating}PR</strong>
              </motion.div>
              <motion.div {...sectionEntrance(0.3)}>
                <span>APLICACIÓN</span>
                <strong>{tire.usage}</strong>
              </motion.div>
            </div>
          </section>
        )}
        <section className="container section llantra-catalog" id="catalogo">
          <div className="section-heading">
            <motion.div {...sectionEntrance()}>
              <p className="eyebrow">
                <span />
                ELIGE TU PRÓXIMO RECORRIDO
              </p>
              <h2>
                CONOCE CADA DETALLE.
                <br />
                COTIZA CON CONFIANZA.
              </h2>
            </motion.div>
            <motion.p
              className="llantra-section-description"
              {...sectionEntrance(0.12)}
            >
              Información clara sobre tu llanta,
              <br />y una cotización según lo que necesitas.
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
                  <motion.dl
                    className="tire-spec-table"
                    {...sectionEntrance(0.14, 16)}
                  >
                    <div>
                      <dt>Marca</dt>
                      <dd>{tire.brand}</dd>
                    </div>
                    <div>
                      <dt>Modelo</dt>
                      <dd>{tire.model}</dd>
                    </div>
                    <div>
                      <dt>Medida</dt>
                      <dd>{tire.size || "Consulta la medida disponible"}</dd>
                    </div>
                    <div>
                      <dt>Índice de carga</dt>
                      <dd>{tire.loadIndex}</dd>
                    </div>
                    <div>
                      <dt>Clasificación de capas</dt>
                      <dd>{tire.plyRating}PR</dd>
                    </div>
                    <div>
                      <dt>Uso</dt>
                      <dd>{tire.usage}</dd>
                    </div>
                    <div>
                      <dt>Condición</dt>
                      <dd>Nueva</dd>
                    </div>
                    {tire.construction && (
                      <div>
                        <dt>Construcción</dt>
                        <dd>{tire.construction}</dd>
                      </div>
                    )}
                    {tire.loadCapacitySingleKg && (
                      <div>
                        <dt>Carga sencilla</dt>
                        <dd>
                          {tire.loadCapacitySingleKg.toLocaleString("es-GT")} kg
                          por llanta
                        </dd>
                      </div>
                    )}
                    {tire.loadCapacityDualKg && (
                      <div>
                        <dt>Carga dual</dt>
                        <dd>
                          {tire.loadCapacityDualKg.toLocaleString("es-GT")} kg
                          por llanta
                        </dd>
                      </div>
                    )}
                    {tire.speedIndex && (
                      <div>
                        <dt>Índice de velocidad</dt>
                        <dd>
                          {tire.speedIndex}
                          {tire.speedLimitKmh
                            ? ` · hasta ${tire.speedLimitKmh} km/h`
                            : ""}
                        </dd>
                      </div>
                    )}
                    {tire.treadDepthMm && (
                      <div>
                        <dt>Profundidad de banda</dt>
                        <dd>{tire.treadDepthMm} mm</dd>
                      </div>
                    )}
                    {tire.applications && (
                      <div>
                        <dt>Aplicaciones</dt>
                        <dd>{tire.applications}</dd>
                      </div>
                    )}
                  </motion.dl>
                  <button
                    className="text-link"
                    onClick={() => setModal("offer")}
                  >
                    <FileText size={16} />
                    Ver pieza comercial original <ArrowUpRight size={16} />
                  </button>
                  <p className="tire-spec-note">
                    Datos según la ficha proporcionada por Llantra. Confirma
                    compatibilidad, lote y disponibilidad con un asesor.
                  </p>
                </motion.div>
                <motion.div className="tire-quote" {...sectionEntrance(0.12)}>
                  <div className="quote-heading">
                    <span>PRECIO SEGÚN CANTIDAD</span>
                    <h3>
                      MÁS LLANTAS.
                      <br />
                      MEJOR PRECIO.
                    </h3>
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
                        {tier ? money(tier.unitPrice * quantity) : "Consultar"}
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
                    Cotizar con Llantra <ArrowUpRight size={18} />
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
        <section className="llantra-contact-band">
          <motion.div className="container" {...sectionEntrance()}>
            <div>
              <span>LLANTRA · UNA EMPRESA DE MAQUIRENT</span>
              <h2>
                QUE NADA DETENGA
                <br />
                TU SIGUIENTE RECORRIDO.
              </h2>
            </div>
            <div>
              <a
                className="button button-yellow"
                href={quote}
                target="_blank"
                rel="noreferrer"
              >
                Hablemos de tus llantas <MessageCircle size={18} />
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
