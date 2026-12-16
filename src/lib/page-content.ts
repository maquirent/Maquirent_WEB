import type { SiteData } from "./data";

// Registro de los textos e imágenes editables de cada página. El panel genera
// sus formularios desde aquí y la validación usa los mismos límites: para
// volver editable un texto nuevo basta con agregar un campo y leerlo con
// `text("clave")` en el componente.
export type FieldKind = "line" | "text" | "title" | "image";
export type ContentField = {
  key: string;
  label: string;
  kind: FieldKind;
  max: number;
  value: string;
  /** Si se deja vacío, el elemento se oculta en el sitio. */
  optional?: boolean;
  /** El valor vive en otra parte del documento (por ejemplo `home.title`). */
  bind?: readonly ["home" | "llantra", string];
};
export type ContentSection = { id: string; title: string; hint?: string; fields: ContentField[] };
export type ContentPage = { id: string; name: string; path: string; description: string; sections: ContentSection[] };
export type ContentOverrides = Record<string, string>;

type Options = Pick<ContentField, "optional" | "bind">;
const field = (kind: FieldKind, defaultMax: number) =>
  (key: string, label: string, value: string, max = defaultMax, options: Options = {}): ContentField =>
    ({ key, label, kind, max, value, ...options });
const line = field("line", 70);
const text = field("text", 300);
const title = field("title", 90);
const image = (key: string, label: string, value: string, options: Options = {}) => field("image", 1500)(key, label, value, 1500, options);

const heading = (page: string, label: string, headline: string, description: string): ContentSection => ({
  id: `${page}.heading`,
  title: "Encabezado de la página",
  fields: [
    line(`${page}.heading.label`, "Nombre de la página", label, 40),
    title(`${page}.heading.title`, "Título", headline),
    text(`${page}.heading.description`, "Descripción", description),
  ],
});

const service = (id: string, n: number, name: string, tag: string, description: string, photo: string): ContentSection => ({
  id: `services.${id}`,
  title: `Servicio ${n}`,
  hint: "También aparece en la página de inicio, el menú y el formulario de contacto.",
  fields: [
    image(`services.${id}.image`, "Fotografía", photo),
    line(`services.${id}.tag`, "Etiqueta", tag, 50, { optional: true }),
    line(`services.${id}.title`, "Nombre del servicio", name, 60),
    text(`services.${id}.description`, "Descripción", description),
    line(`services.${id}.link`, "Texto del enlace", id === "maquinaria-en-renta" ? "Ver maquinaria en renta" : "Consultar servicio", 40),
  ],
});

const step = (n: number, name: string, description: string) => [
  line(`process.${n}.title`, `Paso ${n}: título`, name, 60),
  text(`process.${n}.description`, `Paso ${n}: descripción`, description, 160),
];

