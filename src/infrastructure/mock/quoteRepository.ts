import { can, type Session } from '@/domain/access';
import { classifyFromCatalog, type CatalogItem } from '@/domain/catalog';
import { RepositoryError } from '@/domain/errors';
import type { QuoteReader, QuoteWriter } from '@/domain/ports';
import {
  matchesQuoteFilter,
  toDuplicateDraft,
  type Quote,
  type QuoteDraft,
  type QuoteFilter,
} from '@/domain/quote';
import { mergeRestrictedEdit, restrictedDraft } from '@/domain/quoteAccess';
import { createId } from '@/shared/lib/id';
import { simulate, type MockBehavior } from './behavior';
import type { VersionedCollection } from './storage';

/**
 * Lo que un servidor revisaría en cada petición. Sin backend corre en el navegador y no es
 * seguridad real, pero deja el contrato listo: la API debe aplicar las mismas reglas.
 */
export interface QuoteWriteGuard {
  /** Quien hace la petición; null en las pruebas del contrato, que no inician sesión. */
  session(): Session | null;
  catalogItems(): CatalogItem[];
}

export class MockQuoteRepository implements QuoteReader, QuoteWriter {
  private readonly quotes: VersionedCollection<Quote>;
  private readonly behavior: MockBehavior;
  private readonly guard: QuoteWriteGuard;

  constructor(quotes: VersionedCollection<Quote>, behavior: MockBehavior, guard: QuoteWriteGuard) {
    this.quotes = quotes;
    this.behavior = behavior;
    this.guard = guard;
  }

  list(filter: QuoteFilter = {}): Promise<Quote[]> {
    return simulate(this.behavior, () =>
      this.quotes
        .read()
        .filter((quote) => matchesQuoteFilter(quote, filter))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    );
  }

  get(id: string): Promise<Quote> {
    return simulate(this.behavior, () => this.find(id));
  }

  create(draft: QuoteDraft): Promise<Quote> {
    return simulate(this.behavior, () => {
      const classified = this.classify(draft);
      return this.insert(this.withoutCosting() ? restrictedDraft(classified) : classified);
    });
  }

  update(quote: Quote): Promise<Quote> {
    return simulate(this.behavior, () => {
      const stored = this.find(quote.id);
      const classified = this.classify(quote);
      const allowed = this.withoutCosting() ? mergeRestrictedEdit(stored, classified) : classified;
      const updated = { ...allowed, updatedAt: new Date().toISOString() };
      this.quotes.write(this.quotes.read().map((q) => (q.id === quote.id ? updated : q)));
      return updated;
    });
  }

  duplicate(id: string): Promise<Quote> {
    return simulate(this.behavior, () => this.insert(toDuplicateDraft(this.find(id))));
  }

  /** El tipo y las medidas exigidas de cada ítem salen del catálogo, no del formulario. */
  private classify<T extends Pick<Quote, 'items'>>(quote: T): T {
    const catalog = this.guard.catalogItems();
    return { ...quote, items: quote.items.map((item) => classifyFromCatalog(item, catalog)) };
  }

  /** Sin el permiso de costos no se guardan precios, costos ni notas internas. */
  private withoutCosting(): boolean {
    const session = this.guard.session();
    return session !== null && !can(session, 'quotes.costing');
  }

  private find(id: string): Quote {
    const quote = this.quotes.read().find((q) => q.id === id);
    if (!quote) throw new RepositoryError('not-found');
    return quote;
  }

  private insert(draft: QuoteDraft): Quote {
    const now = new Date().toISOString();
    const quote: Quote = { ...draft, id: createId(), createdAt: now, updatedAt: now };
    this.quotes.write([quote, ...this.quotes.read()]);
    return quote;
  }
}
