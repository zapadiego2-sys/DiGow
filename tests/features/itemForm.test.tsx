import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createTestServices, NEW_STANDARD_QUOTE, renderApp, USER_IDS } from './helpers';

// jsdom no dibuja imágenes: cada archivo se convierte en una data URL con su nombre.
vi.mock('@/shared/lib/image', () => ({
  imageFileToDataUrl: (file: File) => Promise.resolve(`data:image/png;base64,${file.name}`),
}));

const as = (userId: string) => createTestServices({}, { userId });
type User = ReturnType<typeof userEvent.setup>;

async function chooseProduct(user: User, index: number, product: string) {
  await user.click(screen.getAllByRole('combobox', { name: 'Producto del catálogo' })[index]!);
  await user.click(await screen.findByRole('option', { name: product }));
}

async function startQuote(user: User, userId: string) {
  const services = as(userId);
  const result = renderApp(NEW_STANDARD_QUOTE, services);
  await user.type(await screen.findByRole('textbox', { name: 'Cliente' }), 'ACME');
  return { ...result, services };
}

async function create(user: User, router: { state: { location: { pathname: string } } }) {
  const summary = screen.getByRole('region', { name: 'Resumen' });
  await user.click(within(summary).getByRole('button', { name: 'Crear cotización' }));
  await waitFor(() => expect(router.state.location.pathname).not.toContain('nueva'));
  return router.state.location.pathname.split('/').at(-1)!;
}

const image = (name: string) => new File(['x'], name, { type: 'image/png' });

describe('formulario del cotizador', () => {
  it('elige el producto sin selector de tipo: el tipo viene del catálogo', async () => {
    const user = userEvent.setup();
    await startQuote(user, USER_IDS.advisor);
    await user.click(screen.getAllByRole('button', { name: 'Agregar ítem' })[0]!);
    await chooseProduct(user, 0, 'Aviso impreso');
    expect(screen.queryByRole('combobox', { name: 'Tipo de producto' })).not.toBeInTheDocument();
    expect(screen.getByText('Producto externo')).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Escribirlo a mano' })).not.toBeInTheDocument();
  });

  it('un producto sin medidas se guarda sin dimensiones ni ceros', async () => {
    const user = userEvent.setup();
    const { services, router } = await startQuote(user, USER_IDS.advisor);
    await user.click(screen.getAllByRole('button', { name: 'Agregar ítem' })[0]!);
    expect(await screen.findByRole('textbox', { name: 'Ancho (cm)' })).toBeInTheDocument();
    await chooseProduct(user, 0, 'Portafolletos');
    expect(screen.queryByRole('textbox', { name: 'Ancho (cm)' })).not.toBeInTheDocument();
    expect(screen.getByText('Este producto no requiere medidas.')).toBeInTheDocument();

    const id = await create(user, router);
    const [item] = (await services.quoteReader.get(id)).items;
    expect(item).toMatchObject({
      catalogItemId: 'cat-portafolletos',
      kind: 'external',
      width: null,
      height: null,
      depth: null,
    });
  });

  it('cada ítem conserva sus fotos al reabrir la cotización', async () => {
    const user = userEvent.setup();
    const { services, router } = await startQuote(user, USER_IDS.advisor);
    const addItem = () => user.click(screen.getAllByRole('button', { name: 'Agregar ítem' })[0]!);
    await addItem();
    await chooseProduct(user, 0, 'Carrito');
    await addItem();
    await chooseProduct(user, 1, 'Portafolletos');
    await user.upload(screen.getByLabelText('Elegir fotos de Carrito'), [
      image('frente.png'),
      image('lado.png'),
    ]);
    await user.upload(screen.getByLabelText('Elegir fotos de Portafolletos'), image('pieza.png'));
    expect(await screen.findByRole('img', { name: 'Carrito, foto 2' })).toBeInTheDocument();

    const id = await create(user, router);
    const saved = await services.quoteReader.get(id);
    expect(saved.items.map((item) => item.photos)).toEqual([
      ['data:image/png;base64,frente.png', 'data:image/png;base64,lado.png'],
      ['data:image/png;base64,pieza.png'],
    ]);

    renderApp(`/cotizaciones/${id}`, services);
    const fotosCarrito = await screen.findAllByRole('region', { name: 'Fotos de Carrito' });
    const carrito = fotosCarrito.at(-1)!;
    expect(within(carrito).getAllByRole('img')).toHaveLength(2);
    const fotosPortafolletos = screen.getAllByRole('region', { name: 'Fotos de Portafolletos' });
    const portafolletos = fotosPortafolletos.at(-1)!;
    expect(within(portafolletos).getByRole('img')).toHaveAttribute(
      'src',
      'data:image/png;base64,pieza.png',
    );
  });

  it('se puede quitar una foto', async () => {
    const user = userEvent.setup();
    await startQuote(user, USER_IDS.advisor);
    await user.click(screen.getAllByRole('button', { name: 'Agregar ítem' })[0]!);
    await chooseProduct(user, 0, 'Carrito');
    await user.upload(screen.getByLabelText('Elegir fotos de Carrito'), image('frente.png'));
    await user.click(await screen.findByRole('button', { name: 'Quitar la foto 1 de Carrito' }));
    expect(screen.queryByRole('img', { name: 'Carrito, foto 1' })).not.toBeInTheDocument();
    expect(screen.getByText('Sin fotos.')).toBeInTheDocument();
  });
});

describe('catálogo', () => {
  it('el administrador ve y configura las medidas de cada producto', async () => {
    const user = userEvent.setup();
    const services = as(USER_IDS.admin);
    renderApp('/admin/catalogo', services);
    // La tabla se dibuja para PC y para celular: basta con la fila de la tabla.
    const names = await screen.findAllByText('Portafolletos');
    const row = names.map((name) => name.closest('tr')).find(Boolean)!;
    expect(within(row).getByText('No requiere')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: 'Editar Aviso impreso' })[0]!);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('checkbox', { name: 'Profundidad' }));
    await user.click(within(dialog).getByRole('button', { name: 'Guardar producto' }));
    await waitFor(async () => {
      const aviso = (await services.productCatalog.listItems()).find((p) => p.id === 'cat-aviso');
      expect(aviso?.measures).toEqual({ width: true, height: true, depth: false });
    });
  });
});
