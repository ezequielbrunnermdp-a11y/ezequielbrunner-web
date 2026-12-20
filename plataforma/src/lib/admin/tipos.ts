// Respuesta de las acciones del panel que se muestran en el formulario.
export type Resultado = { ok: boolean; mensaje: string; errores?: Record<string, string>; limpiar?: boolean } | null;
