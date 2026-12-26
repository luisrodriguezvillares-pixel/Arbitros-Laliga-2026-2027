export type EquipoAmpliado = {
  asistente1: string | null;
  asistente2: string | null;
  cuarto: string | null;
  avar: string | null;
};

export const equipoInicial: EquipoAmpliado = {
  asistente1: null,
  asistente2: null,
  cuarto: null,
  avar: null,
};

export type Asistente = {
  id: string;
  nombre: string;
  categoria: string;
  foto_url: string | null;
  fecha_nacimiento?: string | null;
};

export function nombreAsistente(id: string | null, asistentes: Asistente[]): string | null {
  if (!id) return null;
  return asistentes.find(a => a.id === id)?.nombre ?? id;
}
