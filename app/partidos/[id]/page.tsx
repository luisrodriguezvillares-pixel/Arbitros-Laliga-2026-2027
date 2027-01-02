"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { usePartidosOficiales } from "../../data/horarios-compartidos";
import { teams } from "../../data/teams";
import { getRefereeById } from "../../data/referees";
import EquipoArbitralAmpliado from "../../components/EquipoArbitralAmpliado";
import EstadoPartido from "../../components/EstadoPartido";
import { getDerby } from "../../data/derbis";
import { supabase } from "../../../lib/supabase";
import { useEffect, useRef, useState } from "react";
import RefereeModal from "../../components/RefereeModal";
import VarModal from "../../components/VarModal";

const teamSlugByMatchName: Record<string, string> = {
  "Deportivo Alavés": "deportivo-alaves",
  "Getafe CF": "getafe-cf",
  "Atlético de Madrid": "atletico-de-madrid",
  "Málaga CF": "malaga-cf",
  "RC Celta": "celta",
  "CA Osasuna": "ca-osasuna",
  "RC Deportivo": "rc-deportivo",
  "Elche CF": "elche-cf",
  "RCD Espanyol de Barcelona": "rcd-espanyol-de-barcelona",
  "Levante UD": "levante-ud",
  "FC Barcelona": "fc-barcelona",
  "Athletic Club": "athletic-club",
  "R. Racing Club": "r-racing-club",
  "Villarreal CF": "villarreal-cf",
  "Real Madrid": "real-madrid",
  "Real Sociedad": "real-sociedad",
  "Sevilla FC": "sevilla-fc",
  "Rayo Vallecano": "rayo-vallecano",
  "Valencia CF": "valencia-cf",
  "Real Betis": "real-betis",
};

function getTeamData(teamName: string) {
  const slug = teamSlugByMatchName[teamName];

  if (!slug) return undefined;

  return teams.find((team) => team.slug === slug);
}

function formatFullDate(date: string) {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));
}

type ArbitroCampo = {
  id: number;
  nombre_apellidos: string;
  lugar_nacimiento: string;
  comite: string;
  fecha_nacimiento: string;
  temporadas_primera: number;
  fifa: boolean;
  fifa_desde: number | null;
  silbato: string;
  tarjetas: string;
  lleva_tarjetas: string;
  pitido_final: string;
  foto_url: string;
};

type ArbitroVar = {
  id: string;
  nombre: string;
  lugar_nacimiento: string;
  comite: string;
  fecha_nacimiento: string;
  temporadas_var: number;
  fifa: boolean;
  fifa_desde: number | null;
  foto_url: string;
};

