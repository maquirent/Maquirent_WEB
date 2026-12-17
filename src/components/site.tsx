"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  HardHat,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MoveUpRight,
  Phone,
  ShieldCheck,
  Truck,
  UserRound,
  Wrench,
  X,
  CircleDot,
  Search,
  FileText,
} from "lucide-react";
import { Facebook, Instagram } from "./social-icons";
import type { Product } from "@/lib/data";
import { siteServices } from "@/lib/page-content";
import type { MachineryMode } from "@/lib/machinery-catalog";
import { useSite, useText, whatsappLink } from "./site-provider";
import { cascade, cascadeItem, ease, pageEntrance, reveal } from "./animation";
import { ImageReveal, Parallax, RevealTitle, ScrollProgress, useCalmMotion } from "./motion-kit";

const MotionLink = motion.create(Link);

export function ArrowButton({
  href,
  children,
  secondary = false,
}: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
}) {
  return (
    <Link
      className={`button ${secondary ? "button-outline" : "button-yellow"}`}
      href={href}
    >
      {children}
      <ArrowUpRight size={18} />
    </Link>
  );
}
export function Header({ active }: { active: string }) {
  const { data } = useSite();
  const text = useText();
  const services = siteServices(data);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (value) => setScrolled((current) => value > (current ? 30 : 90)));
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<"productos" | "servicios" | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!openDropdown) return;

    const closeOutside = (event: PointerEvent) => {
      const target = event.target;
      if (
        !(target instanceof Element) ||
        !navRef.current?.contains(target) ||
        !target.closest(".nav-dropdown")
      ) {
        setOpenDropdown(null);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDropdown(null);
    };

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [openDropdown]);

  useEffect(() => {
    if (!open) return;
    // El panel ocupa desde el borde inferior del encabezado hasta el final de la pantalla.
    const measure = () => headerRef.current?.style.setProperty("--menu-top", `${headerRef.current.getBoundingClientRect().bottom}px`);
    const close = () => { setOpen(false); setOpenDropdown(null); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") { close(); toggleRef.current?.focus(); } };
    const desktop = window.matchMedia("(min-width: 1181px)");
    measure();
    document.documentElement.classList.add("is-locked");
    window.addEventListener("resize", measure);
    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", close);
    return () => {
      document.documentElement.classList.remove("is-locked");
      window.removeEventListener("resize", measure);
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", close);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const closeMobileMenu = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setOpen(false);
        setOpenDropdown(null);
      }
    };

    document.addEventListener("pointerdown", closeMobileMenu);
    return () => document.removeEventListener("pointerdown", closeMobileMenu);
  }, [open]);

  return (
    <>
      <a className="skip-link" href="#main">
        Saltar al contenido
      </a>
      <div className="topbar">
        <div className="container topbar-inner">
          <span>
            <MapPin size={15} /> {text("header.tagline")}
          </span>
          <div>
            <a href={`tel:${data.contact.phone.replace(/[^+\d]/g, "")}`}>
              <Phone size={14} />
              {data.contact.phone}
            </a>
            <span className="topbar-email">
              <Mail size={15} />
              {data.contact.email}
            </span>
          </div>
        </div>
      </div>
      {open && <div className="nav-backdrop" aria-hidden="true" />}
      <header ref={headerRef} className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="container nav-inner">
          <Link href="/" aria-label="Maquirent, inicio" className="logo-link">
            <img
              src={data.contact.logo}
              alt="Maquirent — Maquinaria y transporte en renta"
              width="158"
              height="90"
            />
          </Link>
          <button
            ref={toggleRef}
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="navigation"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => {
              setOpen((current) => !current);
              setOpenDropdown(null);
            }}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav
            ref={navRef}
            id="navigation"
            className={`main-nav ${open ? "open" : ""}`}
            aria-label="Navegación principal"
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a")) {
                setOpen(false);
                setOpenDropdown(null);
              }
            }}
          >
            <Link className={active === "home" ? "active" : ""} href="/">
              Inicio
            </Link>
            <Link
              className={active === "nosotros" ? "active" : ""}
              href="/nosotros"
            >
              Nosotros
            </Link>
            <details
              open={openDropdown === "productos"}
              className={`nav-dropdown ${active === "productos" ? "active" : ""}`}
            >
              <summary onClick={(event) => {
                event.preventDefault();
                setOpenDropdown((current) => current === "productos" ? null : "productos");
              }}>
                Productos <ChevronDown size={13} />
              </summary>
              <div className="nav-panel">
                <Link href="/productos">
                  Ver todo el catálogo <ArrowUpRight size={14} />
                </Link>
                <Link href="/productos/maquinaria-en-renta">
                  Maquinaria en renta <ChevronRight size={14} />
                </Link>
                <Link href="/productos/maquinaria-en-venta">
                  Maquinaria en venta <ChevronRight size={14} />
                </Link>
                {data.categories.map((c) => (
                  <Link key={c.id} href={c.id === "llantas-de-trabajo" ? "/llantas" : `/productos/${c.id}`}>
                    {c.name}
                    <ChevronRight size={14} />
                  </Link>
                ))}
              </div>
            </details>
            <details
              open={openDropdown === "servicios"}
              className={`nav-dropdown ${active === "servicios" ? "active" : ""}`}
            >
              <summary onClick={(event) => {
                event.preventDefault();
                setOpenDropdown((current) => current === "servicios" ? null : "servicios");
              }}>
                Servicios <ChevronDown size={13} />
              </summary>
              <div className="nav-panel">
                <Link href="/servicios">
                  Todos los servicios <ArrowUpRight size={14} />
                </Link>
                {services.map((s) => (
                  <Link key={s.id} href={s.id === "maquinaria-en-renta" ? "/productos/maquinaria-en-renta" : `/servicios#${s.id}`}>
                    {s.title}
                    <ChevronRight size={14} />
                  </Link>
                ))}
              </div>
            </details>
            <Link className={active === "llantas" ? "active" : ""} href="/llantas">Llantas</Link>
            <Link
              className={active === "contacto" ? "active" : ""}
              href="/contacto"
            >
              Contacto
            </Link>
            <div className="nav-extra">
              <Link className="button button-yellow" href="/contacto">
                {text("header.button")} <ArrowUpRight size={20} />
              </Link>
              <div>
                <a className="button button-outline-dark" href={`tel:${data.contact.phone.replace(/[^+\d]/g, "")}`}>
                  <Phone size={19} /> Llamar
                </a>
                <a className="button button-outline-dark" href={whatsappLink(data.contact.whatsapp)} target="_blank" rel="noreferrer">
                  <MessageCircle size={20} /> WhatsApp
                </a>
              </div>
              <Link className="nav-extra-account" href="/login">
                <UserRound size={19} /> Acceso de la empresa
              </Link>
            </div>
          </nav>
          <div className="nav-actions">
            <Link
              href="/login"
              className="account-link"
              aria-label="Acceso de la empresa"
              title="Acceso de la empresa"
            >
              <UserRound size={20} />
            </Link>
            <ArrowButton href="/contacto">{text("header.button")}</ArrowButton>
          </div>
        </div>
        <ScrollProgress />
      </header>
    </>
  );
}
export function Footer() {
  const { data } = useSite();
  const text = useText();
  return (
    <footer className="site-footer" data-section="footer">
      <motion.div className="container footer-grid" {...cascade(0.12)}>
        <motion.div className="footer-brand" {...cascadeItem}>
          <img
            src={data.contact.logo}
            alt="Maquirent"
            width="175"
            height="99"
          />
          <p className="multiline">{text("footer.tagline")}</p>
          <div className="social-links">
            <a
              href={data.contact.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook de Maquirent"
            >
              <Facebook size={17} />
            </a>
            <a
              href={data.contact.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram de Maquirent"
            >
              <Instagram size={18} />
            </a>
          </div>
        </motion.div>
        <motion.div className="footer-contact" {...cascadeItem}>
          <h3>{text("footer.title")}</h3>
          <a href={`tel:${data.contact.phone.replace(/[^+\d]/g, "")}`}>
            <Phone size={15} />
            {data.contact.phone}
          </a>
          <a href={`mailto:${data.contact.email}`}>
            <Mail size={15} />
            {data.contact.email}
          </a>
          <p>
            <MapPin size={16} />
            {data.contact.locations[0]?.address}
          </p>
          <Link
            className="footer-whatsapp"
            href={whatsappLink(data.contact.whatsapp)}
            target="_blank"
          >
            {text("footer.whatsapp")} <ArrowUpRight size={17} />
          </Link>
        </motion.div>
      </motion.div>
      <div className="container footer-bottom">
        <span>{text("footer.copyright")}</span>
        <span className="footer-prototype">
          <Link href="/login">
            Acceso de la empresa <ArrowUpRight size={12} />
          </Link>
        </span>
      </div>
    </footer>
  );
}
function Eyebrow({
  children,
  light = false,
}: {
  children: ReactNode;
  light?: boolean;
}) {
  return (
    <motion.p className={`eyebrow ${light ? "eyebrow-light" : ""}`} {...reveal()}>
      <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.7, delay: 0.15, ease }} />
      {children}
    </motion.p>
  );
}
function Hero() {
  const { data } = useSite();
  const text = useText();
  const ref = useRef<HTMLElement>(null);
  const calm = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  return (
    <section className="hero" ref={ref} data-section="home.hero">
      <motion.div className="hero-photo" style={{ y: calm ? 0 : photoY }}>
        <motion.img
          key={data.home.image}
          src={data.home.image}
          alt="Maquinaria de Maquirent trabajando en Guatemala"
          fetchPriority="high"
          initial={{ opacity: 0.45, scale: 1.14 }}
          animate={{ opacity: 1, scale: 1.03 }}
          transition={{ duration: 2.4, ease }}
        />
      </motion.div>
      <div className="hero-shade" />
      <div className="hero-grid" aria-hidden="true">
        {[0, 1].map((line) => (
          <motion.span key={line} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.4, delay: 0.3 + line * 0.15, ease }} />
        ))}
      </div>
      <motion.div className="hero-beam" aria-hidden="true" initial={{ x: "-130%" }} animate={{ x: "130%" }} transition={{ duration: 1.5, delay: 0.1, ease: "easeInOut" }} />
      <motion.div className="container hero-content" style={{ y: calm ? 0 : copyY, opacity: calm ? 1 : copyOpacity }}>
        <Eyebrow light>{data.home.eyebrow}</Eyebrow>
        <RevealTitle as="h1" lines={data.home.title} accent={data.home.accent} delay={0.15} />
        <motion.p className="hero-description" {...reveal(0.5)}>{data.home.description}</motion.p>
        <motion.div className="hero-buttons" {...reveal(0.62)}>
          <ArrowButton href="/productos">{text("home.hero.primary")}</ArrowButton>
          <Link className="hero-service-link" href="/servicios">
            <span>
              <ArrowRight size={19} />
            </span>
            {text("home.hero.secondary")}
          </Link>
        </motion.div>
        {text("home.hero.note") && (
          <motion.div className="hero-note" {...reveal(0.74, 14)}>
            <span className="status-dot" />
            {text("home.hero.note")}
          </motion.div>
        )}
      </motion.div>
      <motion.div className="hero-caption" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }}>
        {text("home.hero.caption") && <span>{text("home.hero.caption")}</span>}
        <span>
          MAQUIRENT / GT <MoveUpRight size={22} />
        </span>
      </motion.div>
      <a href="#soluciones" className="hero-scroll" aria-label="Explorar soluciones">
        EXPLORA <span aria-hidden="true" />
      </a>
    </section>
  );
}
function SolutionsStrip() {
  const text = useText();
  return (
    <section id="soluciones" className="solutions-strip" data-section="home.strip">
      <motion.div className="container solutions-inner" {...cascade(0.1)}>
        <motion.div className="solutions-intro" {...cascadeItem}>
          <span>{text("home.strip.kicker")}</span>
          <strong>{text("home.strip.title")}</strong>
        </motion.div>
        {[
          { icon: HardHat, href: "/productos/maquinaria-pesada" },
          { icon: Truck, href: "/productos/camiones-de-volteo" },
          { icon: CircleDot, href: "/llantas" },
        ].map((item, index) => (
          <MotionLink href={item.href} key={item.href} {...cascadeItem}>
            <item.icon />
            <div>
              <strong>{text(`home.strip.${index + 1}.title`)}</strong>
              <span>{text(`home.strip.${index + 1}.text`)}</span>
            </div>
            <ArrowUpRight size={20} />
          </MotionLink>
        ))}
      </motion.div>
    </section>
  );
}
function CategoryCards() {
  const { data } = useSite();
  return (
    <motion.div className="category-grid" {...cascade(0.13)}>
      {data.categories.map((c, i) => (
        <MotionLink
          className={`category-card category-${i}`}
          href={c.id === "llantas-de-trabajo" ? "/llantas" : `/productos/${c.id}`}
          key={c.id}
          variants={{
            hidden: { opacity: 0, y: 70, clipPath: "inset(18% 0% 0% 0%)" },
            visible: { opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.95, ease } },
          }}
        >
          <img
            src={c.image || "/images/llanta-referencia.png"}
            alt={
              c.image ? c.name : "Imagen de referencia de una llanta de trabajo"
            }
            loading="lazy"
          />
          {!c.image && (
            <span className="reference-label">Imagen de referencia</span>
          )}
          <div className="category-shade" />
          <span className="category-number">0{i + 1} / PRODUCTOS</span>
          <div className="category-content">
            <div>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
            </div>
            <span className="square-arrow">
              <ArrowUpRight size={24} />
            </span>
          </div>
        </MotionLink>
      ))}
    </motion.div>
  );
}
function CatalogIntro() {
  const text = useText();
  return (
    <section className="section container" data-section="home.catalog">
      <div className="section-heading">
        <div>
          <Eyebrow>{text("home.catalog.eyebrow")}</Eyebrow>
          <RevealTitle lines={text("home.catalog.title")} />
        </div>
        <motion.div className="section-heading-aside" {...reveal(0.2)}>
          <p className="multiline">{text("home.catalog.description")}</p>
          <Link className="text-link" href="/productos">
            {text("home.catalog.link")} <ArrowUpRight size={20} />
          </Link>
        </motion.div>
      </div>
      <CategoryCards />
    </section>
  );
}
function Services({ full = false }: { full?: boolean }) {
  const { data } = useSite();
  const text = useText();
  return (
    <section
      className={`services-section section ${full ? "services-full" : ""}`}
      data-section="home.services"
    >
      <div className="container">
        <div className="section-heading">
          <div>
            <Eyebrow light>{text("home.services.eyebrow")}</Eyebrow>
            <RevealTitle lines={text("home.services.title")} />
          </div>
          <motion.div className="section-heading-aside" {...reveal(0.2)}>
            <p className="multiline">{text("home.services.description")}</p>
            {!full && (
              <Link className="text-link" href="/servicios">
                {text("home.services.link")} <ArrowUpRight size={20} />
              </Link>
            )}
          </motion.div>
        </div>
        <div className={`service-grid ${full ? "" : "h-scroll service-swipe"}`}>
          {siteServices(data).map((s, index) => (
            <article className="service-card" id={s.id} key={s.id} data-section={`services.${s.id}`}>
              <ImageReveal className="service-image" src={s.image} alt={s.title} delay={index * 0.12}>
                <motion.span
                  variants={{ hidden: { y: "101%" }, visible: { y: "0%" } }}
                  transition={{ duration: 0.6, delay: 0.55 + index * 0.12, ease }}
                >
                  {s.number}
                </motion.span>
              </ImageReveal>
              <motion.div {...reveal(0.15 + index * 0.12)}>
                {s.tag && <p className="service-tag">{s.tag}</p>}
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <Link className="text-link" href={s.id === "maquinaria-en-renta" ? "/productos/maquinaria-en-renta" : `/contacto?servicio=${s.id}`}>
                  {s.link} <ArrowUpRight size={19} />
                </Link>
              </motion.div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
function About({ full = false }: { full?: boolean }) {
  const text = useText();
  return (
    <section className="section container about-section" data-section="about">
      <motion.div className="about-visual" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}>
        <motion.div
          className="about-photo"
          variants={{ hidden: { clipPath: "inset(0% 100% 0% 0%)" }, visible: { clipPath: "inset(0% 0% 0% 0%)" } }}
          transition={{ duration: 1.15, ease }}
        >
          <Parallax className="about-parallax" strength={7}>
            <img src={text("about.image")} alt="Flota de camiones y excavadoras de Maquirent" loading="lazy" />
          </Parallax>
        </motion.div>
        <div className="about-frame" aria-hidden="true">
          <motion.span variants={{ hidden: { scaleY: 0 }, visible: { scaleY: 1 } }} transition={{ duration: 0.6, delay: 0.75, ease }} />
          <motion.span variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1 } }} transition={{ duration: 0.7, delay: 1.2, ease }} />
        </div>
        <motion.div
          className="about-corner"
          variants={{ hidden: { opacity: 0, x: -60 }, visible: { opacity: 1, x: 0 } }}
          transition={{ duration: 0.8, delay: 0.6, ease }}
        >
          <HardHat size={38} />
          <span>
            MAQUIRENT<strong>{text("about.badge")}</strong>
          </span>
        </motion.div>
        {text("about.imageLabel") && <div className="image-label">{text("about.imageLabel")}</div>}
      </motion.div>
      <div className="about-copy">
        <Eyebrow>{text("about.eyebrow")}</Eyebrow>
        <RevealTitle lines={text("about.title")} />
        <motion.p {...reveal(0.15)}>{text("about.paragraph1")}</motion.p>
        {text("about.paragraph2") && <motion.p {...reveal(0.22)}>{text("about.paragraph2")}</motion.p>}
        <motion.div className="about-values" {...cascade(0.12, 0.2)}>
          {[ShieldCheck, Wrench, Truck].map((Icon, index) => (
            <motion.span key={index} {...cascadeItem}>
              <Icon size={25} />
              {text(`about.value${index + 1}`)}
            </motion.span>
          ))}
        </motion.div>
        <motion.div {...reveal(0.2)}>
          <ArrowButton href={full ? "/contacto" : "/nosotros"}>
            {text(full ? "about.button" : "about.homeButton")}
          </ArrowButton>
        </motion.div>
      </div>
    </section>
  );
}
function Process() {
  const text = useText();
  return (
    <section className="process-section" data-section="process">
      <div className="container">
        <div>
          <Eyebrow>{text("process.eyebrow")}</Eyebrow>
          <RevealTitle lines={text("process.title")} />
        </div>
        <motion.div className="process-steps" {...cascade(0.28, 0.1)}>
          {[1, 2, 3].map((n) => (
            <motion.div className="process-step" key={n} {...cascadeItem}>
              <span>
                0{n}
                <motion.i
                  aria-hidden="true"
                  variants={{ hidden: { scaleX: 0 }, visible: { scaleX: 1, transition: { duration: 0.8, delay: 0.1, ease } } }}
                />
              </span>
              <h3>{text(`process.${n}.title`)}</h3>
              <p>{text(`process.${n}.description`)}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
function ContactCTA() {
  const text = useText();
  return (
    <section className="contact-cta" data-section="cta">
      <div className="hazard-stripes" aria-hidden="true" />
      <div className="container">
        <div>
          <motion.p {...reveal()}>{text("cta.kicker")}</motion.p>
          <RevealTitle lines={text("cta.title")} delay={0.1} />
        </div>
        <motion.div {...reveal(0.25)}>
          <ArrowButton href="/contacto">{text("cta.button")}</ArrowButton>
        </motion.div>
      </div>
    </section>
  );
}
function PageHeading({ page }: { page: string }) {
  const text = useText();
  const label = text(`${page}.heading.label`);
  return (
    <section className="page-heading" data-section={`${page}.heading`}>
      <div className="container">
        <motion.div className="breadcrumb" {...reveal(0, 14)}>
          <Link href="/">Inicio</Link>
          <ChevronRight size={14} />
          <span>{label}</span>
        </motion.div>
        <Eyebrow>{label.toUpperCase()}</Eyebrow>
        <RevealTitle as="h1" key={page} lines={text(`${page}.heading.title`)} delay={0.1} />
        <motion.p className="multiline" {...reveal(0.35)}>{text(`${page}.heading.description`)}</motion.p>
      </div>
      <div className="heading-lines" aria-hidden="true">
        {[0, 1].map((line) => (
          <motion.span key={line} initial={{ y: line ? "110%" : "-110%" }} animate={{ y: "0%" }} transition={{ duration: 1.2, delay: 0.1 + line * 0.12, ease }} />
        ))}
      </div>
    </section>
  );
}
export function Modal({
  children,
  onClose,
  label,
}: {
  children: ReactNode;
  onClose: () => void;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        className="modal-close"
        aria-label="Cerrar ventana"
        onClick={onClose}
      >
        <X size={20} />
      </button>
      {children}
    </dialog>
  );
}
function Catalog({ category, mode }: { category?: string; mode?: MachineryMode }) {
  const { data } = useSite();
  const text = useText();
  const [selected, setSelected] = useState<Product | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState(category || "todos");
  const [modeFilter, setModeFilter] = useState<"todos" | MachineryMode>(mode || "todos");
  const section = useRef<HTMLElement>(null);
  // Los filtros quedan fijos en celular: al usarlos a media lista, volver al primer resultado.
  const showResults = () => window.requestAnimationFrame(() => {
    const top = section.current?.getBoundingClientRect().top ?? 0;
    const header = document.querySelector(".site-header")?.clientHeight ?? 0;
    if (top < 0) window.scrollTo({ top: top + window.scrollY - header, behavior: "smooth" });
  });
  const items = data.products.filter(
    (p) =>
      p.active &&
      (filter === "todos" || p.category === filter) &&
      (modeFilter === "todos" || p.machinery?.mode === modeFilter) &&
      `${p.name} ${p.machinery?.type ?? ""} ${p.description}`.toLowerCase().includes(search.trim().toLowerCase()),
  );
  useEffect(() => {
    setFilter(category || "todos");
    setModeFilter(mode || "todos");
  }, [category, mode]);
  return (
    <>
      <PageHeading page={modeFilter === "todos" ? "productos" : modeFilter} />
      <section ref={section} className="container section catalog-section" data-section="productos.help">
        <div className="catalog-mode-toolbar">
          <div className="filter-tabs catalog-mode-tabs" aria-label="Modalidad del equipo">
            {([
              ["todos", "Todo el catálogo", "Todo"], ["renta", "Maquinaria en renta", "En renta"], ["venta", "Maquinaria en venta", "En venta"],
            ] as const).map(([value, label, short]) => (
              <button type="button" key={value} className={modeFilter === value ? "selected" : ""} aria-pressed={modeFilter === value} onClick={() => {
                setModeFilter(value);
                setFilter(value === "todos" ? "todos" : "maquinaria-pesada");
                showResults();
              }}><span className="label-wide">{label}</span><span className="label-short">{short}</span></button>
            ))}
          </div>
          {modeFilter === "venta" && <a className="text-link" href="/catalogos/catalogo-retroexcavadoras.pdf" target="_blank" rel="noreferrer"><FileText size={17} /> Ver catálogo PDF <ArrowUpRight size={15} /></a>}
        </div>
        <motion.div className="catalog-toolbar" {...reveal()}>
          <div className="filter-tabs h-scroll" aria-label="Filtrar productos">
            {[
              { id: "todos", name: "Todos los productos" },
              ...data.categories,
            ].map((c) => (
              <button
                key={c.id}
                className={filter === c.id ? "selected" : ""}
                aria-pressed={filter === c.id}
                onClick={(event) => {
                  setFilter(c.id);
                  if (c.id !== "maquinaria-pesada") setModeFilter("todos");
                  event.currentTarget.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
          <label className="search-field">
            <Search size={18} />
            <input
              type="search"
              enterKeyHint="search"
              aria-label="Buscar equipo"
              placeholder="Buscar equipo…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </motion.div>
        <motion.div className="catalog-count" {...reveal(0.1, 14)}>
          <span>
            {items.length} {items.length === 1 ? "equipo" : "equipos"} en el
            catálogo
          </span>
          {text("productos.availability") && <span>{text("productos.availability")}</span>}
        </motion.div>
        <div className={`product-grid ${modeFilter !== "todos" ? "machinery-product-grid" : ""}`}>
          <AnimatePresence mode="popLayout">
          {items.map((p, index) => (
            <motion.article
              layout="position"
              className="product-card"
              key={p.id}
              initial={{ opacity: 0, y: 44 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.2 } }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease, layout: { duration: 0.5, ease } }}
            >
              <div className={`product-image ${p.tire ? "tire-catalog-image" : ""} ${p.machinery ? "machinery-catalog-image" : ""}`}>
                <img src={p.image} alt={p.name} loading="lazy" />
                <span className={p.machinery ? "machinery-mode-label" : undefined}>
                  {p.machinery ? (p.machinery.mode === "renta" ? "EN RENTA" : "EN VENTA") : data.categories.find((c) => c.id === p.category)?.name}
                </span>
              </div>
              <div className="product-content">
                {p.machinery && <span className="machinery-type">{p.machinery.type}{p.machinery.year ? ` · ${p.machinery.year}` : ""}</span>}
                <h2>{p.name}</h2>
                <p>{p.description}</p>
                <button className="text-link product-open" onClick={() => setSelected(p)}>
                  Ver equipo <ArrowUpRight size={20} />
                </button>
              </div>
            </motion.article>
          ))}
          </AnimatePresence>
        </div>
        {!items.length && (
          <div className="empty-state">
            <CircleDot size={42} />
            <h2>
              {filter === "llantas-de-trabajo" && !search
                ? "UNA NUEVA CATEGORÍA EN CAMINO."
                : "NO ENCONTRAMOS ESTE EQUIPO."}
            </h2>
            <p>
              {filter === "llantas-de-trabajo" && !search
                ? "Estamos preparando el catálogo de llantas de trabajo. Consúltanos las opciones para tu equipo."
                : "Prueba con otro nombre o consulta directamente con nuestro equipo."}
            </p>
            <ArrowButton href="/contacto">Consultar opciones</ArrowButton>
            {search && (
              <button className="text-link" onClick={() => setSearch("")}>
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}
        <motion.div className="catalog-help" {...reveal()}>
          <div>
            <HardHat size={32} />
            <div>
              <h3>{text("productos.help.title")}</h3>
              <p>{text("productos.help.text")}</p>
            </div>
          </div>
          <ArrowButton href="/contacto">{text("productos.help.button")}</ArrowButton>
        </motion.div>
      </section>
      {selected && (
        <Modal
          label={`Detalles de ${selected.name}`}
          onClose={() => setSelected(null)}
        >
          <img
            className={`detail-image ${selected.machinery ? "machinery-detail-image" : ""}`}
            src={selected.image}
            alt={selected.name}
          />
          <div className="detail-content">
            <Eyebrow>
              {selected.machinery ? `MAQUINARIA EN ${selected.machinery.mode.toUpperCase()}` : data.categories.find((c) => c.id === selected.category)?.name}
            </Eyebrow>
            <h2>{selected.name}</h2>
            <p className="multiline">{selected.description.replace(/\n{2,}/g, "\n")}</p>
            {selected.machinery && (
              <section className="machinery-specifications" aria-label={`Ficha técnica de ${selected.name}`}>
                <h3>Especificaciones técnicas</h3>
                <dl>
                  {[
                    { label: "Marca", value: selected.machinery.brand },
                    { label: "Modelo", value: selected.machinery.model },
                    ...selected.machinery.specifications,
                  ].map(({ label, value }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
                </dl>
                {selected.machinery.mode === "venta" && <a className="text-link" href="/catalogos/catalogo-retroexcavadoras.pdf" target="_blank" rel="noreferrer"><FileText size={17} /> Ver catálogo PDF <ArrowUpRight size={15} /></a>}
              </section>
            )}
            <div className="detail-note">
              <Check size={18} />
              {text("productos.detail.note")}
            </div>
            <Link
              className="button button-yellow detail-action"
              href={whatsappLink(
                selected.tire ? data.llantra.whatsapp : data.contact.whatsapp,
                `Hola, me interesa cotizar ${selected.machinery ? `la ${selected.machinery.mode} de ` : ""}${selected.name}.`,
              )}
              target="_blank"
            >
              <MessageCircle size={18} />
              Consultar por WhatsApp <ArrowUpRight size={18} />
            </Link>
          </div>
        </Modal>
      )}
    </>
  );
}
function Contact() {
  const { data } = useSite();
  const text = useText();
  const services = siteServices(data);
  const [feedback, setFeedback] = useState<{ok:boolean;message:string}|null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [service, setService] = useState("");
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const selectedLocation = data.contact.locations.find((location) => location.id === selectedLocationId) ?? data.contact.locations[0];
  const selectedLocationNumber = String(data.contact.locations.findIndex((location) => location.id === selectedLocation?.id) + 1).padStart(2, "0");
  const selectedEmbed = selectedLocation?.embed && /^https:\/\/www\.google\.com\/maps(?:\/embed\?|\?)/.test(selectedLocation.embed)
    ? selectedLocation.embed
    : selectedLocation
      ? `https://www.google.com/maps?q=${encodeURIComponent(selectedLocation.address)}&output=embed`
      : "";
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("servicio");
    const match = siteServices(data).find((s) => s.id === id);
    if (match) setService(match.title);
    // Solo al abrir la página: después manda la selección del visitante.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <PageHeading page="contacto" />
      <section className="container section contact-layout" data-section="contacto.info">
        <motion.div className="contact-information" {...cascade(0.1, 0.1)}>
          <Eyebrow>{text("contacto.info.eyebrow")}</Eyebrow>
          <RevealTitle lines={text("contacto.info.title")} />
          <motion.a
            {...cascadeItem}
            className="contact-info-row"
            href={`tel:${data.contact.phone.replace(/[^+\d]/g, "")}`}
          >
            <span>
              <Phone size={21} />
            </span>
            <div>
              <small>LLÁMANOS</small>
              <strong>{data.contact.phone}</strong>
            </div>
            <ArrowUpRight size={20} />
          </motion.a>
          <motion.a {...cascadeItem} className="contact-info-row" href={`mailto:${data.contact.email}`}>
            <span>
              <Mail size={21} />
            </span>
            <div>
              <small>ESCRÍBENOS</small>
              <strong>{data.contact.email}</strong>
            </div>
            <ArrowUpRight size={20} />
          </motion.a>
          <motion.div {...cascadeItem} className="contact-info-row">
            <span>
              <Clock3 size={21} />
            </span>
            <div>
              <small>HORARIO DE ATENCIÓN</small>
              <p className="hours">{data.contact.hours.split(" · ").map((part) => <span key={part}>{part}</span>)}</p>
            </div>
          </motion.div>
          <MotionLink
            {...cascadeItem}
            href={whatsappLink(data.contact.whatsapp)}
            className="button button-dark"
            target="_blank"
          >
            <MessageCircle size={18} />
            {text("contacto.info.whatsapp")} <ArrowUpRight size={19} />
          </MotionLink>
          <motion.div {...cascadeItem} className="contact-social">
            <span>También nos encuentras en</span>
            <a
              href={data.contact.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
            >
              <Facebook size={20} />
            </a>
            <a
              href={data.contact.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
            >
              <Instagram size={21} />
            </a>
          </motion.div>
        </motion.div>
        <motion.form
          className="contact-form"
          {...reveal(0.12)}
          onSubmit={async (e) => {
            e.preventDefault();
            if (submitting) return;
            const form = e.currentTarget;
            const fields = new FormData(form);
            setSubmitting(true); setFeedback(null);
            try {
              const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: fields.get("nombre"), phone: fields.get("telefono"), email: fields.get("correo"), service: fields.get("servicio"), location: fields.get("ubicacion"), message: fields.get("mensaje"), website: fields.get("website") }) });
              const result = await response.json();
              if (!response.ok) throw new Error(result.error || "No pudimos enviar tu consulta.");
              setFeedback({ok:true,message:text("contacto.form.success")});
              form.reset(); setService("");
            } catch (error) { setFeedback({ok:false,message:error instanceof Error ? error.message : "No pudimos enviar tu consulta. Intenta nuevamente."}); }
            finally { setSubmitting(false); }
          }}
        >
          <h2>{text("contacto.form.title")}</h2>
          <p>{text("contacto.form.text")}</p>
          <div className="form-grid">
            <label>
              Nombre completo
              <input
                name="nombre"
                placeholder="Tu nombre"
                autoComplete="name"
                required
              />
            </label>
            <label>
              Teléfono
              <input
                name="telefono"
                type="tel"
                placeholder="Ej. 4820 2303"
                autoComplete="tel"
                required
                pattern="[+0-9 ()-]{8,20}"
              />
            </label>
            <label className="span-2">
              Correo electrónico
              <input
                name="correo"
                type="email"
                placeholder="nombre@empresa.com"
                autoComplete="email"
                required
              />
            </label>
            <label className="span-2">
              ¿Qué necesitas?
              <select
                name="servicio"
                value={service}
                onChange={(e) => setService(e.target.value)}
                required
              >
                <option value="" disabled>
                  Selecciona un producto o servicio
                </option>
                {data.categories.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
                {services.map((s) => (
                  <option key={s.id}>{s.title}</option>
                ))}
              </select>
            </label>
            <label className="span-2">
              Ubicación del proyecto
              <input
                name="ubicacion"
                placeholder="Municipio y departamento"
                required
              />
            </label>
            <label className="span-2">
              Detalles del proyecto
              <textarea
                name="mensaje"
                rows={4}
                placeholder="Cuéntanos sobre el equipo, la fecha o el material que necesitas mover."
                required
              />
            </label>
          </div>
          <input name="website" autoComplete="off" tabIndex={-1} aria-hidden="true" style={{position:"absolute",left:"-10000px"}} />
          <button className="button button-yellow" type="submit" disabled={submitting}>
            {submitting ? "Enviando…" : text("contacto.form.button")} <ArrowUpRight size={18} />
          </button>
          <p className="form-disclaimer">
            Usaremos estos datos solo para responder a tu solicitud.
          </p>
          <AnimatePresence>
          {feedback && (
            <motion.div className="form-feedback" role={feedback.ok ? "status" : "alert"} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
              {feedback.ok && <Check size={20} />}
              <div>
                <strong>{feedback.ok ? "Consulta enviada" : "No se pudo enviar"}</strong>
                <p>{feedback.message}</p>
              </div>
            </motion.div>
          )}
          </AnimatePresence>
        </motion.form>
      </section>
      <section className="locations-section" data-section="contacto.map">
        <div className="container">
          <div className="locations-heading">
            <div>
              <Eyebrow>{text("contacto.map.eyebrow")}</Eyebrow>
              <RevealTitle lines={text("contacto.map.title")} />
            </div>
            <motion.p {...reveal(0.15)}>{text("contacto.map.text")}</motion.p>
          </div>
          <div className="location-showcase">
            <motion.div className="location-details" {...reveal(0.08)}>
              <span className="location-details-kicker"><MapPin size={18} /> UBICACIÓN MAQUIRENT</span>
              {data.contact.locations.length > 1 && (
                <div className="location-selector" role="group" aria-label="Seleccionar ubicación">
                  {data.contact.locations.map((location, index) => (
                    <button
                      type="button"
                      key={location.id}
                      className={location.id === selectedLocation?.id ? "is-active" : ""}
                      onClick={() => setSelectedLocationId(location.id)}
                      aria-pressed={location.id === selectedLocation?.id}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>{location.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="location-details-main">
                <span className="location-details-number">{selectedLocationNumber} / GUATEMALA</span>
                <h3>{selectedLocation?.name}</h3>
                <p>{selectedLocation?.address}</p>
                {selectedLocation && (
                  <a className="button button-yellow location-directions" href={selectedLocation.map} target="_blank" rel="noopener noreferrer">
                    Cómo llegar <ArrowUpRight size={19} />
                  </a>
                )}
              </div>
              <span className="location-details-foot">MAQUINARIA · TRANSPORTE · GUATEMALA</span>
            </motion.div>
            <motion.div className="location-map" {...reveal(0.16)}>
              <div className="location-map-topline"><span><span className="location-map-live" /> MAPA INTERACTIVO</span><span>ACERCA, MUEVE Y EXPLORA</span></div>
              <iframe
                key={selectedLocation?.id}
                title={`Mapa de ${selectedLocation?.name ?? "Maquirent"}`}
                src={selectedEmbed}
                loading="eager"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
              {selectedLocation && (
                <a className="location-map-link" href={selectedLocation.map} target="_blank" rel="noopener noreferrer">
                  Abrir en Google Maps <ArrowUpRight size={17} />
                </a>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
export function Site({
  page = "home",
  category,
  mode,
}: {
  page?: "home" | "nosotros" | "productos" | "servicios" | "contacto";
  category?: string;
  mode?: MachineryMode;
}) {
  const { data } = useSite();
  const text = useText();
  return (
    <MotionConfig reducedMotion="user">
      <Header active={page} />
      <motion.main id="main" {...pageEntrance}>
        {page === "home" && (
          <>
            <Hero />
            <SolutionsStrip />
            <CatalogIntro />
            <Services />
            <About />
            <Process />
            <ContactCTA />
          </>
        )}
        {page === "nosotros" && (
          <>
            <PageHeading page="nosotros" />
            <About full />
            <Process />
            <ContactCTA />
          </>
        )}
        {page === "productos" && (
          <>
            <Catalog category={category} mode={mode} />
            <ContactCTA />
          </>
        )}
        {page === "servicios" && (
          <>
            <PageHeading page="servicios" />
            <Services full />
            <Process />
            <ContactCTA />
          </>
        )}
        {page === "contacto" && <Contact />}
      </motion.main>
      <Footer />
      <motion.a
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16, delay: 1.1 }}
        className="floating-whatsapp"
        href={whatsappLink(data.contact.whatsapp)}
        target="_blank"
        rel="noreferrer"
        aria-label="Consultar con Maquirent por WhatsApp"
      >
        <MessageCircle size={25} />
        <span>{text("floating.whatsapp")}</span>
      </motion.a>
    </MotionConfig>
  );
}
