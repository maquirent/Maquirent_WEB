import type { Product, SiteData } from "./data";

export type MachineryMode = "renta" | "venta";
export type Machinery = {
  mode: MachineryMode;
  brand: string;
  model: string;
  type: string;
  year?: number;
  specifications: { label: string; value: string }[];
};

// Fichas proporcionadas por Maquirent. Las retroexcavadoras usan los datos
// del catálogo actualizado y las fotografías entregadas por separado.
export const machineryProducts: Product[] = [
  {
    id: "excavadora",
    name: "HYUNDAI R225L VS",
    category: "maquinaria-pesada",
    image: "/images/maquinaria/hyundai-r225l-vs.jpg",
    description: "Excavadora sobre orugas para excavación y movimiento de tierra. Motor Cummins QSB7 de 167 HP y peso operativo de 22,570 kg. Consulta disponibilidad y condiciones de renta para tu obra.",
    active: true,
    featured: true,
    machinery: {
      mode: "renta", brand: "HYUNDAI", model: "R225L VS", type: "Excavadora sobre orugas",
      specifications: [
        { label: "Motor", value: "Cummins QSB7" },
        { label: "Potencia del motor", value: "125 kW (167 HP) a 1,900 rpm" },
        { label: "Peso operativo", value: "22,570 kg" },
        { label: "Velocidad de desplazamiento", value: "5.5 / 3.4 km/h" },
        { label: "Altura máxima de excavación", value: "9,600 / 12,550 mm" },
        { label: "Profundidad máxima de excavación", value: "6,730 / 11,750 mm" },
        { label: "Longitud total", value: "9,550 mm" },
        { label: "Altura total", value: "3,080 mm" },
      ],
    },
  },
  {
    id: "cargador-frontal",
    name: "HYUNDAI HL665VL",
    category: "maquinaria-pesada",
    image: "/images/maquinaria/hyundai-hl665vl.jpg",
    description: "Cargador frontal para carga y manejo de materiales. Potencia de 217 HP, capacidad de levantamiento de 5,000 kg y cucharón frontal de 3.0 m³. Consulta disponibilidad y condiciones de renta.",
    active: true,
    featured: true,
    machinery: {
      mode: "renta", brand: "HYUNDAI", model: "HL665VL", type: "Cargador frontal",
      specifications: [
        { label: "Motor", value: "Weichai WD10G220E23, Tier II" },
        { label: "Número de cilindros", value: "6 cilindros en línea" },
        { label: "Potencia del motor", value: "217 HP a 2,000 rpm" },
        { label: "Peso operativo", value: "17,000 kg" },
        { label: "Capacidad de levantamiento", value: "5,000 kg" },
        { label: "Sistema hidráulico", value: "Bombas en tándem de engranajes" },
        { label: "Caudal de bomba hidráulica", value: "104.9 ml/rev (según ficha)" },
        { label: "Capacidad del cucharón frontal", value: "3.0 m³" },
        { label: "Altura máxima", value: "4,150 mm (4.15 m)" },
      ],
    },
  },
  ...([
    { id: "sinomach-638w-t", brand: "SINOMACH", model: "638W-T", weight: "8.2 toneladas" },
    { id: "shanmon-388t", brand: "SHANMON", model: "388T", weight: "8.6 toneladas" },
  ]).map(({ id, brand, model, weight }): Product => ({
    id, name: `${brand} ${model}`, category: "maquinaria-pesada",
    image: `/images/maquinaria/${id}.jpg`,
    description: `Retroexcavadora año 2026 con motor Cummins diésel de 3.9 L y peso operativo de ${weight}. Cucharón delantero de 1.0 m³ y trasero de 0.3 m³. Consulta precio y disponibilidad de venta.`,
    active: true, featured: true,
    machinery: {
      mode: "venta", brand, model, type: "Retroexcavadora", year: 2026,
      specifications: [
        { label: "Año", value: "2026" },
        { label: "Peso operativo", value: weight },
        { label: "Combustible", value: "Diésel" },
        { label: "Motor", value: "Cummins" },
        { label: "Configuración", value: "2 puertas / 1 asiento" },
        { label: "Cilindraje", value: "3.9 L" },
        { label: "Capacidad de cucharón delantero", value: "1.0 m³" },
        { label: "Capacidad de cucharón trasero", value: "0.3 m³" },
      ],
    },
  })),
];

// Compatibilidad con documentos del CMS anteriores a estas fichas. La
// actualización ocurre en la lectura; no escribe ni reinicializa la base.
// Una vez guardada la versión, se respetan las ediciones y bajas del catálogo.
export function withMachineryCatalog(data: SiteData): SiteData {
  if ((data.catalogVersion ?? 0) >= 1) return data;
  const matched = new Set<string>();
  const products = data.products.map((product) => {
    // Un equipo creado a mano desde el panel tiene otro id: se reconoce por el modelo.
    const sheet = machineryProducts.find((item) => item.machinery && product.name.toUpperCase().includes(item.machinery.model))
      ?? machineryProducts.find((item) => item.id === product.id);
    if (!sheet || product.machinery) return product;
    matched.add(sheet.id);
    // Una fotografía subida desde el panel indica que la empresa ya editó este
    // equipo: se conservan su nombre, foto y descripción, y solo se suma la ficha.
    const edited = !product.image.startsWith("/images/");
    return edited
      ? { ...product, machinery: sheet.machinery }
      : { ...product, ...sheet, id: product.id, active: product.active, featured: product.featured };
  });
  return {
    ...data,
    catalogVersion: 1,
    // El RPC público omite los productos inactivos. No reintroducir las
    // antiguas fichas de renta cuando falten por baja u ocultamiento.
    products: [...products, ...machineryProducts.filter((product) => product.machinery?.mode === "venta" && !matched.has(product.id) && !data.products.some((item) => item.id === product.id))],
  };
}
