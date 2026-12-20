'use client';
// Subida de archivos al almacenamiento de Supabase desde el navegador del panel.
// Las fotos se achican y se pasan a JPEG antes de subir (rápido en el celular y compatible con
// las imágenes para compartir). Las políticas del almacenamiento solo dejan subir a administradores.
import { clienteNavegador } from '@/lib/supabase/navegador';

const LADO_MAXIMO = 2400;

async function comprimir(archivo: File): Promise<Blob> {
  if (!archivo.type.startsWith('image/') || archivo.type === 'image/gif' || archivo.type === 'image/svg+xml') return archivo;
  const imagen = await createImageBitmap(archivo).catch(() => null);
  if (!imagen) return archivo;
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const ctx = lienzo.getContext('2d');
  if (!ctx) return archivo;
  ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const blob = await new Promise<Blob | null>((ok) => lienzo.toBlob(ok, 'image/jpeg', 0.86));
  return blob && blob.size < archivo.size ? blob : archivo;
}

function nombreSeguro(nombre: string): string {
  const base = nombre
    .replace(/\.[^.]+$/, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return base || 'archivo';
}

export async function subirArchivo(archivo: File, bucket: 'medios' | 'documentos'): Promise<string> {
  const db = clienteNavegador();
  const contenido = bucket === 'medios' ? await comprimir(archivo) : archivo;
  const extension = contenido.type === 'image/jpeg' ? 'jpg' : (archivo.name.split('.').pop() ?? 'bin').toLowerCase().replace(/[^a-z0-9]/g, '');
  const hoy = new Date();
  const ruta = `${hoy.getFullYear()}/${String(hoy.getMonth() + 1).padStart(2, '0')}/${nombreSeguro(archivo.name)}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
  const { error } = await db.storage.from(bucket).upload(ruta, contenido, { contentType: contenido.type || undefined, cacheControl: '31536000', upsert: false });
  if (error) throw new Error(error.message);
  return db.storage.from(bucket).getPublicUrl(ruta).data.publicUrl;
}
