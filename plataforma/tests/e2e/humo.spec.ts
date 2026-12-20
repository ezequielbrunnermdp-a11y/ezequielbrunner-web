// Prueba de humo del sitio en un navegador real (escritorio y celular).
import { expect, test, type Page } from '@playwright/test';

const PAGINAS = ['/', '/publicaciones', '/experiencia', '/actualidad', '/trabaja-con-nosotros', '/privacidad'];

// La barra de las vistas previas de Netlify no es parte del sitio.
const ajeno = (texto: string) => /app\.netlify\.com|netlify-cdp|sentry/i.test(texto);

function vigilarErrores(page: Page) {
  const errores: string[] = [];
  page.on('pageerror', (e) => errores.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !ajeno(m.text() + (m.location().url ?? ''))) errores.push(m.text());
  });
  return errores;
}

for (const ruta of PAGINAS) {
  test(`${ruta} carga completa, sin errores ni desborde lateral`, async ({ page }) => {
    const errores = vigilarErrores(page);
    const respuesta = await page.goto(ruta);
    expect(respuesta?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('header .marca')).toBeVisible();
    await expect(page.locator('footer')).toContainText('Ezequiel Brunner');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(desborde).toBeLessThanOrEqual(0);
    expect(errores).toEqual([]);
  });
}

test('la portada presenta a la persona sin ofrecer servicios', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Ezequiel');
  await expect(page.locator('h1')).toContainText('Brunner');
  const texto = (await page.locator('main').innerText()).toLowerCase();
  for (const palabra of ['contratar', 'presupuesto', 'consultoría', 'asesoramiento legal', 'abogado especialista']) {
    expect(texto).not.toContain(palabra);
  }
});

test('una dirección inexistente muestra la página 404', async ({ page }) => {
  const respuesta = await page.goto('/no-existe-esta-pagina');
  expect(respuesta?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Esta página no existe.');
});

test('las direcciones del sitio anterior llevan a la sección nueva', async ({ request }) => {
  const casos: [string, string][] = [
    ['/novedades-ia', '/actualidad'],
    ['/novedades-ia/una-nota-vieja', '/publicaciones'],
    ['/gastronomia', '/experiencia'],
    ['/trayectoria.html', '/experiencia'],
    ['/inteligencia-artificial', '/publicaciones'],
    ['/og.png', '/opengraph-image.jpg'],
  ];
  for (const [desde, hacia] of casos) {
    const r = await request.get(desde, { maxRedirects: 0 });
    expect(r.status(), desde).toBe(308);
    // Netlify devuelve la dirección completa; el servidor local, solo la ruta
    expect(new URL(r.headers().location, 'http://x').pathname, desde).toBe(hacia);
  }
});

test('el filtro de publicaciones muestra solo el tipo elegido', async ({ page }) => {
  await page.goto('/publicaciones');
  const filas = page.locator('.obra');
  const todas = await filas.count();
  expect(todas).toBeGreaterThan(10);
  const prensa = page.locator('.filtro__opcion', { hasText: 'Prensa' });
  await prensa.click();
  await expect(prensa).toHaveAttribute('aria-pressed', 'true');
  const tipos = await page.locator('.obra__tipo').allTextContents();
  expect(tipos.length).toBeGreaterThan(0);
  expect(tipos.length).toBeLessThan(todas);
  expect(new Set(tipos.map((t) => t.trim()))).toEqual(new Set(['Prensa']));
  // cada publicación abre la fuente original en otra pestaña
  const enlace = page.locator('.obra__enlace').first();
  await expect(enlace).toHaveAttribute('target', '_blank');
  await expect(enlace).toHaveAttribute('href', /^https:\/\//);
});

test('cada establecimiento permite enviar el CV con el asunto armado', async ({ page }) => {
  await page.goto('/trabaja-con-nosotros');
  for (const nombre of ['Casino Central', 'Puerto de Mar del Plata', 'El Cóndor', 'Bendu Arena']) {
    const seccion = page.locator('section.local', { hasText: nombre }).first();
    await expect(seccion).toBeVisible();
    const href = await seccion.locator('a[href^="mailto:"]').first().getAttribute('href');
    expect(href).toMatch(/^mailto:rrhhmdpgastronomia@gmail\.com\?subject=/);
    expect(decodeURIComponent(href!)).toContain(nombre);
  }
});

test('el menú del celular abre, enlaza y se cierra con Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo en celular');
  await page.goto('/');
  const boton = page.locator('.boton-menu');
  await boton.click();
  await expect(boton).toHaveAttribute('aria-expanded', 'true');
  const menu = page.locator('#menu');
  await expect(menu.getByRole('link', { name: 'Actualidad IA' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(boton).toHaveAttribute('aria-expanded', 'false');
  await boton.click();
  await menu.getByRole('link', { name: 'Trabajá con nosotros' }).click();
  await expect(page).toHaveURL(/\/trabaja-con-nosotros$/);
  await expect(page.locator('h1')).toContainText('Trabajá con nosotros');
});

test('las imágenes propias cargan', async ({ page }) => {
  await page.goto('/experiencia');
  const fotos = page.locator('main picture img');
  expect(await fotos.count()).toBeGreaterThan(0);
  for (const img of await fotos.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
});
