"""Prepara las fotos reales para la plataforma (blanco y negro, tamaños web).

Uso (desde plataforma/):  python3 scripts/preparar-imagenes.py
Fuentes (no se publican): ../tools/imagenes/fuente/retrato-recorte.webp (recorte del retrato con
transparencia; solo se quitó la pared, sin tocar el rostro) y las fotos de eventos ya publicadas en
../assets/img/. Escribe en public/img/.

No se modifican rasgos: solo conversión a blanco y negro, contraste suave y tamaño.
"""
import os
from PIL import Image, ImageEnhance, ImageOps

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, '..'))
REPO = os.path.abspath(os.path.join(RAIZ, '..'))
SALIDA = os.path.join(RAIZ, 'public', 'img')
NEGRO = (5, 5, 5)
os.makedirs(SALIDA, exist_ok=True)


def bn(im, contraste=1.08, brillo=1.0):
    """Blanco y negro conservando la transparencia."""
    alfa = im.getchannel('A') if im.mode == 'RGBA' else None
    g = ImageOps.grayscale(im.convert('RGB'))
    g = ImageEnhance.Contrast(g).enhance(contraste)
    g = ImageEnhance.Brightness(g).enhance(brillo)
    out = g.convert('RGB')
    if alfa is not None:
        out.putalpha(alfa)
    return out


def guardar(im, nombre, anchos, calidad=84):
    for w in anchos:
        x = im if w >= im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        x.save(os.path.join(SALIDA, f'{nombre}-{w}.webp'), quality=calidad, method=6)


recorte = Image.open(os.path.join(REPO, 'tools', 'imagenes', 'fuente', 'retrato-recorte.webp')).convert('RGBA')
# Portada: el recorte en blanco y negro con su transparencia (la luz la pone la página)
guardar(bn(recorte, 1.1, 1.02), 'retrato-recorte', (480, 697), 86)
# Ezequiel Brunner: el retrato sobre negro profundo
fondo = Image.new('RGBA', recorte.size, NEGRO + (255,))
fondo.alpha_composite(bn(recorte, 1.12, 0.98))
guardar(fondo.convert('RGB'), 'retrato-bn', (480, 697), 84)
# Trayectoria: las dos fotos reales de eventos, en blanco y negro
for n in ('equipo', 'operacion'):
    foto = Image.open(os.path.join(REPO, 'assets', 'img', f'{n}-1800.webp'))
    guardar(bn(foto, 1.06), f'{n}-bn', (640, 1080), 80)
print('listo:', sorted(os.listdir(SALIDA)))
