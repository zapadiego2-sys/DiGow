import { productKinds, type ProductKind } from '@/domain/catalog';
import type { ItemMeasures } from '@/domain/template';

const KIND_LABELS: Record<ProductKind, string> = {
  internal: 'Producto interno',
  external: 'Producto externo',
  hybrid: 'Producto híbrido',
};

export const PRODUCT_KIND_OPTIONS = productKinds.map((value) => ({
  value,
  label: KIND_LABELS[value],
}));

export function productKindLabel(kind: ProductKind | null): string {
  return kind ? KIND_LABELS[kind] : 'Sin clasificar';
}

const MEASURE_LABELS: Record<keyof ItemMeasures, string> = {
  width: 'ancho',
  height: 'alto',
  depth: 'profundidad',
};

/** "Ancho, alto y profundidad", "Ancho" o "No requiere". */
export function measuresLabel(measures: ItemMeasures): string {
  const names = (Object.keys(MEASURE_LABELS) as (keyof ItemMeasures)[])
    .filter((key) => measures[key])
    .map((key) => MEASURE_LABELS[key]);
  if (names.length === 0) return 'No requiere';
  const text =
    names.length === 1 ? names[0]! : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
