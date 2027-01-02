"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { usePartidosOficiales } from "../data/horarios-compartidos";
import { teams } from "../data/teams";

const slugsPorNombre: Record<string,string> = {
  "Deportivo Alavés":"deportivo-alaves","Getafe CF":"getafe-cf",
  "Atlético de Madrid":"atletico-de-madrid","Málaga CF":"malaga-cf",
  "RC Celta":"celta","CA Osasuna":"ca-osasuna","RC Deportivo":"rc-deportivo",
  "Elche CF":"elche-cf","RCD Espanyol de Barcelona":"rcd-espanyol-de-barcelona",
  "Levante UD":"levante-ud","FC Barcelona":"fc-barcelona","Athletic Club":"athletic-club",
  "R. Racing Club":"r-racing-club","Villarreal CF":"villarreal-cf","Real Madrid":"real-madrid",
  "Real Sociedad":"real-sociedad","Sevilla FC":"sevilla-fc","Rayo Vallecano":"rayo-vallecano",
  "Valencia CF":"valencia-cf","Real Betis":"real-betis",
};
function escudo(nombre:string) {
  return teams.find(t=>t.slug===slugsPorNombre[nombre])?.crest ?? null;
}

import EquipoArbitralAmpliado from "../components/EquipoArbitralAmpliado";

type Designacion = {
  id: number;
  jornada: number;
  orden_imagen: number;
  imagen_url: string;
  visible: boolean;
};

type Jornada = {
  numero: number;
  imagenes: Designacion[];
};

const STORAGE_URL =
  "https://iuchjgobckaedpsubral.supabase.co/storage/v1/object/public/designaciones";

