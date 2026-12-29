"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { calcularNotaArbitral } from "../../lib/notaArbitral";
import { referees } from "../data/referees";
import { matches } from "../data/matches";

type Vista = "general" | "luis-rodriguez-villares" | "rodrigo-hilla-blanc";

type Perfil = {
  nombre: string;
  rol: "admin" | "valorador";
};

type Orden = "media" | "puntos";

type AccionRelevante = {
  minuto?: string;
  accion?: string;
  valor?: number;
  decision?: "correcta" | "incorrecta";
};

type ValoracionDB = {
  id?: number;
  match_id: string;
  referee_id: string | null;
  valorador_id: string | null;
  valorador_nombre: string | null;
  criterios: Record<string, number> | null;
  decisiones_clave: AccionRelevante[] | null;
  nota_final: number | null;
  updated_at?: string | null;
};

type PartidoCalculado = {
  matchId: string;
  nota: number;
  jornada: number | null;
  nombrePartido: string;
};

type FilaRanking = {
  refereeId: string;
  nombre: string;
  partidos: PartidoCalculado[];
  partidosArbitrados: number;
  media: number | null;
  puntos: number;
};

const ARBITROS_PRINCIPALES = [
  "adrian-cordero-vega",
  "alejandro-hernandez-hernandez",
  "alejandro-quintero-gonzalez",
  "carlos-muniz-munoz",
  "cesar-soto-grado",
  "francisco-jose-hernandez-maeso",
  "isidro-diaz-de-mera-escuderos",
  "javier-alberola-rojas",
  "jesus-gil-manzano",
  "jon-ander-gonzalez-esteban",
  "jose-luis-munuera-montero",
  "jose-maria-sanchez-martinez",
  "juan-martinez-munuera",
  "luis-bestard-servera",
  "manuel-jesus-orellana-cid",
  "mateo-busquets-ferrer",
  "miguel-angel-ortiz-arias",
  "miguel-sesma-espinosa",
  "ricardo-de-burgos-bengoetxea",
  "victor-garcia-verdura",
];

const nombresValoradores: Record<Vista, string> = {
  general: "General",
  "luis-rodriguez-villares": "Luis Rodríguez Villares",
  "rodrigo-hilla-blanc": "Rodrigo Hilla Blanc",
};

function calcularNota(valoracion: ValoracionDB) {
  return calcularNotaArbitral(
    valoracion.criterios,
    valoracion.decisiones_clave
  );
}

function obtenerDatosPartido(matchId: string) {
  const partido = matches.find((item) => item.id === matchId);

  if (!partido) {
    return {
      jornada: null,
      nombre: matchId,
    };
  }

  return {
    jornada: partido.matchday ?? null,
    nombre: `${partido.homeTeam} – ${partido.awayTeam}`,
  };
}

function formatoNota(valor: number | null) {
  if (valor === null) return "—";

  return valor.toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}


// Escala de colores progresiva para notas de 0 a 10.
// Los puntos acumulados quedan fuera de esta escala.
function mezclarColorRanking(
  inicio: readonly [number, number, number],
  fin: readonly [number, number, number],
  factor: number
): string {
  const t = Math.max(0, Math.min(1, factor));

  const r = Math.round(inicio[0] + (fin[0] - inicio[0]) * t);
  const g = Math.round(inicio[1] + (fin[1] - inicio[1]) * t);
  const b = Math.round(inicio[2] + (fin[2] - inicio[2]) * t);

  return `rgb(${r}, ${g}, ${b})`;
}

