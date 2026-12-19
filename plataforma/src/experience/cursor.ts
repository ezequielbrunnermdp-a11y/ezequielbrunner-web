// Cursor propio (solo con mouse) y botones magnéticos. En pantallas táctiles no se activa.

export function activarCursor(): () => void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor-anillo"></span><span class="cursor-punto"></span><span class="cursor-texto"></span>';
  document.body.appendChild(cursor);
  document.documentElement.classList.add('con-cursor');
  const anillo = cursor.querySelector<HTMLElement>('.cursor-anillo')!;
  const punto = cursor.querySelector<HTMLElement>('.cursor-punto')!;
  const texto = cursor.querySelector<HTMLElement>('.cursor-texto')!;
  let x = innerWidth / 2, y = innerHeight / 2, ax = x, ay = y, raf = 0;

  const alMover = (e: PointerEvent) => {
    if (!cursor.classList.contains('movido')) {
      cursor.classList.add('movido');
      ax = e.clientX;
      ay = e.clientY;
    }
    x = e.clientX;
    y = e.clientY;
    punto.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    const sobre = (e.target as HTMLElement | null)?.closest<HTMLElement>('a, button, [data-cursor], summary, input, label');
    cursor.classList.toggle('sobre', !!sobre);
    const etiqueta = sobre?.dataset.cursor ?? '';
    texto.textContent = etiqueta;
    cursor.classList.toggle('con-texto', !!etiqueta);
  };
  const paso = () => {
    ax += (x - ax) * 0.18;
    ay += (y - ay) * 0.18;
    anillo.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
    texto.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
    raf = requestAnimationFrame(paso);
  };
  addEventListener('pointermove', alMover, { passive: true });
  raf = requestAnimationFrame(paso);

  // magnéticos: se acercan un poco al puntero
  const magneticos = (e: PointerEvent) => {
    const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-magnetico]');
    document.querySelectorAll<HTMLElement>('[data-magnetico].atraido').forEach((m) => {
      if (m !== el) {
        m.classList.remove('atraido');
        m.style.transform = '';
      }
    });
    if (!el) return;
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    el.classList.add('atraido');
    el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
  };
  addEventListener('pointermove', magneticos, { passive: true });

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('pointermove', alMover);
    removeEventListener('pointermove', magneticos);
    cursor.remove();
    document.documentElement.classList.remove('con-cursor');
  };
}