export default function DesignacionesPage() {
  const matches = usePartidosOficiales();

  const [designaciones, setDesignaciones] = useState<Designacion[]>([]);
  const [numeroJornada, setNumeroJornada] = useState(1);
  const [fechaSeleccionada, setFechaSeleccionada] = useState<string | null>(null);
  const [indiceImagen, setIndiceImagen] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarDesignaciones() {
      setCargando(true);
      setError("");

      const { data, error: supabaseError } = await supabase
        .from("designaciones")
        .select(
          "id, jornada, orden_imagen, imagen_url, visible"
        )
        .eq("visible", true)
        .order("jornada", { ascending: true })
        .order("orden_imagen", { ascending: true });

      if (supabaseError) {
        setError(supabaseError.message);
        setDesignaciones([]);
        setCargando(false);
        return;
      }

      const datos = data ?? [];

      setDesignaciones(datos);

      if (datos.length > 0) {
        const ultimaJornada = Math.max(
          ...datos.map((designacion) => designacion.jornada)
        );

        setNumeroJornada(ultimaJornada);
      }

      setCargando(false);
    }

    cargarDesignaciones();
  }, []);

  const jornadas = useMemo<Jornada[]>(() => {
    return Array.from({ length: 38 }, (_, indice) => {
      const numero = indice + 1;

      return {
        numero,
        imagenes: designaciones.filter(
          (designacion) => designacion.jornada === numero
        ),
      };
    });
  }, [designaciones]);

  const jornadaActual =
    jornadas.find(
      (jornada) => jornada.numero === numeroJornada
    ) ?? jornadas[0];

  const imagenActual =
    jornadaActual.imagenes[indiceImagen] ?? null;
  const encuentrosJornada = useMemo(() =>
    matches.filter(p=>p.matchday===numeroJornada)
      .sort((a,b)=>(a.scheduledDate+"T"+(a.kickoffTime??"23:59")).localeCompare(b.scheduledDate+"T"+(b.kickoffTime??"23:59"))),
    [numeroJornada]);
  const fechasJornada = useMemo(() => [...new Set(encuentrosJornada.map(p=>p.scheduledDate))], [encuentrosJornada]);
  const partidosVisibles = fechaSeleccionada ? encuentrosJornada.filter(p=>p.scheduledDate===fechaSeleccionada) : encuentrosJornada;
  const fechaLarga = (date:string) => {
    const [y,m,d]=date.split("-").map(Number);
    return new Intl.DateTimeFormat("es-ES",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"})
      .format(new Date(Date.UTC(y,m-1,d)));
  };

  function seleccionarJornada(numero: number) {
    setNumeroJornada(numero);
    setFechaSeleccionada(null);
    setIndiceImagen(0);
  }

  function imagenAnterior() {
    setIndiceImagen((indiceActual) =>
      Math.max(indiceActual - 1, 0)
    );
  }

  function imagenSiguiente() {
    setIndiceImagen((indiceActual) =>
      Math.min(
        indiceActual + 1,
        jornadaActual.imagenes.length - 1
      )
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-100 px-3 py-6 sm:px-5 sm:py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-blue-300/20 blur-3xl" />

        <div className="absolute -right-32 top-[520px] h-96 w-96 rounded-full bg-indigo-300/20 blur-3xl" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(135deg, #0f172a 0, #0f172a 1px, transparent 1px, transparent 24px)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <header className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 px-7 py-9 text-white shadow-[0_24px_65px_rgba(15,23,42,0.28)] md:px-10 md:py-11">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" />

          <div className="pointer-events-none absolute bottom-0 right-16 h-32 w-72 -skew-x-12 bg-blue-500/10" />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-xl border border-white/10 bg-white/10 px-4 py-2 text-xs font-black tracking-widest backdrop-blur">
                DESIGNACIONES
              </span>

              <p className="text-sm font-black uppercase tracking-[0.28em] text-blue-300">
                Temporada 2026/2027
              </p>
            </div>

            <h1 className="mt-6 text-3xl font-black uppercase leading-tight sm:text-4xl md:text-6xl">
              Designaciones arbitrales
            </h1>

            <p className="mt-4 text-lg font-medium text-slate-300">
              Comité Técnico de Árbitros · LaLiga EA Sports
            </p>
          </div>
        </header>

        {cargando && (
          <p className="mt-10 text-center font-bold text-slate-600">
            Cargando designaciones...
          </p>
        )}

        {error && (
          <div className="mt-10 rounded-2xl bg-red-50 p-5 font-bold text-red-700">
            No se pudieron cargar las designaciones: {error}
          </div>
        )}

        {!cargando && !error && (
          <>
            <section className="mt-10 overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,23,42,0.12)]">
              <div className="relative flex items-center justify-between overflow-hidden border-b border-blue-900/20 bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 px-6 py-6 text-white md:px-8">
                <div className="pointer-events-none absolute right-8 top-1/2 h-28 w-28 -translate-y-1/2 rounded-full border-[18px] border-white/5" />

                <div className="relative">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-300">
                    Designaciones oficiales
                  </p>

                  <h2 className="mt-1 text-3xl font-black text-white">
                    Jornada {jornadaActual.numero}
                  </h2>
                </div>

                {jornadaActual.imagenes.length > 0 && (
                  <div className="relative rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-bold text-white backdrop-blur">
                    Imagen {indiceImagen + 1} de{" "}
                    {jornadaActual.imagenes.length}
                  </div>
                )}
              </div>

              <div className="flex min-h-[260px] items-center justify-center bg-slate-50 p-3 sm:min-h-[420px] sm:p-6 md:p-8">
                {imagenActual ? (
                  <img
                    src={`${STORAGE_URL}/${imagenActual.imagen_url}`}
                    alt={`Designación de la jornada ${jornadaActual.numero}, imagen ${
                      indiceImagen + 1
                    }`}
                    className="block h-auto max-h-[72vh] max-w-full object-contain"
                  />
                ) : (
                  <div className="px-6 py-20 text-center">
                    <div className="text-6xl">📅</div>

                    <p className="mt-5 text-2xl font-black text-slate-900">
                      Aún no hay designaciones
                    </p>

                    <p className="mt-3 text-slate-500">
                      Las imágenes de la Jornada{" "}
                      {jornadaActual.numero} aparecerán aquí cuando
                      sean publicadas.
                    </p>
                  </div>
                )}
              </div>

              {jornadaActual.imagenes.length > 1 && (
                <div className="border-t border-slate-200 px-6 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
                    <button
                      type="button"
                      disabled={indiceImagen === 0}
                      onClick={imagenAnterior}
                      className="rounded-full px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      ← Imagen anterior
                    </button>

                    <div className="flex gap-2">
                      {jornadaActual.imagenes.map(
                        (_, posicion) => (
                          <button
                            key={posicion}
                            type="button"
                            aria-label={`Ver imagen ${
                              posicion + 1
                            }`}
                            onClick={() =>
                              setIndiceImagen(posicion)
                            }
                            className={`h-3 w-3 rounded-full transition ${
                              posicion === indiceImagen
                                ? "bg-blue-700"
                                : "bg-slate-300 hover:bg-slate-400"
                            }`}
                          />
                        )
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={
                        indiceImagen ===
                        jornadaActual.imagenes.length - 1
                      }
                      onClick={imagenSiguiente}
                      className="rounded-full px-5 py-3 font-bold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      Imagen siguiente →
                    </button>
                  </div>
                </div>
              )}
            </section>

            <section className="mt-8 rounded-[30px] border border-slate-200 bg-white/70 p-4 shadow-[0_16px_45px_rgba(15,23,42,0.07)] sm:p-7">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                <div className="flex items-center gap-2">
                  <button type="button" disabled={numeroJornada<=1} onClick={()=>seleccionarJornada(numeroJornada-1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-bold text-blue-900 disabled:opacity-40">←</button>
                  <span className="min-w-[110px] text-center text-sm font-black text-blue-950 sm:text-base">Jornada {numeroJornada}</span>
                  <button type="button" disabled={numeroJornada>=38} onClick={()=>seleccionarJornada(numeroJornada+1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-bold text-blue-900 disabled:opacity-40">→</button>
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600">Ir a jornada
                  <select value={numeroJornada} onChange={e=>seleccionarJornada(Number(e.target.value))}
                    className="max-w-[120px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900">
                    {jornadas.map(j=><option key={j.numero} value={j.numero}>{j.numero}</option>)}
                  </select>
                </label>
              </div>
              <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-700">Designaciones por encuentro</p>
              <h2 className="mt-2 text-2xl font-black text-slate-950 sm:text-3xl">Equipo arbitral por partido</h2>
              <p className="mt-2 text-sm text-slate-600">Árbitro principal, dos asistentes, cuarto árbitro, VAR y AVAR.</p>
              <div aria-hidden="true" className="designacion-presentacion mt-5 flex items-center justify-between gap-1 overflow-hidden rounded-xl border border-blue-100 bg-gradient-to-r from-blue-950 via-blue-900 to-slate-950 px-3 py-3 text-center text-[10px] font-black uppercase tracking-wide text-white sm:px-5 sm:text-xs">
                <span className="designacion-rol">Árbitro</span><span className="text-blue-300">✦</span><span className="designacion-rol">Asistentes</span><span className="text-blue-300">✦</span><span className="designacion-rol">4.º árbitro</span><span className="text-blue-300">✦</span><span className="designacion-rol">VAR / AVAR</span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2" aria-label="Filtrar por fecha">
                <button type="button" onClick={()=>setFechaSeleccionada(null)}
                  aria-pressed={fechaSeleccionada===null}
                  className={`rounded-lg border px-3 py-2 text-sm font-bold transition ${fechaSeleccionada===null?"border-blue-700 bg-blue-700 text-white":"border-slate-200 bg-white text-slate-700 hover:border-blue-300"}`}>Todas las fechas</button>
                {fechasJornada.map(fecha=><button key={fecha} type="button" onClick={()=>setFechaSeleccionada(fecha)}
                  aria-pressed={fechaSeleccionada===fecha}
                  className={`rounded-lg border px-3 py-2 text-sm font-bold capitalize transition ${fechaSeleccionada===fecha?"border-blue-700 bg-blue-700 text-white":"border-slate-200 bg-white text-slate-700 hover:border-blue-300"}`}>{fechaLarga(fecha)}</button>)}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2"><p className="text-xs font-semibold text-slate-500">Mostrando {partidosVisibles.length} de los {encuentrosJornada.length} partidos de la jornada {numeroJornada}. La temporada completa tiene {matches.length} encuentros en 38 jornadas.</p><a href="/partidos" className="text-xs font-black text-blue-700 underline-offset-2 hover:underline">Ver calendario completo →</a></div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {partidosVisibles.map((partido, indice) => <article key={partido.id} style={{animationDelay:`${Math.min(indice,9)*90}ms`}} className="designacion-carta group min-w-0 rounded-[24px] border border-blue-900/20 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-3 sm:p-5 text-white shadow-[0_12px_35px_rgba(15,23,42,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:shadow-[0_20px_40px_rgba(15,23,42,0.22)]">
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 sm:flex-nowrap">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        {escudo(partido.homeTeam) && <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-sm sm:h-14 sm:w-14">
                          <img src={escudo(partido.homeTeam)!} alt={partido.homeTeam} className="h-full w-full object-contain" />
                        </div>}
                        <span className="min-w-0 flex-1 text-right text-sm font-black leading-tight sm:text-base">{partido.homeTeam}</span>
                      </div>
                      <span className="shrink-0 rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-xs font-black text-blue-200">VS</span>
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <span className="min-w-0 flex-1 text-sm font-black leading-tight sm:text-base">{partido.awayTeam}</span>
                        {escudo(partido.awayTeam) && <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-2 shadow-sm sm:h-14 sm:w-14">
                          <img src={escudo(partido.awayTeam)!} alt={partido.awayTeam} className="h-full w-full object-contain" />
                        </div>}
                      </div>
                    </div>
                    <p className="mt-3 border-t border-white/10 pt-3 text-xs font-bold tracking-wide text-blue-200">{partido.scheduledDate} · {partido.kickoffTime ?? "Hora pendiente"}</p>
                    <div className="designacion-equipo-revelar"><EquipoArbitralAmpliado matchId={partido.id} mostrarPrincipalVAR compacto /></div>
                  </article>)}
              </div>
            </section>

            <section className="mt-12">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-700">
                Seleccionar
              </p>

              <h2 className="mt-1 text-2xl font-black text-slate-950">
                Cambiar de jornada
              </h2>

              <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 md:grid-cols-8 lg:grid-cols-10">
                {jornadas.map((jornada) => {
                  const seleccionada =
                    jornada.numero === numeroJornada;

                  const tieneImagenes =
                    jornada.imagenes.length > 0;

                  return (
                    <button
                      key={jornada.numero}
                      type="button"
                      onClick={() =>
                        seleccionarJornada(jornada.numero)
                      }
                      className={`
                        relative rounded-2xl border px-3 py-4
                        text-center transition-all duration-200
                        ${
                          seleccionada
                            ? "border-blue-700 bg-blue-700 text-white shadow-lg"
                            : "border-slate-200 bg-white text-slate-900 hover:-translate-y-1 hover:border-blue-400"
                        }
                      `}
                    >
                      <span className="text-xs font-black uppercase tracking-wider opacity-70">
                        J
                      </span>

                      <span className="ml-1 text-lg font-black">
                        {jornada.numero}
                      </span>

                      <span
                        className={`
                          absolute right-2 top-2 h-2 w-2 rounded-full
                          ${
                            tieneImagenes
                              ? "bg-emerald-400"
                              : seleccionada
                              ? "bg-white/40"
                              : "bg-slate-300"
                          }
                        `}
                      />
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}