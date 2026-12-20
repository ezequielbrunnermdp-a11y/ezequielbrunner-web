// Recorrido básico del sitio público y del panel sin configurar.
import { expect, test, type Page } from '@playwright/test';

/** errores de la consola del navegador durante la prueba (deben ser cero) */
function vigilarErrores(page: Page) {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => {
    // En las versiones de prueba, Netlify agrega su barra de comentarios (un marco de
    // app.netlify.com) y la política de seguridad del sitio la bloquea. En el dominio no existe.
    if (m.type() === 'error' && !m.text().includes('app.netlify.com')) errores.push(m.text());
  });
  return errores;
}

const jsonLd = async (page: Page) =>
  (await page.locator('script[type="application/ld+json"]').allTextContents()).flatMap((t) => {
    const d = JSON.parse(t);
    return d['@graph'] ?? [d];
  });

test('inicio: nombre, frase, navegación y últimas notas', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(/Ezequiel\s+Brunner/i);
  await expect(page.getByText('Inteligencia artificial, gestión y pensamiento jurídico.').first()).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Secciones' }).first()).toBeAttached();
  await page.mouse.wheel(0, 2400);
  await expect(page.locator('a[href^="/novedades-ia/"]').first()).toBeAttached();
  expect(errores).toEqual([]);
});

test('menos movimiento: la portada queda quieta', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('.portada')).toHaveClass(/portada--quieta/);
  await ctx.close();
});

test('sobre mí: biografía real y datos de la persona para buscadores', async ({ page }) => {
  const errores = vigilarErrores(page);
  await page.goto('/sobre-mi');
  await expect(page.locator('h1')).toHaveText('Ezequiel Brunner');
  await expect(page.getByText(/Estudiante de Abogacía/).first()).toBeVisible();
  const persona = (await jsonLd(page)).find((n) => n['@type'] === 'Person');
  expect(persona?.name).toBe('Ezequiel Brunner');
  expect(errores).toEqual([]);
});

test('novedades: la búsqueda filtra y se puede volver a ver todo', async ({ page }) => {
  await page.goto('/novedades-ia');
  const notas = page.locator('main a[href^="/novedades-ia/"]:not([href*="/categoria/"])');
  const total = await notas.count();
  expect(total).toBeGreaterThan(0);
  await page.locator('#buscar-notas').fill('caja negra');
  await expect(page.locator('.tipos__resultado')).toHaveText(/\d+ resultados?/);
  await page.locator('#buscar-notas').fill('xqzw palabra que no existe');
  await expect(page.getByText(/Sin resultados para/)).toBeVisible();
  await page.getByRole('button', { name: 'Ver todas' }).click();
  await expect(page.locator('#buscar-notas')).toHaveValue('');
});

test('nota: título, enlace al original, imagen para compartir y datos estructurados', async ({ page, request }) => {
  const errores = vigilarErrores(page);
  await page.goto('/novedades-ia/la-caja-negra-de-la-ia');
  await expect(page.locator('h1')).toHaveText('La caja negra de la IA');
  const original = page.getByRole('link', { name: /Leer en El Periódico/ });
  await expect(original).toHaveAttribute('href', /^https:\/\//);
  await expect(original).toHaveAttribute('target', '_blank');

  const imagen = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(imagen).toMatch(/\/novedades-ia\/la-caja-negra-de-la-ia\/imagen\.png$/);
  const respuesta = await request.get(new URL(imagen!).pathname);
  expect(respuesta.status()).toBe(200);
  expect(respuesta.headers()['content-type']).toBe('image/png');

  const nodos = await jsonLd(page);
  expect(nodos.some((n) => n['@type'] === 'OpinionNewsArticle' && n.headline === 'La caja negra de la IA')).toBe(true);
  expect(nodos.some((n) => n['@type'] === 'BreadcrumbList')).toBe(true);
  expect(errores).toEqual([]);
});

test('direcciones del sitio anterior y página inexistente', async ({ request }) => {
  const viejo = await request.get('/gastronomia', { maxRedirects: 0 });
  expect(viejo.status()).toBe(308);
  // localmente la dirección llega relativa; en Netlify, completa
  expect(viejo.headers().location).toMatch(/^(https:\/\/[^/]+)?\/sobre-mi#gastronomia$/);
  const inexistente = await request.get('/no-existe-esta-pagina');
  expect(inexistente.status()).toBe(404);
});

test('panel sin base de datos: lo dice, sin simular nada', async ({ page }) => {
  const respuesta = await page.goto('/admin');
  // con Supabase configurado, /admin lleva a «Entrar»; sin configurar, avisa
  if (page.url().includes('/admin/entrar')) {
    await expect(page.locator('h1')).toHaveText('Entrar');
  } else {
    expect(respuesta?.status()).toBe(200);
    await expect(page.getByRole('heading', { name: /falta conectarlo a la base de datos/ })).toBeVisible();
  }
  expect(respuesta?.headers()['x-robots-tag']).toContain('noindex');
});

test('celular: barra de secciones abajo', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo en celular');
  await page.goto('/sobre-mi');
  const barra = page.locator('nav.pestanas');
  await expect(barra).toBeVisible();
  await expect(barra.getByRole('link')).toHaveCount(3);
});