function colorNotaRanking(valor: number | null): string {
  if (valor === null || !Number.isFinite(valor)) {
    return "#64748b";
  }

  const nota = Math.max(0, Math.min(10, valor));

  // De 8 a 10: verde claro hasta verde intenso y elegante.
  if (nota >= 8) {
    return mezclarColorRanking(
      [174, 244, 206],
      [20, 168, 96],
      (nota - 8) / 2
    );
  }

  // De 6 a menos de 8: azul claro hasta azul intenso.
  if (nota >= 6) {
    return mezclarColorRanking(
      [183, 218, 255],
      [44, 124, 248],
      (nota - 6) / 2
    );
  }

  // De 5 a menos de 6: rojo suave progresivo.
  if (nota >= 5) {
    return mezclarColorRanking(
      [255, 110, 120],
      [255, 181, 181],
      nota - 5
    );
  }

  // Por debajo de 5: rojo intenso.
  return mezclarColorRanking(
    [194, 21, 46],
    [247, 53, 75],
    nota / 5
  );
}


function MedallaPosicion({ posicion }: { posicion: number }) {
  const podio = posicion <= 3;

  const colores =
    posicion === 1
      ? {
          fondo: "#e8b32e",
          borde: "#ffe18a",
          interior: "#f8d66b",
          cinta: "#c88b17",
          texto: "#302007",
        }
      : posicion === 2
      ? {
          fondo: "#aab7c8",
          borde: "#eef3fa",
          interior: "#d9e2ee",
          cinta: "#788aa3",
          texto: "#172235",
        }
      : posicion === 3
      ? {
          fondo: "#a85520",
          borde: "#edaa71",
          interior: "#ca7842",
          cinta: "#713918",
          texto: "#ffffff",
        }
      : {
          fondo: "#192337",
          borde: "#37445b",
          interior: "#222d43",
          cinta: "#192337",
          texto: "#a7b5cd",
        };

  return (
    <div
      className="flex justify-center"
      title={`${posicion}º puesto`}
    >
      <svg
        viewBox="0 0 48 56"
        className="h-14 w-12 shrink-0 drop-shadow-md"
        role="img"
        aria-label={`${posicion}º puesto`}
      >
        {podio && (
          <>
            <path
              d="M11 2 H23 L29 23 L20 27 Z"
              fill={colores.cinta}
            />
            <path
              d="M25 2 H37 L28 27 L19 23 Z"
              fill={colores.fondo}
            />
            <path
              d="M14 5 L21 20"
              stroke={colores.borde}
              strokeWidth="2"
              opacity="0.7"
            />
            <path
              d="M34 5 L27 20"
              stroke={colores.borde}
              strokeWidth="2"
              opacity="0.7"
            />
          </>
        )}

        <path
          d={
            podio
              ? "M24 14 L32 18 L39 25 L39 35 L33 44 L24 50 L15 44 L9 35 L9 25 L16 18 Z"
              : "M24 9 L39 16 L39 34 L24 47 L9 34 L9 16 Z"
          }
          fill={colores.fondo}
          stroke={colores.borde}
          strokeWidth="2"
        />

        <path
          d={
            podio
              ? "M24 19 L31 22 L35 28 L35 35 L30 41 L24 45 L18 41 L13 35 L13 28 L17 22 Z"
              : "M24 15 L34 20 L34 32 L24 41 L14 32 L14 20 Z"
          }
          fill={colores.interior}
          stroke={colores.borde}
          strokeWidth="0.8"
        />

        <text
          x="24"
          y={podio ? "33" : "29"}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={posicion >= 10 ? "15" : "19"}
          fontWeight="900"
          fill={colores.texto}
        >
          {posicion}
        </text>
      </svg>
    </div>
  );
}


