// Tamaños de letra del sitio público. Cada regla del CSS declara su categoría
// con var(--type-*); aquí se calcula el valor de esas variables.
export const typeCategories = [
  { id: "titles", name: "Títulos", hint: "Encabezados grandes de cada página y sección.", sample: "LA FUERZA DETRÁS", max: 1.4 },
  { id: "subtitles", name: "Subtítulos", hint: "Nombres de productos, servicios, precios y tarjetas.", sample: "Maquinaria en renta", max: 1.5 },
  { id: "text", name: "Textos", hint: "Párrafos y descripciones.", sample: "Cuéntanos qué necesitas para tu obra.", max: 1.6 },
  { id: "labels", name: "Etiquetas", hint: "Textos cortos, notas y datos pequeños.", sample: "NUESTRO CATÁLOGO", max: 1.6 },
  { id: "ui", name: "Botones y menú", hint: "Menú, botones, filtros y formularios.", sample: "Cotizar proyecto", max: 1.4 },
] as const;

export type TypeCategory = (typeof typeCategories)[number]["id"];
/** Porcentajes enteros: 100 equivale al tamaño base del diseño. */
export type Typography = { general: number } & Record<TypeCategory, number>;

export const typographyLimits = { min: 80, max: 140, step: 5 } as const;
export const defaultTypography: Typography = { general: 100, titles: 100, subtitles: 100, text: 100, labels: 100, ui: 100 };
export const typographyPresets = [
  { name: "Compacto", general: 90 },
  { name: "Normal", general: 100 },
  { name: "Grande", general: 115 },
  { name: "Muy grande", general: 130 },
];

/** El tamaño general multiplica a cada categoría, con un tope para no romper el diseño. */
export function typeScale(typography: Typography, category: TypeCategory) {
  const max = typeCategories.find((item) => item.id === category)!.max;
  return Math.min(max, Math.max(0.8, (typography.general * typography[category]) / 10_000));
}

export function typographyVariables(typography: Typography = defaultTypography) {
  return Object.fromEntries(
    typeCategories.map(({ id }) => [`--type-${id}`, typeScale(typography, id).toFixed(3)]),
  ) as Record<`--type-${TypeCategory}`, string>;
}
