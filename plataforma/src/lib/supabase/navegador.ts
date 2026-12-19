'use client';
// Cliente del navegador para el panel: inicio de sesión y subida de archivos.
import { createBrowserClient } from '@supabase/ssr';
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL } from '../config';

export function clienteNavegador() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_CLAVE_PUBLICA);
}