export default function MatchDetailPage() {
  const matches = usePartidosOficiales();

  const params = useParams<{ id: string }>();

  const match = matches.find((item) => item.id === params.id);

  const [arbitroSeleccionado, setArbitroSeleccionado] =
  useState<ArbitroCampo | null>(null);

  const [varSeleccionado, setVarSeleccionado] =
  useState<ArbitroVar | null>(null);

  // La secuencia empieza al llegar a las tarjetas, no al abrir la página.
  const zonaArbitralRef = useRef<HTMLDivElement | null>(null);
  const [animarDesignacion, setAnimarDesignacion] = useState(false);
  useEffect(() => {
    const elemento = zonaArbitralRef.current;
    if (!elemento) return;
    if (typeof IntersectionObserver === "undefined") {
      setAnimarDesignacion(true);
      return;
    }
    const observador = new IntersectionObserver((entradas) => {
      if (entradas.some(entrada => entrada.isIntersecting)) {
        setAnimarDesignacion(true);
        observador.disconnect();
      }
    }, { threshold: 0.18 });
    observador.observe(elemento);
    return () => observador.disconnect();
  }, []);

  if (!match) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-xl font-black">Partido no encontrado</p>
      </main>
    );
  }

    const homeTeam = getTeamData(match.homeTeam);
  const awayTeam = getTeamData(match.awayTeam);
  const derby = getDerby(match.homeTeam, match.awayTeam);
  const clasico = (match.homeTeam === "Real Madrid" && match.awayTeam === "FC Barcelona") ||
    (match.homeTeam === "FC Barcelona" && match.awayTeam === "Real Madrid");

  const [refereeId, setRefereeId] = useState<string | null>(
    match.refereeId ?? null
  );

  const [varRefereeId, setVarRefereeId] = useState<string | null>(
    match.varRefereeId ?? null
  );

  useEffect(() => {
    const currentMatch = match;

    async function cargarDesignacion() {
      const { data, error } = await supabase
        .from("designaciones_arbitrales")
        .select("referee_id, var_referee_id")
        .eq("match_id", currentMatch.id)
        .maybeSingle();

      if (error) {
        console.error("Error cargando designación:", error);
        return;
      }

      if (data) {
        setRefereeId(data.referee_id ?? null);
        setVarRefereeId(data.var_referee_id ?? null);
      }
    }

    cargarDesignacion();
  }, [match]);

  const referee = getRefereeById(refereeId);
  const varReferee = getRefereeById(varRefereeId);

  return (
    <main
      className={`min-h-screen min-w-0 overflow-x-hidden bg-slate-950 text-white ${derby ? "derbi-detalle" : ""} ${derby?.conBlanco ? "derbi-con-blanco" : ""} ${derby?.granDerbi ? `derbi-gran gran-${derby.estilo}` : ""} ${clasico ? "clasico-detalle" : ""}`}
      style={derby ? ({
        "--derbi-local":derby.colorLocal,
        "--derbi-visitante":derby.colorVisitante,
      } as React.CSSProperties) : undefined}
    >
      {/* CABECERA */}
      <section className="partido-presentacion relative min-h-[480px] overflow-hidden sm:min-h-[560px]">
        {clasico && <div aria-hidden="true" className="clasico-resplandor pointer-events-none absolute inset-0 z-[1]" />}
        {/* Cortina de apertura televisiva. Decorativa y no interactiva. */}
        <div aria-hidden="true" className={`partido-intro-cortina pointer-events-none fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 ${derby ? "derbi-intro" : ""} ${clasico ? "clasico-intro" : ""}`}>
          <div className="partido-intro-luz absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-blue-300/15 to-transparent" />
          <div className="partido-intro-contenido relative flex flex-col items-center gap-3 text-center">
            <span className="text-[11px] font-black uppercase tracking-[0.42em] text-blue-300">{clasico ? "Real Madrid · FC Barcelona" : derby ? derby.nombre : "LaLiga EA Sports"}</span>
            <span className="text-4xl font-black uppercase tracking-[0.16em] text-white sm:text-6xl">{clasico ? "EL CLÁSICO" : derby ? (derby.granDerbi ? "GRAN DERBI" : "DERBI") : "EL PARTIDO"}</span>
            <span className={`h-[3px] w-32 rounded-full ${derby ? "derbi-barra-intro" : "bg-blue-400"}`} />
          </div>
        </div>
        {homeTeam?.stadiumImage && (
          <img
            src={homeTeam.stadiumImage}
            alt={homeTeam.stadium}
            className="partido-detalle-estadio absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className={`absolute inset-0 ${derby ? "bg-slate-950/70" : "bg-slate-950/70"}`} />
        <div className={`absolute inset-0 bg-gradient-to-t ${derby ? "from-slate-950 via-slate-950/45 to-transparent" : "from-slate-950 via-slate-950/40 to-slate-950/20"}`} />

        <div className="relative z-10 mx-auto max-w-6xl px-3 py-7 sm:px-6 sm:py-10">
          <Link
            href="/partidos"
            className="partido-detalle-entrada inline-flex items-center rounded-xl border border-white/15 bg-black/25 px-4 py-2 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10"
          >
            ← Volver a partidos
          </Link>

          {/* JORNADA Y FECHA */}
          <div className="partido-detalle-entrada mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-blue-300">
                LaLiga EA Sports · Jornada {match.matchday}
              </p>

              <p className="mt-2 text-lg font-semibold capitalize text-slate-200">
                {formatFullDate(match.scheduledDate)}
              </p>
            </div>

            <EstadoPartido partido={match} oscuro />
          </div>

          {clasico && (
            <div className="clasico-sello relative mx-auto mt-8 flex w-fit items-center gap-3 rounded-full border border-amber-300/45 bg-black/55 px-5 py-3 text-xs font-black uppercase tracking-[0.26em] text-amber-100 shadow-xl backdrop-blur-md sm:text-sm">
              <span aria-hidden="true" className="clasico-estrella">✦</span><span>El Clásico · Encuentro especial</span><span aria-hidden="true" className="clasico-estrella">✦</span>
            </div>
          )}
          {derby && (
            <div className="derbi-identidad relative mt-7 flex flex-wrap items-center justify-center gap-3 text-center">
              <span className="derbi-estrella" aria-hidden="true">✦</span>
              <span className="text-xs font-black uppercase tracking-[0.26em] sm:text-base">{derby.granDerbi ? `GRAN DERBI · ${derby.nombre}` : derby.nombre}</span>
              <span className="derbi-estrella" aria-hidden="true">✦</span>
            </div>
          )}
          {derby?.granDerbi && (
            <div aria-hidden="true" className={`gran-derbi-detalle-adornos gran-derbi-detalle-${derby.estilo} relative mx-auto mt-5 flex max-w-xl items-center gap-4`}>
              <span className="gran-derbi-linea flex-1" /><span className="gran-derbi-emblema">✦</span><span className="gran-derbi-linea flex-1" />
            </div>
          )}
          {/* EQUIPOS */}
          <div className="partido-detalle-marcador mt-10 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-[28px] border border-white/15 bg-slate-950/45 p-3 shadow-2xl backdrop-blur-md sm:mt-12 sm:gap-5 sm:p-8">
            {/* LOCAL */}
            <div className="partido-detalle-equipo partido-detalle-local flex min-w-0 flex-col items-center text-center">
              <div className="partido-detalle-escudo flex h-20 w-20 items-center justify-center rounded-2xl bg-white/95 p-3 shadow-2xl sm:h-36 sm:w-36 sm:rounded-3xl sm:p-4 lg:h-40 lg:w-40">
                {homeTeam?.crest && (
                  <img
                    src={homeTeam.crest}
                    alt={`Escudo de ${match.homeTeam}`}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <h1 className="mt-4 max-w-full break-words text-center text-xs font-black leading-snug sm:mt-5 sm:text-2xl lg:text-3xl">
                {match.homeTeam}
              </h1>
            </div>

            {/* HORA */}
            <div className="partido-detalle-hora min-w-[67px] rounded-xl border border-blue-300/20 bg-blue-950/70 px-2 py-4 text-center sm:min-w-[155px] sm:rounded-2xl sm:px-5 sm:py-5">
              <p className="text-lg font-black tabular-nums tracking-tight sm:text-5xl lg:text-6xl">
                {match.kickoffTime ?? "—"}
              </p>

              <div aria-hidden="true" className="partido-detalle-vs mt-3 flex items-center justify-center gap-2">
                <span className="h-px w-3 bg-blue-400/70 sm:w-6" />
                <span className="text-xs font-black uppercase tracking-[0.22em] text-blue-200 sm:text-lg">VS</span>
                <span className="h-px w-3 bg-blue-400/70 sm:w-6" />
              </div>
              <p className="mt-2 text-[10px] font-black uppercase tracking-[0.16em] text-slate-300 sm:text-sm">
                Hora
              </p>
            </div>

            {/* VISITANTE */}
            <div className="partido-detalle-equipo partido-detalle-visitante flex min-w-0 flex-col items-center text-center">
              <div className="partido-detalle-escudo flex h-20 w-20 items-center justify-center rounded-2xl bg-white/95 p-3 shadow-2xl sm:h-36 sm:w-36 sm:rounded-3xl sm:p-4 lg:h-40 lg:w-40">
                {awayTeam?.crest && (
                  <img
                    src={awayTeam.crest}
                    alt={`Escudo de ${match.awayTeam}`}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>

              <h1 className="mt-4 max-w-full break-words text-center text-xs font-black leading-snug sm:mt-5 sm:text-2xl lg:text-3xl">
                {match.awayTeam}
              </h1>
            </div>
          </div>

          {clasico && (
            <div aria-hidden="true" className="clasico-cinematica mx-auto mt-7 max-w-4xl">
              <div className="clasico-linea-izquierda" /><div className="clasico-rombo"><span>VS</span></div><div className="clasico-linea-derecha" />
            </div>
          )}
          {/* ESTADIO */}
          <div className="partido-detalle-estadio-nombre mt-9 text-center sm:mt-12">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-slate-300">
              Estadio
            </p>

            <p className="mt-2 break-words text-lg font-black sm:text-2xl">
              {homeTeam?.stadium ?? "Estadio pendiente"}
            </p>
          </div>

          {/* ÁRBITRO Y VAR */}
          <div ref={zonaArbitralRef} className={`partido-arbitraje-seccion mx-auto mt-10 max-w-5xl min-w-0 sm:mt-12 ${animarDesignacion ? "arbitraje-activo" : ""}`}>
            <div className="partido-arbitraje-titulo mb-5 flex items-center justify-center gap-3 sm:mb-8">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/30" />
              <div className="text-center">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200 sm:text-xs">Designación oficial registrada</p>
                <h2 className="mt-1 text-lg font-black uppercase tracking-[0.15em] text-white sm:text-2xl">Equipo arbitral</h2>
              </div>
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/30" />
            </div>
            <div className="grid min-w-0 grid-cols-2 gap-3 sm:gap-7">
            {/* ÁRBITRO PRINCIPAL */}
            <button
              type="button"
              disabled={!referee}
              onClick={async () => {
  if (!referee) return;

  const { data, error } = await supabase
    .from("arbitros")
    .select(`
      id,
      nombre_apellidos,
      lugar_nacimiento,
      comite,
      fecha_nacimiento,
      temporadas_primera,
      fifa,
      fifa_desde,
      silbato,
      tarjetas,
      lleva_tarjetas,
      pitido_final,
      foto_url
    `)
    .ilike("foto_url", `${referee.id}.%`)
    .maybeSingle();

  if (error) {
    console.error("Error cargando ficha del árbitro:", error);
    return;
  }

  if (data) {
    setArbitroSeleccionado(data);
  }
}}
              className="partido-detalle-arbitro partido-detalle-foto arbitro-card arbitro-card-principal group relative flex min-w-0 flex-col items-center overflow-hidden rounded-[24px] border border-blue-400/40 bg-gradient-to-b from-blue-950/85 via-slate-950/95 to-slate-950 px-2 py-5 text-center shadow-[0_24px_70px_rgba(0,0,0,.4)] transition sm:rounded-[30px] sm:px-6 sm:py-7 disabled:cursor-default"
            >
              <div className="arbitro-card-rol relative z-10 rounded-xl border border-blue-300/40 bg-blue-700 px-3 py-2 text-[10px] font-black uppercase tracking-[0.09em] text-white sm:px-6 sm:py-3 sm:text-sm">
                Árbitro principal
              </div>

              {referee ? (
                <>
                  <div className="partido-detalle-retrato arbitro-card-imagen relative z-10 mt-5 w-full max-w-[290px] overflow-hidden rounded-[20px] border-2 border-blue-400/70 bg-white shadow-2xl sm:mt-7 sm:rounded-[24px]">
                    <img
                      src={`/referees/principales/${referee.id}.png`}
                      alt={referee.name}
                      className="mx-auto h-36 w-full object-contain sm:h-64"
                    />
                  </div>

                  <p className="arbitro-card-nombre relative z-10 mt-5 max-w-full break-words text-sm font-black leading-tight text-white sm:mt-6 sm:text-2xl">
                    {referee.name}
                  </p>
                  <span className="arbitro-card-ver relative z-10 mt-auto pt-5 text-[10px] font-black uppercase tracking-[0.17em] text-blue-200 sm:text-xs">Ver ficha arbitral <span aria-hidden="true">↗</span></span>
                </>
              ) : (
                <p className="mt-6 text-sm font-bold text-slate-400">
                  Pendiente de designación
                </p>
              )}
            </button>

            {/* VAR */}
            <button
              type="button"
              disabled={!varReferee}
              onClick={async () => {
  if (!varReferee) return;

  const { data, error } = await supabase
    .from("arbitros_var")
    .select(`
      id,
      nombre,
      lugar_nacimiento,
      comite,
      fecha_nacimiento,
      temporadas_var,
      fifa,
      fifa_desde,
      foto_url
    `)
    .ilike("foto_url", `${varReferee.id}.%`)
    .maybeSingle();

  if (error) {
    console.error("Error cargando ficha VAR:", error);
    return;
  }

  if (data) {
    setVarSeleccionado(data);
  }
}}
              className="partido-detalle-var partido-detalle-foto arbitro-card arbitro-card-var group relative flex min-w-0 flex-col items-center overflow-hidden rounded-[24px] border border-emerald-400/40 bg-gradient-to-b from-emerald-950/85 via-slate-950/95 to-slate-950 px-2 py-5 text-center shadow-[0_24px_70px_rgba(0,0,0,.4)] transition sm:rounded-[30px] sm:px-6 sm:py-7 disabled:cursor-default"
            >
              <div className="arbitro-card-rol relative z-10 rounded-xl border border-emerald-300/40 bg-emerald-600 px-3 py-2 text-[10px] font-black uppercase tracking-[0.09em] text-white sm:px-6 sm:py-3 sm:text-sm">
                VAR
              </div>

              {varReferee ? (
                <>
                  <div className="partido-detalle-retrato arbitro-card-imagen relative z-10 mt-5 w-full max-w-[290px] overflow-hidden rounded-[20px] border-2 border-emerald-400/70 bg-white shadow-2xl sm:mt-7 sm:rounded-[24px]">
                    <img
                      src={`/referees/var/${varReferee.id}.png`}
                      alt={varReferee.name}
                      className="mx-auto h-36 w-full object-contain sm:h-64"
                    />
                  </div>

                  <p className="arbitro-card-nombre relative z-10 mt-5 max-w-full break-words text-sm font-black leading-tight text-white sm:mt-6 sm:text-2xl">
                    {varReferee.name}
                  </p>
                  <span className="arbitro-card-ver relative z-10 mt-auto pt-5 text-[10px] font-black uppercase tracking-[0.17em] text-emerald-200 sm:text-xs">Ver ficha VAR <span aria-hidden="true">↗</span></span>
                </>
              ) : (
                <p className="mt-6 text-sm font-bold text-slate-400">
                  Pendiente de designación
                </p>
              )}
            </button>
            </div>
          </div>
        </div>
      </section>

      <section className="partido-detalle-equipo-arbitral bg-slate-950 px-3 pb-6 sm:px-6">
        <EquipoArbitralAmpliado matchId={match.id} />
      </section>

      {/* OPCIONES */}
      <section className="mx-auto max-w-6xl px-3 py-10 sm:px-6 sm:py-12">
        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href={`/valoraciones?partido=${encodeURIComponent(match.id)}`}
            className="partido-detalle-opcion group min-w-0 rounded-3xl border border-blue-400/15 bg-gradient-to-br from-blue-950/60 to-slate-900 p-5 shadow-lg transition hover:-translate-y-1 hover:border-blue-400/50 hover:bg-blue-500/10 sm:p-8"
          >
            <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-300">
              Análisis arbitral
            </p>

            <h2 className="mt-3 text-3xl font-black">
              Valorar partido
            </h2>

            <p className="mt-4 leading-7 text-slate-300">
              Accede a los criterios de valoración del encuentro.
            </p>

            <span className="mt-7 inline-flex font-black text-blue-300">
              Abrir valoración →
            </span>
          </Link>

          <Link
            href={`/kit-selector?partido=${encodeURIComponent(match.id)}`}
            className="partido-detalle-opcion group min-w-0 rounded-3xl border border-blue-400/15 bg-gradient-to-br from-blue-950/60 to-slate-900 p-5 shadow-lg transition hover:-translate-y-1 hover:border-blue-400/50 hover:bg-blue-500/10 sm:p-8"
          >
            <p className="text-sm font-black uppercase tracking-[0.18em] text-blue-300">
              Equipaciones
            </p>

            <h2 className="mt-3 text-3xl font-black">
              Kit Selector
            </h2>

            <p className="mt-4 leading-7 text-slate-300">
              Selecciona las equipaciones del encuentro.
            </p>

            <span className="mt-7 inline-flex font-black text-blue-300">
              Ver equipaciones →
            </span>
          </Link>
        </div>
      </section>

      {/* FICHA COMPLETA DEL ÁRBITRO */}
{arbitroSeleccionado && (
  <RefereeModal
    arbitro={arbitroSeleccionado}
    fotoUrl={`/referees/principales/${arbitroSeleccionado.foto_url}`}
    onClose={() => setArbitroSeleccionado(null)}
  />
)}

{/* FICHA COMPLETA DEL VAR */}
{varSeleccionado && (
  <VarModal
    arbitroVar={varSeleccionado}
    fotoUrl={`/referees/var/${varSeleccionado.foto_url}`}
    onClose={() => setVarSeleccionado(null)}
  />
)}
    </main>
  );
}