export const categories = [
  {
    id: "maquinaria-pesada",
    name: "Maquinaria pesada",
    description: "La fuerza que necesita tu proyecto.",
    image: "/images/excavadoras.jpg",
  },
  {
    id: "camiones-de-volteo",
    name: "Camiones de volteo",
    description: "Capacidad para mover tu obra.",
    image: "/images/volteo.jpg",
  },
  {
    id: "llantas-de-trabajo",
    name: "Llantas · Llantra",
    description: "Llantas nuevas para tu trabajo diario.",
    image: "/images/llantra/aw002-render.png",
  },
];
export type Category = {
  id: string;
  name: string;
  description: string;
  image: string;
};
export type Product = {
  id: string;
  name: string;
  category: string;
  image: string;
  description: string;
  active: boolean;
  featured: boolean;
  tire?: {
    brand: string;
    model: string;
    size: string;
    loadIndex: string;
    plyRating: number;
    usage: string;
    originalImage: string;
    offerImage: string;
    construction?: string;
    loadCapacitySingleKg?: number;
    loadCapacityDualKg?: number;
    speedIndex?: string;
    speedLimitKmh?: number;
    treadDepthMm?: string;
    applications?: string;
    pricing: { quantity: number; unitPrice: number; from: boolean }[];
  };
};
export type Location = {
  id: string;
  name: string;
  address: string;
  map: string;
  embed?: string;
};
export type SiteData = {
  home: {
    eyebrow: string;
    title: string;
    accent: string;
    description: string;
    image: string;
  };
  contact: {
    phone: string;
    whatsapp: string;
    email: string;
    logo: string;
    facebook: string;
    instagram: string;
    hours: string;
    locations: Location[];
  };
  products: Product[];
  categories: Category[];
  llantra: {
    logo: string;
    phone: string;
    whatsapp: string;
    headline: string;
    description: string;
    priceNote: string;
  };
};
export const initialData: SiteData = {
  categories,
  llantra: {
    logo: "/images/llantra/logo-llantra.png",
    phone: "+502 5849-8830",
    whatsapp: "50258498830",
    headline: "TU TRABAJO SIGUE. TUS LLANTAS TAMBIÉN.",
    description: "Llantas de trabajo para transporte comercial. Conoce Llantra, la línea de venta de llantas de Maquirent, y encuentra una opción para seguir tu camino.",
    priceNote: "Precios por llanta con IVA incluido según la pieza proporcionada. Confirma disponibilidad, medida y vigencia de la oferta con Llantra.",
  },
  home: {
    eyebrow: "MAQUINARIA Y TRANSPORTE EN GUATEMALA",
    title: "LA FUERZA DETRÁS",
    accent: "DE TU PROYECTO.",
    description:
      "Maquinaria pesada, camiones y soluciones de transporte. En Maquirent ponemos tu obra en movimiento.",
    image: "/images/hero.jpg",
  },
  contact: {
    phone: "+502 4820-2303",
    whatsapp: "50248202303",
    email: "maquirent.info@gmail.com",
    logo: "/images/logo.png",
    facebook: "https://www.facebook.com/profile.php?id=61552606162261",
    instagram: "https://www.instagram.com/maquirentguatemala/",
    hours: "Lun–Vie: 7:00–17:00 · Sáb–Dom: 7:00–12:00",
    locations: [
      {
        id: "petapa",
        name: "San Miguel Petapa",
        address:
          "23 calle 16-01, Villa Hermosa 1, zona 7, San Miguel Petapa, Guatemala.",
        map: "https://www.google.com/maps/place/Constructora+Maquirent/@14.5281239,-90.5550292,16z/data=!4m6!3m5!1s0x8589a75ad5a1e223:0x886c8213a30de5ae!8m2!3d14.5281239!4d-90.5550292!16s%2Fg%2F11ybc_shjp",
        embed: "https://www.google.com/maps?q=14.5281239,-90.5550292&output=embed",
      },
    ],
  },
  products: [
    {
      id: "aulice-aw002",
      name: "AULICE AW002",
      category: "llantas-de-trabajo",
      image: "/images/llantra/aw002-render.png",
      description: "Llanta radial sin cámara 11R22.5 para uso comercial. Índice de carga 149/146 y clasificación 18PR. Precios por cantidad con IVA incluido.",
      active: true,
      featured: true,
      tire: {
        brand: "AULICE",
        model: "AW002",
        size: "11R22.5",
        loadIndex: "149/146",
        plyRating: 18,
        usage: "Mixto / eje de tracción y direccional",
        originalImage: "/images/llantra/aw002-original.jpg",
        offerImage: "/images/llantra/oferta-aw002.png",
        construction: "Radial, tubeless (sin cámara)",
        loadCapacitySingleKg: 3250,
        loadCapacityDualKg: 3000,
        speedIndex: "K (según lote)",
        speedLimitKmh: 110,
        treadDepthMm: "14.5–15",
        applications: "Camiones de volteo, camiones de carga, tráiler y buses",
        pricing: [
          { quantity: 2, unitPrice: 1426, from: false },
          { quantity: 4, unitPrice: 1399, from: false },
          { quantity: 6, unitPrice: 1345, from: true },
        ],
      },
    },
    {
      id: "excavadora",
      name: "Excavadora",
      category: "maquinaria-pesada",
      image: "/images/hyundai.jpg",
      description:
        "Equipo para excavación y movimiento de tierra. Consulta el modelo y las condiciones para tu proyecto.",
      active: true,
      featured: true,
    },
    {
      id: "cargador-frontal",
      name: "Cargador frontal",
      category: "maquinaria-pesada",
      image: "/images/cargador.jpg",
      description:
        "Carga y manejo de materiales en obra. Consulta las opciones de equipo y disponibilidad.",
      active: true,
      featured: true,
    },
    {
      id: "camion-volteo",
      name: "Camión de volteo",
      category: "camiones-de-volteo",
      image: "/images/volteo.jpg",
      description:
        "Transporte de materiales para tu proyecto. Coordinamos los detalles según la ruta y la carga.",
      active: true,
      featured: true,
    },
    {
      id: "miniexcavadora",
      name: "Miniexcavadora",
      category: "maquinaria-pesada",
      image: "/images/mini.jpg",
      description:
        "Una alternativa para trabajos de excavación en espacios reducidos. Consulta sus características.",
      active: true,
      featured: false,
    },
  ],
};
export const services = [
  {
    id: "maquinaria-en-renta",
    number: "01",
    title: "Maquinaria en renta",
    description:
      "El equipo adecuado para cada etapa de tu obra. Cuéntanos qué necesitas y revisemos las opciones de renta.",
    image: "/images/excavadora.jpg",
    tag: "FUERZA PARA CONSTRUIR",
  },
  {
    id: "traslados",
    number: "02",
    title: "Traslado de maquinaria",
    description:
      "Coordinación de traslados en lowboy. Comparte el origen, el destino y los detalles del equipo a transportar.",
    image: "/images/lowboy.jpg",
    tag: "TU EQUIPO EN MOVIMIENTO",
  },
  {
    id: "traslado-de-materiales",
    number: "03",
    title: "Traslado de materiales",
    description:
      "Soluciones de transporte para el movimiento de materiales. Consultemos la ruta, el volumen y tu fecha de trabajo.",
    image: "/images/flota.jpg",
    tag: "CONECTAMOS TU OBRA",
  },
];
