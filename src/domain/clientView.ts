import { itemLineTotal, quoteTotals, type Quote } from './quote';
import type { CustomFieldValue, TemplateFieldType } from './template';
import type { LengthUnit } from './units';

/** Campo de la plantilla que el super admin marcó como visible para el cliente. */
export interface ClientProjectField {
  label: string;
  type: TemplateFieldType;
  value: CustomFieldValue;
}

export interface ClientQuoteItem {
  id: string;
  product: string;
  description: string;
  /** La primera foto del ítem; las demás son de trabajo interno. */
  photoUrl: string | null;
  width: number | null;
  height: number | null;
  depth: number | null;
  quantity: number | null;
  unitPrice: number | null;
  lineTotal: number;
}

/** Lo único que recibe la vista para el cliente. No contiene costos, factores, utilidad ni notas. */
export interface ClientQuoteView {
  client: string;
  contact: string;
  date: string;
  project: string;
  projectFields: ClientProjectField[];
  managerName: string;
  managerRole: string;
  items: ClientQuoteItem[];
  measureUnit: LengthUnit;
  subtotal: number;
  vatRate: number;
  vat: number;
  total: number;
  conditions: string[];
  paymentTerms: string;
  validity: string;
  deliveryTime: string;
}

/** Copia campo por campo: un campo interno nuevo no puede filtrarse por omisión. */
export function toClientQuoteView(quote: Quote): ClientQuoteView {
  const { subtotal, vat, total } = quoteTotals(quote);
  return {
    client: quote.client,
    contact: quote.contact,
    date: quote.date,
    project: quote.project,
    projectFields: quote.customFields
      .filter((field) => field.showToClient)
      .map((field) => ({ label: field.label, type: field.type, value: field.value })),
    managerName: quote.managerName,
    managerRole: quote.managerRole,
    items: quote.items.map((item) => ({
      id: item.id,
      product: item.product,
      description: item.description,
      photoUrl: item.photos[0] ?? null,
      width: item.width,
      height: item.height,
      depth: item.depth,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: itemLineTotal(item),
    })),
    measureUnit: quote.measureUnit,
    subtotal,
    vatRate: quote.vatRate,
    vat,
    total,
    conditions: [...quote.conditions],
    paymentTerms: quote.paymentTerms,
    validity: quote.validity,
    deliveryTime: quote.deliveryTime,
  };
}