export const contentPages: ContentPage[] = [
  {
    id: "inicio",
    name: "Inicio",
    path: "/",
    description: "Banner principal y secciones de la portada.",
    sections: [
      {
        id: "home.hero",
        title: "Banner principal",
        fields: [
          image("home.image", "Fotografía del banner", "/images/hero.jpg", { bind: ["home", "image"] }),
          line("home.eyebrow", "Texto superior", "MAQUINARIA Y TRANSPORTE EN GUATEMALA", 70, { bind: ["home", "eyebrow"] }),
          line("home.title", "Título principal", "LA FUERZA DETRÁS", 42, { bind: ["home", "title"] }),
          line("home.accent", "Frase destacada en amarillo", "DE TU PROYECTO.", 42, { bind: ["home", "accent"] }),
          text("home.description", "Descripción", "Maquinaria pesada, camiones y soluciones de transporte. En Maquirent ponemos tu obra en movimiento.", 220, { bind: ["home", "description"] }),
          line("home.hero.primary", "Botón principal", "Explorar catálogo", 30),
          line("home.hero.secondary", "Enlace secundario", "Conoce nuestros servicios", 40),
          line("home.hero.note", "Nota inferior", "Equipo, transporte y un mismo aliado.", 70, { optional: true }),
          line("home.hero.caption", "Frase de la esquina", "EN EL TERRENO. CONTIGO.", 40, { optional: true }),
        ],
      },
      {
        id: "home.strip",
        title: "Franja de accesos",
        fields: [
          line("home.strip.kicker", "Texto superior", "TODO EMPIEZA CON", 40),
          line("home.strip.title", "Título", "EL EQUIPO CORRECTO.", 40),
          line("home.strip.1.title", "Acceso 1: título", "Maquinaria pesada", 35),
          line("home.strip.1.text", "Acceso 1: texto", "Potencia para tu obra", 45),
          line("home.strip.2.title", "Acceso 2: título", "Camiones de volteo", 35),
          line("home.strip.2.text", "Acceso 2: texto", "Movemos tu proyecto", 45),
          line("home.strip.3.title", "Acceso 3: título", "Llantas de trabajo", 35),
          line("home.strip.3.text", "Acceso 3: texto", "Soporte para avanzar", 45),
        ],
      },
      {
        id: "home.catalog",
        title: "Nuestro catálogo",
        hint: "Las tres fotografías se cambian en Catálogo, dentro de «Apartados del catálogo».",
        fields: [
          line("home.catalog.eyebrow", "Texto superior", "NUESTRO CATÁLOGO", 50),
          title("home.catalog.title", "Título", "HECHOS PARA\nEL TRABAJO DURO."),
          text("home.catalog.description", "Descripción", "Encuentra la solución que tu proyecto necesita.\nNosotros te ayudamos a elegir.", 200),
          line("home.catalog.link", "Texto del enlace", "Ver todos los productos", 40),
        ],
      },
      {
        id: "home.services",
        title: "Servicios",
        hint: "Estos títulos también se usan en la página Servicios. Cada servicio se edita en esa página.",
        fields: [
          line("home.services.eyebrow", "Texto superior", "SOLUCIONES QUE AVANZAN CONTIGO", 50),
          title("home.services.title", "Título", "MÁS QUE EQUIPO.\nUN ALIADO EN TU OBRA."),
          text("home.services.description", "Descripción", "De la maquinaria al transporte, conectamos\nlo que necesitas para poner manos a la obra.", 200),
          line("home.services.link", "Texto del enlace", "Explorar servicios", 40),
        ],
      },
      {
        id: "process",
        title: "Cómo trabajamos",
        hint: "Se muestra en Inicio, Nosotros y Servicios.",
        fields: [
          line("process.eyebrow", "Texto superior", "ASÍ DE SENCILLO", 50),
          title("process.title", "Título", "DE TU IDEA\nAL SIGUIENTE PASO."),
          ...step(1, "Cuéntanos qué necesitas", "Equipo, ubicación y fecha de tu proyecto."),
          ...step(2, "Revisamos las opciones", "Definimos juntos los detalles de la solución."),
          ...step(3, "Coordinamos contigo", "Acordamos disponibilidad, condiciones y traslado."),
        ],
      },
      {
        id: "cta",
        title: "Franja amarilla final",
        hint: "Se muestra al final de Inicio, Nosotros, Productos y Servicios.",
        fields: [
          line("cta.kicker", "Texto superior", "EL SIGUIENTE GRAN PROYECTO ES EL TUYO.", 70),
          title("cta.title", "Título", "HAGAMOS QUE SUCEDA.", 70),
          line("cta.button", "Botón", "Hablemos de tu proyecto", 35),
        ],
      },
    ],
  },
  {
    id: "nosotros",
    name: "Nosotros",
    path: "/nosotros",
    description: "Presentación de la empresa y sus valores.",
    sections: [
      heading("nosotros", "Nosotros", "CONSTRUIMOS RELACIONES. MOVEMOS PROYECTOS.", "Conoce a Maquirent, tu aliado en maquinaria y transporte en Guatemala."),
      {
        id: "about",
        title: "Somos Maquirent",
        hint: "También aparece en la página de inicio.",
        fields: [
          image("about.image", "Fotografía", "/images/flota.jpg"),
          line("about.imageLabel", "Etiqueta de la fotografía", "NUESTRA FLOTA · GUATEMALA", 50, { optional: true }),
          line("about.badge", "Frase del recuadro amarillo", "CONSTRUIMOS CONFIANZA.", 40),
          line("about.eyebrow", "Texto superior", "SOMOS MAQUIRENT", 50),
          title("about.title", "Título", "EL RESPALDO QUE\nMUEVE TUS IDEAS."),
          text("about.paragraph1", "Primer párrafo", "Somos una empresa guatemalteca dedicada a la renta de maquinaria pesada y al transporte. Trabajamos junto a quienes construyen, transforman y hacen que los proyectos sucedan.", 600),
          text("about.paragraph2", "Segundo párrafo", "Desde la selección del equipo hasta la coordinación del traslado, buscamos que encuentres una solución acorde a las necesidades de tu obra.", 600, { optional: true }),
          line("about.value1", "Valor 1", "Compromiso en cada proyecto", 60),
          line("about.value2", "Valor 2", "Maquinaria para cada desafío", 60),
          line("about.value3", "Valor 3", "Equipo y transporte en un solo lugar", 60),
          line("about.homeButton", "Botón en Inicio", "Conoce Maquirent", 35),
          line("about.button", "Botón en Nosotros", "Conversemos de tu proyecto", 35),
        ],
      },
    ],
  },
  {
    id: "servicios",
    name: "Servicios",
    path: "/servicios",
    description: "Renta, traslados y movimiento de materiales.",
    sections: [
      heading("servicios", "Servicios", "CADA ETAPA, UNA SOLUCIÓN.", "Renta de maquinaria, traslado de equipos y movimiento de materiales para tu proyecto."),
      service("maquinaria-en-renta", 1, "Maquinaria en renta", "FUERZA PARA CONSTRUIR", "El equipo adecuado para cada etapa de tu obra. Cuéntanos qué necesitas y revisemos las opciones de renta.", "/images/excavadora.jpg"),
      service("traslados", 2, "Traslado de maquinaria", "TU EQUIPO EN MOVIMIENTO", "Coordinación de traslados en lowboy. Comparte el origen, el destino y los detalles del equipo a transportar.", "/images/lowboy.jpg"),
      service("traslado-de-materiales", 3, "Traslado de materiales", "CONECTAMOS TU OBRA", "Soluciones de transporte para el movimiento de materiales. Consultemos la ruta, el volumen y tu fecha de trabajo.", "/images/flota.jpg"),
    ],
  },
  {
    id: "productos",
    name: "Productos",
    path: "/productos",
    description: "Encabezados y mensajes del catálogo público.",
    sections: [
      heading("productos", "Productos", "EL EQUIPO PARA HACERLO POSIBLE.", "Encuentra maquinaria en renta y en venta, transporte y llantas de trabajo para tu proyecto."),
      { ...heading("renta", "Maquinaria en renta", "LA FUERZA QUE TU OBRA NECESITA.", "Conoce nuestras excavadoras y cargadores Hyundai. Revisa sus fichas y consulta las condiciones de renta."), title: "Encabezado de Maquinaria en renta" },
      { ...heading("venta", "Maquinaria en venta", "TU PRÓXIMA MÁQUINA ESTÁ AQUÍ.", "Retroexcavadoras SINOMACH y SHANMON. Conoce sus características y consulta precio y disponibilidad."), title: "Encabezado de Maquinaria en venta" },
      {
        id: "productos.help",
        title: "Mensajes del catálogo",
        hint: "Los equipos, fotografías y fichas técnicas se editan en Catálogo.",
        fields: [
          line("productos.availability", "Nota de disponibilidad", "Disponibilidad y condiciones bajo consulta", 70, { optional: true }),
          line("productos.help.title", "Asesoría: título", "¿No sabes qué equipo necesitas?", 70),
          text("productos.help.text", "Asesoría: texto", "Cuéntanos sobre tu obra. Te ayudamos a encontrar una opción.", 160),
          line("productos.help.button", "Asesoría: botón", "Recibir asesoría", 35),
          text("productos.detail.note", "Nota en la ficha del equipo", "Consulta modelo, ficha técnica y disponibilidad con un asesor.", 160),
        ],
      },
    ],
  },
  {
    id: "llantas",
    name: "Llantas · Llantra",
    path: "/llantas",
    description: "Página de venta de llantas Llantra.",
    sections: [
      {
        id: "llantas.hero",
        title: "Banner de Llantra",
        hint: "El logo, el teléfono y el WhatsApp se editan en Llantra. La fotografía de la llanta, en Catálogo.",
        fields: [
          line("llantas.hero.eyebrow", "Texto superior", "UNA EMPRESA DE MAQUIRENT", 50),
          title("llantas.headline", "Título principal", "TU TRABAJO SIGUE. TUS LLANTAS TAMBIÉN.", 100, { bind: ["llantra", "headline"] }),
          text("llantas.description", "Descripción", "Llantas de trabajo para transporte comercial. Conoce Llantra, la línea de venta de llantas de Maquirent, y encuentra una opción para seguir tu camino.", 500, { bind: ["llantra", "description"] }),
          line("llantas.hero.button", "Botón", "Conocer la llanta", 30),
          line("llantas.hero.note", "Nota inferior", "Llantas nuevas · Uso comercial · Guatemala", 70, { optional: true }),
          line("llantas.hero.topline", "Frase sobre la llanta", "EL TRABAJO EMPIEZA DESDE EL SUELO.", 60, { optional: true }),
        ],
      },
      {
        id: "llantas.catalog",
        title: "Ficha y cotización",
        fields: [
          line("llantas.catalog.eyebrow", "Texto superior", "ELIGE TU PRÓXIMO RECORRIDO", 50),
          title("llantas.catalog.title", "Título", "CONOCE CADA DETALLE.\nCOTIZA CON CONFIANZA."),
          text("llantas.catalog.description", "Descripción", "Información clara sobre tu llanta,\ny una cotización según lo que necesitas.", 200),
          text("llantas.catalog.note", "Nota de la ficha técnica", "Datos según la ficha proporcionada por Llantra. Confirma compatibilidad, lote y disponibilidad con un asesor.", 250, { optional: true }),
          line("llantas.quote.kicker", "Cotización: texto superior", "PRECIO SEGÚN CANTIDAD", 50),
          title("llantas.quote.title", "Cotización: título", "MÁS LLANTAS.\nMEJOR PRECIO.", 60),
          line("llantas.quote.button", "Cotización: botón", "Cotizar con Llantra", 35),
          text("llantas.priceNote", "Nota de precios", "Precios por llanta con IVA incluido según la pieza proporcionada. Confirma disponibilidad, medida y vigencia de la oferta con Llantra.", 300, { bind: ["llantra", "priceNote"] }),
        ],
      },
      {
        id: "llantas.contact",
        title: "Franja de contacto",
        fields: [
          line("llantas.contact.kicker", "Texto superior", "LLANTRA · UNA EMPRESA DE MAQUIRENT", 60),
          title("llantas.contact.title", "Título", "QUE NADA DETENGA\nTU SIGUIENTE RECORRIDO."),
          line("llantas.contact.button", "Botón", "Hablemos de tus llantas", 35),
        ],
      },
    ],
  },
  {
    id: "contacto",
    name: "Contacto",
    path: "/contacto",
    description: "Formulario, datos de atención y ubicaciones.",
    sections: [
      heading("contacto", "Contacto", "TU PRÓXIMO PROYECTO EMPIEZA AQUÍ.", "Cuéntanos qué necesitas. Encontremos juntos el equipo y la solución para tu obra."),
      {
        id: "contacto.info",
        title: "Datos y formulario",
        hint: "Teléfonos, correo, horario y direcciones se editan en Contacto y marca.",
        fields: [
          line("contacto.info.eyebrow", "Texto superior", "HABLEMOS", 50),
          title("contacto.info.title", "Título", "ESTAMOS PARA\nAYUDARTE A AVANZAR."),
          line("contacto.info.whatsapp", "Botón de WhatsApp", "Conversar por WhatsApp", 35),
          line("contacto.form.title", "Título del formulario", "Cuéntanos de tu proyecto", 60),
          text("contacto.form.text", "Texto del formulario", "Completa los detalles para preparar tu consulta.", 160),
          line("contacto.form.button", "Botón del formulario", "Enviar consulta", 35),
          text("contacto.form.success", "Mensaje al enviar", "Recibimos tu consulta. El equipo de Maquirent te contactará pronto.", 200),
        ],
      },
      {
        id: "contacto.map",
        title: "Ubicaciones",
        fields: [
          line("contacto.map.eyebrow", "Texto superior", "VEN A CONOCERNOS", 50),
          title("contacto.map.title", "Título", "ENCUÉNTRANOS.", 60),
          text("contacto.map.text", "Descripción", "Estamos en Guatemala, listos para conversar sobre el equipo y el transporte que necesita tu proyecto.", 200),
        ],
      },
    ],
  },
  {
    id: "general",
    name: "Menú y pie de página",
    path: "/",
    description: "Elementos que se repiten en todo el sitio.",
    sections: [
      {
        id: "header",
        title: "Barra superior y menú",
        fields: [
          line("header.tagline", "Texto de la barra superior", "Guatemala · Maquinaria y transporte en renta", 70),
          line("header.button", "Botón del menú", "Cotizar proyecto", 25),
          line("floating.whatsapp", "Texto del botón flotante", "¿En qué te ayudamos?", 40),
        ],
      },
      {
        id: "footer",
        title: "Pie de página",
        fields: [
          text("footer.tagline", "Frase de la empresa", "La fuerza detrás de tu proyecto.\nMaquinaria y transporte en Guatemala.", 160),
          line("footer.title", "Título de contacto", "Hablemos de tu proyecto", 50),
          line("footer.whatsapp", "Enlace de WhatsApp", "Escríbenos por WhatsApp", 40),
          line("footer.copyright", "Derechos reservados", "© 2026 Maquirent. Todos los derechos reservados.", 90),
        ],
      },
    ],
  },
  {
    id: "acceso",
    name: "Acceso de la empresa",
    path: "/login",
    description: "Pantalla de ingreso al panel.",
    sections: [
      {
        id: "login",
        title: "Pantalla de ingreso",
        fields: [
          image("login.image", "Fotografía", "/images/excavadoras.jpg"),
          line("login.kicker", "Texto superior", "MAQUIRENT / GUATEMALA", 50),
          line("login.title", "Título", "GRANDES PROYECTOS.", 42),
          line("login.accent", "Frase destacada en amarillo", "UN MISMO EQUIPO.", 42),
          text("login.description", "Descripción", "Tu empresa en movimiento.\nTu contenido, bajo control.", 160),
        ],
      },
    ],
  },
];