function PuestoRanking({
  posicion,
  total,
}: {
  posicion: number;
  total: number;
}) {
  // Respetar las tres medallas del podio.
  const esUltimo =
    posicion > 3 && posicion > total - 3;

  const esAnterior =
    posicion > 3 &&
    !esUltimo &&
    posicion > total - 6;

  if (esUltimo || esAnterior) {
    return (
      <div
        className="flex h-14 w-12 items-center justify-center"
        title={`${posicion}º puesto`}
      >
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-full border text-lg font-black shadow-sm ${
            esUltimo
              ? "border-rose-400/60 bg-rose-600 text-white"
              : "border-orange-300/60 bg-orange-400 text-slate-950"
          }`}
        >
          {posicion}
        </span>
      </div>
    );
  }

  return <MedallaPosicion posicion={posicion} />;
}

export default function RankingsPage() {
  const [vista, setVista] = useState<Vista>("general");
  const [orden, setOrden] = useState<Orden>("media");

const [perfil, setPerfil] = useState<Perfil | null>(null);

const puedeEliminar =
  perfil?.rol === "admin" || perfil?.rol === "valorador";

  const [valoraciones, setValoraciones] = useState<ValoracionDB[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

useEffect(() => {
  async function cargarPerfil() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      setPerfil(null);
      return;
    }

    const { data, error } = await supabase
      .from("usuarios")
      .select("nombre, rol")
      .eq("id", session.user.id)
      .single();

    if (error || !data) {
      setPerfil(null);
      return;
    }

    setPerfil(data as Perfil);
  }

  cargarPerfil();

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(() => {
    cargarPerfil();
  });

  return () => {
    subscription.unsubscribe();
  };
}, []);

  /*
    ============================
    CARGA INICIAL DESDE SUPABASE
    ============================
  */
  useEffect(() => {
    async function cargarValoraciones() {
      setCargando(true);
      setErrorCarga(null);

      const { data, error } = await supabase
        .from("valoraciones")
        .select(
          `
          id,
          match_id,
          referee_id,
          valorador_id,
          valorador_nombre,
          criterios,
          decisiones_clave,
          nota_final,
          updated_at
          `
        );

      if (error) {
        console.error("Error cargando rankings:", error);
        setErrorCarga(error.message);
        setCargando(false);
        return;
      }

      setValoraciones((data ?? []) as ValoracionDB[]);
      setCargando(false);
    }

    cargarValoraciones();
  }, []);

  /*
    ===================
    ACTUALIZACIÓN DIRECTA
    ===================

    Si Luis o Rodrigo modifican una valoración,
    el ranking se recalcula sin recargar la página.
  */
  useEffect(() => {
    const canal = supabase
      .channel("rankings-valoraciones-directo")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "valoraciones",
        },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const nueva = payload.new as ValoracionDB;

            setValoraciones((actuales) => {
              const existe = actuales.some(
                (item) =>
                  item.match_id === nueva.match_id &&
                  item.valorador_id === nueva.valorador_id
              );

              if (existe) {
                return actuales.map((item) =>
                  item.match_id === nueva.match_id &&
                  item.valorador_id === nueva.valorador_id
                    ? nueva
                    : item
                );
              }

              return [...actuales, nueva];
            });

            return;
          }

          if (payload.eventType === "UPDATE") {
            const nueva = payload.new as ValoracionDB;

            setValoraciones((actuales) =>
              actuales.map((item) =>
                item.match_id === nueva.match_id &&
                item.valorador_id === nueva.valorador_id
                  ? nueva
                  : item
              )
            );

            return;
          }

          if (payload.eventType === "DELETE") {
            const eliminada = payload.old as Partial<ValoracionDB>;

            setValoraciones((actuales) =>
              actuales.filter((item) => {
                if (eliminada.id !== undefined && item.id !== undefined) {
                  return item.id !== eliminada.id;
                }

                return !(
                  item.match_id === eliminada.match_id &&
                  item.valorador_id === eliminada.valorador_id
                );
              })
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(canal);
    };
  }, []);

  /*
    ===============================
    CONSTRUIR LA TABLA DEL RANKING
    ===============================
  */
  const filas = useMemo<FilaRanking[]>(() => {
    /*
      Primero agrupamos todas las valoraciones por:

      árbitro -> partido -> valoraciones

      Ejemplo:
      Munuera
        Alavés-Getafe
          Luis
          Rodrigo
        Real Madrid-Sevilla
          Luis
    */

    const mapa = new Map<
      string,
      Map<string, ValoracionDB[]>
    >();

    valoraciones.forEach((valoracion) => {
      const refereeId = valoracion.referee_id;

      if (!refereeId) return;
      if (!ARBITROS_PRINCIPALES.includes(refereeId)) return;

      if (!mapa.has(refereeId)) {
        mapa.set(refereeId, new Map());
      }

      const partidosArbitro = mapa.get(refereeId)!;

      if (!partidosArbitro.has(valoracion.match_id)) {
        partidosArbitro.set(valoracion.match_id, []);
      }

      partidosArbitro
        .get(valoracion.match_id)!
        .push(valoracion);
    });

    const resultado: FilaRanking[] = ARBITROS_PRINCIPALES.map(
      (refereeId) => {
        const arbitro = referees.find(
          (referee) => referee.id === refereeId
        );

        const partidosArbitro = mapa.get(refereeId);

        const partidos: PartidoCalculado[] = [];

        if (partidosArbitro) {
          partidosArbitro.forEach(
            (valoracionesPartido, matchId) => {
              let notaPartido: number | null = null;

              /*
                ==========================
                VISTA GENERAL
                ==========================

                - Si solo valoró uno -> usamos esa nota.
                - Si valoraron los dos -> media de ambos.
                - El partido cuenta UNA sola vez.
              */
              if (vista === "general") {
                const notas = valoracionesPartido
                  .filter(
                    (valoracion) =>
                      valoracion.valorador_id ===
                        "luis-rodriguez-villares" ||
                      valoracion.valorador_id ===
                        "rodrigo-hilla-blanc"
                  )
                  .map(calcularNota);

                if (notas.length > 0) {
                  notaPartido =
                    notas.reduce(
                      (total, nota) => total + nota,
                      0
                    ) / notas.length;
                }
              } else {
                /*
                  ==========================
                  VISTA LUIS / RODRIGO
                  ==========================
                */
                const valoracion = valoracionesPartido.find(
                  (item) => item.valorador_id === vista
                );

                if (valoracion) {
                  notaPartido = calcularNota(valoracion);
                }
              }

              if (notaPartido === null) return;

              const datosPartido =
                obtenerDatosPartido(matchId);

              partidos.push({
                matchId,
                nota: notaPartido,
                jornada: datosPartido.jornada,
                nombrePartido: datosPartido.nombre,
              });
            }
          );
        }

        /*
          Los partidos se colocan cronológicamente por jornada.
        */
        partidos.sort((a, b) => {
          if (a.jornada === null && b.jornada === null) {
            return a.nombrePartido.localeCompare(
              b.nombrePartido
            );
          }

          if (a.jornada === null) return 1;
          if (b.jornada === null) return -1;

          return a.jornada - b.jornada;
        });

        const puntos = partidos.reduce(
          (total, partido) => total + partido.nota,
          0
        );

        const media =
          partidos.length > 0
            ? puntos / partidos.length
            : null;

        return {
          refereeId,
          nombre: arbitro?.name ?? refereeId,
          partidos,
          partidosArbitrados: partidos.length,
          media,
          puntos,
        };
      }
    );

    /*
      Orden por defecto:
      MEDIA de mayor a menor.

      Si pulsas Puntos acumulados:
      PA de mayor a menor.

      Los árbitros sin valoración quedan abajo.
    */
    resultado.sort((a, b) => {
      if (orden === "puntos") {
        if (
          a.partidosArbitrados === 0 &&
          b.partidosArbitrados > 0
        ) {
          return 1;
        }

        if (
          b.partidosArbitrados === 0 &&
          a.partidosArbitrados > 0
        ) {
          return -1;
        }

        if (b.puntos !== a.puntos) {
          return b.puntos - a.puntos;
        }
      } else {
        if (a.media === null && b.media !== null) return 1;
        if (b.media === null && a.media !== null) return -1;

        if (
          a.media !== null &&
          b.media !== null &&
          b.media !== a.media
        ) {
          return b.media - a.media;
        }
      }

      /*
        Desempate:
        más partidos valorados primero.
      */
      if (
        b.partidosArbitrados !== a.partidosArbitrados
      ) {
        return (
          b.partidosArbitrados -
          a.partidosArbitrados
        );
      }

      return a.nombre.localeCompare(b.nombre);
    });

    return resultado;
  }, [valoraciones, vista, orden]);

  /*
    Número máximo de columnas Partido 1, Partido 2...
    necesarias en este momento.
  */
  const maxPartidos = useMemo(() => {
    return Math.max(
      0,
      ...filas.map((fila) => fila.partidos.length)
    );
  }, [filas]);

async function eliminarValoracion(
  matchId: string,
  valoradorId: "luis-rodriguez-villares" | "rodrigo-hilla-blanc"
) {
  if (!puedeEliminar) return;

  const nombre =
    valoradorId === "luis-rodriguez-villares"
      ? "Luis Rodríguez Villares"
      : "Rodrigo Hilla Blanc";

  const confirmar = window.confirm(
    `¿Seguro que quieres eliminar la valoración de ${nombre} para este partido?`
  );

  if (!confirmar) return;

  const { data, error } = await supabase
    .from("valoraciones")
    .delete()
    .eq("match_id", matchId)
    .eq("valorador_id", valoradorId)
.select("id, match_id, valorador_id");

  if (error) {
    console.error("Error eliminando valoración:", error);
    window.alert("No se pudo eliminar la valoración.");
    return;
  }

  setValoraciones((actuales) =>
    actuales.filter(
      (item) =>
        !(
          item.match_id === matchId &&
          item.valorador_id === valoradorId
        )
    )
  );
}

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-950 via-[#091632] to-slate-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-[1800px]">

        {/* CABECERA */}
        <header className="relative overflow-hidden rounded-[30px] border border-blue-400/20 bg-gradient-to-br from-blue-950 via-slate-950 to-slate-900 px-6 py-9 shadow-[0_20px_60px_rgba(2,6,23,0.24)] sm:px-10">
          <div className="pointer-events-none absolute -right-14 -top-16 h-56 w-56 rounded-full border-[24px] border-blue-400/10" />
          <p className="relative text-sm font-black uppercase tracking-[0.22em] text-blue-300">
            LaLiga EA Sports 2026/2027
          </p>

          <h1 className="relative mt-3 text-4xl font-black sm:text-5xl">
            Ranking de árbitros
          </h1>

          <p className="relative mt-3 max-w-3xl text-slate-300">
            Clasificación automática según las valoraciones
            registradas durante la temporada.
          </p>
        </header>

        {/* VISTA */}
        <section className="mt-8 rounded-[28px] border border-blue-400/15 bg-white/[0.055] p-5 shadow-[0_14px_45px_rgba(2,6,23,0.18)] sm:p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
            Valoraciones
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            {(
              [
                "general",
                "luis-rodriguez-villares",
                "rodrigo-hilla-blanc",
              ] as Vista[]
            ).map((opcion) => (
              <button
                key={opcion}
                type="button"
                onClick={() => setVista(opcion)}
                className={`rounded-2xl px-5 py-3 font-black transition ${
                  vista === opcion
                    ? "bg-blue-600 text-white shadow-lg"
                    : "border border-white/10 bg-black/20 text-slate-300 hover:bg-white/10"
                }`}
              >
                {nombresValoradores[opcion]}
              </button>
            ))}
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">
              Ordenar por
            </p>

            <div className="mt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setOrden("media")}
                className={`rounded-2xl px-5 py-3 font-black transition ${
                  orden === "media"
                    ? "bg-emerald-600 text-white"
                    : "border border-white/10 bg-black/20 text-slate-300 hover:bg-white/10"
                }`}
              >
                Valoración media
              </button>

              <button
                type="button"
                onClick={() => setOrden("puntos")}
                className={`rounded-2xl px-5 py-3 font-black transition ${
                  orden === "puntos"
                    ? "bg-amber-500 text-slate-950"
                    : "border border-white/10 bg-black/20 text-slate-300 hover:bg-white/10"
                }`}
              >
                Puntos acumulados
              </button>
            </div>
          </div>
        </section>

        {/* INDICADOR DE VISTA */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm font-black text-blue-300">
            {nombresValoradores[vista]}
          </span>

          <span className="rounded-full bg-white/5 px-4 py-2 text-sm font-bold text-slate-400">
            Orden:{" "}
            {orden === "media"
              ? "Valoración media"
              : "Puntos acumulados"}
          </span>

          {!cargando && !errorCarga && (
            <span className="rounded-full bg-emerald-500/10 px-4 py-2 text-sm font-bold text-emerald-300">
              ● Actualización automática
            </span>
          )}
        </div>

        {cargando && (
          <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="font-black text-slate-300">
              Cargando valoraciones...
            </p>
          </div>
        )}

        {errorCarga && (
          <div className="mt-8 rounded-3xl border border-red-500/30 bg-red-500/10 p-6">
            <p className="font-black text-red-300">
              Error cargando rankings: {errorCarga}
            </p>
          </div>
        )}

        {/* PODIO DE LA CLASIFICACIÓN: diseño editorial; conserva el orden 2º, 1º, 3º */}
        {!cargando && !errorCarga && filas.some(f => f.partidosArbitrados > 0) && (
          <section key={vista+"-"+orden} aria-label="Podio de los tres primeros clasificados" className="relative mt-8 overflow-hidden rounded-[30px] border border-blue-400/20 bg-[#091528] px-4 py-8 shadow-[0_24px_70px_rgba(2,6,23,0.3)] sm:px-8 sm:py-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
            <header className="relative mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.23em] text-blue-300">LaLiga 2026/27 · Clasificación arbitral</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Los tres mejores</h2>
              </div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{orden === "media" ? "Por nota media" : "Por puntos acumulados"}</p>
            </header>
            <div className="relative grid items-end gap-4 sm:grid-cols-3 sm:gap-5">
              {([1,0,2] as const).map(pos => {
                const f = filas.filter(x => x.partidosArbitrados > 0)[pos];
                if (!f) return <div key={pos} className="hidden sm:block" />;
                const primero = pos === 0;
                const segundo = pos === 1;
                const acento = primero ? "text-amber-300" : segundo ? "text-slate-200" : "text-orange-300";
                return (
                  <article key={f.refereeId} className={`group relative overflow-hidden rounded-[22px] border bg-slate-900/80 transition-colors duration-200 ${primero ? "sm:relative sm:-top-8 border-2 border-amber-300/75 bg-gradient-to-b from-amber-300/25 via-amber-500/10 to-slate-900 shadow-[0_18px_48px_rgba(245,158,11,0.22)]" : segundo ? "border-slate-400/25" : "border-orange-400/25"}`}>
                    <div className={`h-1 w-full ${primero ? "bg-amber-300" : segundo ? "bg-slate-300" : "bg-orange-400"}`} />
                    <div className="relative flex items-center justify-between px-5 pt-5">
                      <span className={`text-5xl font-black leading-none tracking-tighter ${acento}`}>{pos + 1}<span className="align-top text-lg">º</span></span>
                      <span className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                        {primero && (
                          <svg viewBox="0 0 64 48" width="36" height="27" role="img" aria-label="Corona del líder" className="shrink-0 drop-shadow-[0_1px_4px_rgba(251,191,36,0.28)]">
                            <defs><linearGradient id="ranking-crown-fine" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff4c2"/><stop offset="50%" stopColor="#edba48"/><stop offset="100%" stopColor="#ad741b"/></linearGradient></defs>
                            <path d="M7 15 18 24 31 5 45 24 57 15 52 36 12 36Z" fill="url(#ranking-crown-fine)" stroke="#ffe8a3" strokeWidth="1.5" strokeLinejoin="round"/>
                            <path d="M12 38H52V43H12Z" fill="#c68e25" stroke="#ffe8a3" strokeWidth="1.4"/>
                            <path d="M15 31H49" fill="none" stroke="#fff1bc" strokeWidth="1.4"/>
                            <circle cx="31" cy="27" r="3" fill="#f3f5ff" stroke="#ae7926"/>
                            <circle cx="18" cy="30" r="2" fill="#fff1bc"/><circle cx="45" cy="30" r="2" fill="#fff1bc"/>
                          </svg>
                        )}
                        {primero ? "Líder" : segundo ? "Segundo" : "Tercero"}
                      </span>
                    </div>
                    <div className={`mx-5 mt-4 flex h-44 items-end justify-center overflow-hidden rounded-xl bg-gradient-to-b from-slate-700/70 to-slate-950 sm:h-48 ${primero ? "ring-1 ring-amber-300/25" : ""}`}>
                      <img src={`/referees/principales/${f.refereeId}.png`} alt={f.nombre} className="h-full w-full object-contain object-bottom" />
                    </div>
                    <div className="px-5 pb-5 pt-5">
                      <h3 className="min-h-[52px] text-lg font-black leading-tight text-white">{f.nombre}</h3>
                      <div className="mt-4 flex items-end justify-between gap-2 border-b border-white/10 pb-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{orden === "media" ? "Nota media" : "Puntos"}</p>
                          <p className={`mt-1 text-4xl font-black tabular-nums tracking-tight ${acento}`}>{orden === "media" ? formatoNota(f.media) : formatoNota(f.puntos)}</p>
                        </div>
                        <span className="pb-1 text-xs font-semibold text-slate-400">TEMP. 26/27</span>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Partidos</p>
                          <p className="mt-1 text-lg font-black tabular-nums text-white">{f.partidosArbitrados}</p>
                        </div>
                        <div className="border-l border-white/10 pl-3">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mejor nota</p>
                          <p className="mt-1 text-lg font-black tabular-nums text-white">{formatoNota(Math.max(...f.partidos.map(p=>p.nota)))}</p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            <p className="relative mt-5 text-center text-xs text-slate-500">Clasificación actualizada automáticamente según el valorador y el criterio seleccionado.</p>
          </section>
        )}

        {/* TABLA */}
        {!cargando && !errorCarga && (
          <section className="mt-8 overflow-hidden rounded-[28px] border border-blue-400/15 bg-slate-950/60 shadow-[0_25px_70px_rgba(2,6,23,0.3)]">
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="bg-blue-950">
                    <th className="sticky left-0 z-20 min-w-[65px] bg-blue-950 px-4 py-4 text-left text-xs font-black uppercase tracking-[0.14em] text-blue-200">
                      Pos.
                    </th>

                    <th className="sticky left-[65px] z-20 min-w-[290px] bg-blue-950 px-5 py-4 text-left text-xs font-black uppercase tracking-[0.14em] text-blue-200">
                      Árbitro
                    </th>

                    <th className="min-w-[170px] px-5 py-4 text-center text-xs font-black uppercase tracking-[0.14em] text-blue-200">
                      Partidos arbitrados
                    </th>

                    <th className="min-w-[170px] px-5 py-4 text-center text-xs font-black uppercase tracking-[0.14em] text-blue-200">
                      Valoración media
                    </th>

                    <th className="min-w-[180px] px-5 py-4 text-center text-xs font-black uppercase tracking-[0.14em] text-blue-200">
                      Puntos acumulados
                    </th>

                    {Array.from({
                      length: maxPartidos,
                    }).map((_, index) => (
                      <th
                        key={index}
                        className="min-w-[180px] px-5 py-4 text-center text-xs font-black uppercase tracking-[0.14em] text-blue-200"
                      >
                        Partido {index + 1}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {filas.map((fila, index) => (
                    <tr
                      key={fila.refereeId}
                      className="border-t border-white/10 transition hover:bg-white/[0.04]"
                    >
                      {/* POSICIÓN */}
                      <td className="sticky left-0 z-10 bg-slate-950 px-4 py-4">
                        <PuestoRanking
                          posicion={index + 1}
                          total={filas.length}
                        />
                      </td>
                      {/* ÁRBITRO */}
                      <td className="sticky left-[65px] z-10 bg-slate-950 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-white/5">
  <img
    src={`/referees/principales/${fila.refereeId}.png`}
    alt={fila.nombre}
    className="h-full w-full object-contain"
  />
</div>

                          <span className="font-black text-white">
                            {fila.nombre}
                          </span>
                        </div>
                      </td>

                      {/* PARTIDOS */}
                      <td className="px-5 py-4 text-center text-lg font-black text-slate-300">
                        {fila.partidosArbitrados}
                      </td>

                      {/* MEDIA */}
                      <td className="px-5 py-4 text-center">
                        <span
                          className="text-xl font-black"
                          style={{ color: colorNotaRanking(fila.media) }}
                        >
                          {formatoNota(fila.media)}
                        </span>
                      </td>

                      {/* PA */}
                      <td className="px-5 py-4 text-center">
                        <span className="text-xl font-black text-amber-300">
                          {fila.partidosArbitrados > 0
                            ? formatoNota(fila.puntos)
                            : "—"}
                        </span>
                      </td>

                      {/* PARTIDOS INDIVIDUALES */}
                      {Array.from({
                        length: maxPartidos,
                      }).map((_, partidoIndex) => {
                        const partido =
                          fila.partidos[partidoIndex];

                        return (
                          <td
                            key={partidoIndex}
                            className="px-4 py-3 text-center"
                          >
                            {partido ? (
                              <div
                                title={`${partido.nombrePartido}${
                                  partido.jornada !== null
                                    ? ` · Jornada ${partido.jornada}`
                                    : ""
                                }`}
                                className="rounded-xl border border-white/10 bg-white/5 px-3 py-3"
                              >
                                <p
                                  className="text-lg font-black"
                                  style={{ color: colorNotaRanking(partido.nota) }}
                                >
                                  {formatoNota(partido.nota)}
                                </p>

                                {partido.jornada !== null && (
                                  <p className="mt-1 text-[10px] font-black uppercase tracking-[0.12em] text-slate-500">
                                    J{partido.jornada}
                                  </p>
                                )}
{puedeEliminar && vista !== "general" && (
  <button
    type="button"
    onClick={() =>
      eliminarValoracion(
        partido.matchId,
        vista
      )
    }
    className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-black text-red-300 transition hover:bg-red-500/20"
  >
    Eliminar
  </button>
)}

                              </div>
                            ) : (
                              <span className="text-slate-700">
                                —
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* EXPLICACIÓN GENERAL */}
        <section className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-6">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">
            Funcionamiento
          </p>

          <div className="mt-3 grid gap-4 text-sm leading-6 text-slate-400 md:grid-cols-2">
            <p>
              <strong className="text-white">
                General:
              </strong>{" "}
              si Luis y Rodrigo valoran el mismo partido,
              ese partido utiliza la media de ambas notas.
              Si solo existe una valoración, se utiliza esa.
            </p>

            <p>
              <strong className="text-white">
                Puntos acumulados:
              </strong>{" "}
              suma de las notas obtenidas por el árbitro en
              todos sus partidos valorados.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}