export const contentFields = new Map(
  contentPages.flatMap((page) => page.sections.flatMap((section) => section.fields)).map((item) => [item.key, item]),
);

type Source = Pick<SiteData, "home" | "llantra" | "content">;

export function readField(data: Source, item: ContentField): string {
  if (item.bind) return (data[item.bind[0]] as Record<string, string>)[item.bind[1]] ?? item.value;
  return data.content?.[item.key] ?? item.value;
}

/** Escribe un campo sin mutar. Solo se guardan los textos distintos al original. */
export function writeField(data: SiteData, item: ContentField, value: string): SiteData {
  if (item.bind) {
    const [group, key] = item.bind;
    return { ...data, [group]: { ...data[group], [key]: value } };
  }
  const content = { ...data.content };
  if (value === item.value) delete content[item.key];
  else content[item.key] = value;
  return { ...data, content };
}

export function contentText(data: Source, key: string): string {
  const item = contentFields.get(key);
  if (!item) throw new Error(`Texto sin registrar: ${key}`);
  const value = readField(data, item);
  return value.trim() || item.optional ? value : item.value;
}

export const serviceIds = ["maquinaria-en-renta", "traslados", "traslado-de-materiales"] as const;
export function siteServices(data: Source) {
  return serviceIds.map((id, index) => ({
    id,
    number: String(index + 1).padStart(2, "0"),
    title: contentText(data, `services.${id}.title`),
    description: contentText(data, `services.${id}.description`),
    image: contentText(data, `services.${id}.image`),
    tag: contentText(data, `services.${id}.tag`),
    link: contentText(data, `services.${id}.link`),
  }));
}
