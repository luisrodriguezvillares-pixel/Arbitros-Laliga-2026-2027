"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePartidosOficiales } from "../data/horarios-compartidos";
import { teams } from "../data/teams";
import EstadoPartido from "../components/EstadoPartido";
import { getDerby } from "../data/derbis";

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

  if (!slug) {
    return undefined;
  }

  return teams.find((team) => team.slug === slug);
}

/*
  Algunos PNG del PowerPoint contienen margen interior.
  Aquí igualamos su tamaño VISUAL sin modificar el archivo original.
*/
function getCrestScale(slug?: string) {
  const scales: Record<string, number> = {
    "getafe-cf": 1.15,
  };
  
  if (!slug) {
    return 1;
  }

  return scales[slug] ?? 1;
}

function formatMatchDate(date: string) {
  return new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${date}T12:00:00`));
}

export default function PartidosPage() {
  const matches = usePartidosOficiales();

  const [currentMatchday, setCurrentMatchday] = useState(1);
  const [mostrarTodosDerbis, setMostrarTodosDerbis] = useState(false);

  const derbisTemporada = useMemo(() => matches
    .filter(partido => Boolean(getDerby(partido.homeTeam, partido.awayTeam)))
    .sort((a,b) => a.scheduledDate.localeCompare(b.scheduledDate) ||
      (a.kickoffTime ?? "").localeCompare(b.kickoffTime ?? "")), []);


  const currentMatches = useMemo(() => {
    return matches
      .filter((match) => match.matchday === currentMatchday)
      .sort((firstMatch, secondMatch) => {
        const firstDateTime =
          `${firstMatch.scheduledDate}T${firstMatch.kickoffTime ?? "23:59"}`;

        const secondDateTime =
          `${secondMatch.scheduledDate}T${secondMatch.kickoffTime ?? "23:59"}`;

        return firstDateTime.localeCompare(secondDateTime);
      });
  }, [currentMatchday]);

  function goToPreviousMatchday() {
    setCurrentMatchday((current) => Math.max(1, current - 1));
  }

  function goToNextMatchday() {
    setCurrentMatchday((current) => Math.min(38, current + 1));
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 via-white to-blue-50/50 px-3 py-7 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-7xl">

        {/* CABECERA */}
        <header className="partidos-hero relative overflow-hidden rounded-[30px] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 px-6 py-9 text-white shadow-[0_20px_55px_rgba(15,23,42,0.18)] sm:px-10">
          <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[24px] border-white/5" />
          <p className="relative text-sm font-black uppercase tracking-[0.22em] text-blue-300">
            LaLiga EA Sports 2026/2027
          </p>

          <h1 className="partidos-titulo relative mt-3 text-4xl font-black tracking-tight text-white md:text-5xl">
            Partidos
          </h1>

          <p className="relative mt-3 text-lg font-semibold text-slate-300">
            Calendario completo de la temporada
          </p>
        </header>

        {/* SELECTOR DE JORNADAS */}
        <section className="partidos-selector mt-7 rounded-[24px] border border-blue-100 bg-white p-3 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-4">
          <div className="flex items-center gap-3">

            <button
              type="button"
              onClick={goToPreviousMatchday}
              disabled={currentMatchday === 1}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl font-black text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              ←
            </button>

            <div className="flex flex-1 gap-2 overflow-x-auto py-1">
              {Array.from({ length: 38 }, (_, index) => index + 1).map(
                (matchday) => (
                  <button
                    key={matchday}
                    type="button"
                    onClick={() => setCurrentMatchday(matchday)}
                    className={`partidos-jornada-boton min-w-12 rounded-xl px-4 py-3 text-sm font-black transition-all duration-200 ${
                      currentMatchday === matchday
                        ? "bg-blue-700 text-white shadow-md"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    J{matchday}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              onClick={goToNextMatchday}
              disabled={currentMatchday === 38}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-xl font-black text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              →
            </button>

          </div>
        </section>

        {/* TODOS LOS DERBIS: vista de temporada con acceso directo a ida y vuelta */}
        <section className="mt-5 overflow-hidden rounded-[24px] border border-blue-100 bg-white shadow-[0_12px_36px_rgba(15,23,42,0.07)]">
          <button type="button" aria-expanded={mostrarTodosDerbis}
            onClick={()=>setMostrarTodosDerbis(valor=>!valor)}
            className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left transition hover:bg-blue-50/60 sm:px-6">
            <span className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-950 text-xl text-white" aria-hidden="true">⚽</span>
              <span className="min-w-0">
                <span className="block text-base font-black text-slate-950 sm:text-lg">Todos los derbis de la temporada</span>
                <span className="mt-1 block text-xs font-semibold text-slate-500">{derbisTemporada.length} encuentros en el calendario · ida y vuelta</span>
              </span>
            </span>
            <span className="shrink-0 rounded-xl bg-blue-950 px-3 py-2 text-xs font-black text-white sm:px-4">
              {mostrarTodosDerbis ? "Ocultar −" : "Ver todos +"}
            </span>
          </button>
          {mostrarTodosDerbis && (
            <div className="border-t border-slate-100 p-3 sm:p-5">
              <p className="mb-4 text-sm leading-6 text-slate-600">Elige un encuentro para abrir su ficha especial. Los colores identifican a los dos clubes de cada derbi.</p>
              <div className="grid gap-3 md:grid-cols-2">
                {derbisTemporada.map(partido=>{
                  const derby=getDerby(partido.homeTeam,partido.awayTeam);
                  if(!derby) return null;
                  return (
                    <Link key={partido.id} href={`/partidos/${partido.id}`}
                      className={`derbi-catalogo group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg ${derby.conBlanco ? "derbi-con-blanco" : ""} ${derby.granDerbi ? `derbi-gran gran-${derby.estilo}` : ""}`}
                      style={{"--derbi-local":derby.colorLocal,"--derbi-visitante":derby.colorVisitante} as React.CSSProperties}>
                      <div className="derbi-catalogo-franja h-1 w-full" />
                      <div className="flex min-w-0 items-center gap-3 px-3 py-3 sm:px-4">
                        <span className="flex min-w-[54px] shrink-0 flex-col items-center rounded-lg bg-slate-100 px-2 py-2 text-xs font-black text-slate-700">
                          J{partido.matchday}
                          <span className="mt-1 text-[10px] font-medium text-slate-500">{partido.kickoffTime ?? "—"}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-700">{derby.granDerbi ? "GRAN DERBI · " : ""}{derby.nombre}</span>
                          <span className="mt-1 block text-sm font-black leading-snug text-slate-900">{partido.homeTeam} – {partido.awayTeam}</span>
                          <span className="mt-1 block text-xs font-semibold capitalize text-slate-500">{formatMatchDate(partido.scheduledDate)}</span>
                        </span>
                        <span className="shrink-0 text-xl text-blue-700 transition group-hover:translate-x-1" aria-hidden="true">→</span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* INFORMACIÓN DE JORNADA */}
        <section className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">
              Jornada seleccionada
            </p>

            <h2 className="mt-1 text-3xl font-black text-slate-950">
              Jornada {currentMatchday}
            </h2>
          </div>

          <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-blue-700">
            {currentMatches.length} partidos
          </span>
        </section>

        {/* PARTIDOS */}
        <section
          key={currentMatchday}
          className="mt-6 grid min-w-0 items-stretch gap-5 md:grid-cols-2 xl:gap-6"
        >
          {currentMatches.map((match, indice) => {
            const homeTeam = getTeamData(match.homeTeam);
            const awayTeam = getTeamData(match.awayTeam);
            const derby = getDerby(match.homeTeam, match.awayTeam);
            const clasico = (match.homeTeam === "Real Madrid" && match.awayTeam === "FC Barcelona") ||
              (match.homeTeam === "FC Barcelona" && match.awayTeam === "Real Madrid");

            return (
              <article
                key={match.id}
                className={`partidos-card-entrada group flex min-w-0 h-full flex-col overflow-hidden rounded-[26px] border border-blue-100 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.09)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-400 hover:shadow-[0_24px_58px_rgba(37,99,235,0.16)] ${derby ? "derbi-tarjeta" : ""} ${derby?.conBlanco ? "derbi-con-blanco" : ""} ${derby?.granDerbi ? `derbi-gran gran-${derby.estilo}` : ""} ${clasico ? "clasico-tarjeta" : ""}`}
                style={derby ? ({
                  animationDelay:`${Math.min(indice,12)*65}ms`,
                  "--derbi-local":derby.colorLocal,
                  "--derbi-visitante":derby.colorVisitante,
                } as React.CSSProperties) : {animationDelay:`${Math.min(indice,12)*65}ms`}}
              >

                <div className="especial-tarjeta-cuerpo relative flex-1 p-4 sm:p-6">
                  {(clasico || derby?.granDerbi) && <div aria-hidden="true" className="especial-marco-visual pointer-events-none absolute inset-0" />}
                  {clasico && (
                    <div className="clasico-tarjeta-cabecera relative z-10 mb-5 overflow-hidden rounded-2xl border border-[#d6bb82]/55 bg-[#071226] px-4 py-4 text-center text-white">
                      <span className="clasico-tarjeta-luces pointer-events-none absolute inset-0" aria-hidden="true" />
                      <p className="relative text-[10px] font-black uppercase tracking-[0.3em] text-[#edcf91]">LaLiga · Partido de máxima rivalidad</p>
                      <h3 className="clasico-tarjeta-titulo relative mt-2 text-3xl font-black uppercase tracking-[0.14em] sm:text-4xl">EL CLÁSICO</h3>
                      <div className="clasico-tarjeta-division relative mx-auto mt-3 h-1 max-w-[220px] rounded-full" />
                    </div>
                  )}
                  {derby?.granDerbi && (
                    <div className={`gran-derbi-cabecera gran-derbi-cabecera-${derby.estilo} relative z-10 mb-5 overflow-hidden rounded-2xl px-3 py-4 text-center`}>
                      <span aria-hidden="true" className="gran-derbi-ornamento">✦</span>
                      <p className="relative text-[10px] font-black uppercase tracking-[0.22em]">Gran acontecimiento</p>
                      <h3 className="relative mt-1 text-xl font-black uppercase tracking-[0.12em] sm:text-2xl">{derby.nombre}</h3>
                      <span aria-hidden="true" className="gran-derbi-ornamento">✦</span>
                    </div>
                  )}
                  <div className={`pointer-events-none absolute inset-x-0 top-0 h-1 ${clasico ? "clasico-franja" : derby ? "derbi-franja" : "bg-gradient-to-r from-blue-900 via-blue-500 to-blue-900"}`} />

                  {derby && !derby.granDerbi && (
                    <div className="derbi-cinta relative z-10 mb-4 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-xs font-black uppercase tracking-[0.12em]">
                      <span aria-hidden="true">✦</span>
                      <span>{derby.granDerbi ? `GRAN DERBI · ${derby.nombre}` : derby.nombre}</span>
                      <span className="ml-auto text-[10px] tracking-[0.2em]">{derby.granDerbi ? "★" : "DERBI"}</span>
                    </div>
                  )}
                  {/* JORNADA + ESTADO */}
                  <div className="pointer-events-none absolute right-4 top-4 select-none text-7xl font-black tabular-nums text-blue-900 opacity-[0.055]" aria-hidden="true">{String(indice+1).padStart(2,"0")}</div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                        Jornada {match.matchday}
                      </p>

                      <p className="mt-2 text-sm font-bold capitalize text-slate-700">
                        {formatMatchDate(match.scheduledDate)}
                      </p>
                    </div>

                    <EstadoPartido partido={match} />
                  </div>

                  {/* EQUIPOS */}
                  <div className={`partidos-marcador mt-6 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-[20px] border border-slate-100 bg-gradient-to-b from-white to-blue-50/50 p-2.5 sm:gap-4 sm:p-4 ${derby ? "derbi-marcador-tarjeta" : ""} ${clasico ? "clasico-marcador-tarjeta" : ""}`}>

                    {/* LOCAL */}
                    <div className="flex min-w-0 flex-col items-center text-center">

                      <p className="flex min-h-[44px] w-full items-center justify-center break-words text-center text-xs font-black leading-tight text-slate-950 sm:min-h-12 sm:text-base xl:text-lg">
                        {match.homeTeam}
                      </p>

                      <div className="partidos-escudo mt-3 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 sm:h-28 sm:w-28">

                        {homeTeam?.crest ? (
                          <img
                            src={homeTeam.crest}
                            alt={`Escudo de ${match.homeTeam}`}
                            className="h-full w-full object-contain"
                            style={{
                              transform: `scale(${getCrestScale(
                                homeTeam.slug
                              )})`,
                            }}
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-400">
                            Sin escudo
                          </span>
                        )}

                      </div>
                    </div>

                    {/* HORA */}
                    <div className={`partidos-hora min-w-[66px] self-center rounded-xl border border-blue-100 bg-white px-2 py-3 text-center shadow-sm sm:min-w-[100px] sm:px-3 ${derby ? "derbi-hora-tarjeta" : ""} ${clasico ? "clasico-hora-tarjeta" : ""}`}>
                      <p className="text-xl font-black tabular-nums tracking-tight text-blue-950 sm:text-3xl">
                        {match.kickoffTime ?? "—"}
                      </p>
                    </div>

                    {/* VISITANTE */}
                    <div className="flex min-w-0 flex-col items-center text-center">

                      <p className="flex min-h-[44px] w-full items-center justify-center break-words text-center text-xs font-black leading-tight text-slate-950 sm:min-h-12 sm:text-base xl:text-lg">
                        {match.awayTeam}
                      </p>

                      <div className="partidos-escudo mt-3 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 sm:h-28 sm:w-28">

                        {awayTeam?.crest ? (
                          <img
                            src={awayTeam.crest}
                            alt={`Escudo de ${match.awayTeam}`}
                            className="h-full w-full object-contain"
                            style={{
                              transform: `scale(${getCrestScale(
                                awayTeam.slug
                              )})`,
                            }}
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-400">
                            Sin escudo
                          </span>
                        )}

                      </div>
                    </div>

                  </div>

                  {/* ESTADIO */}
                  <div className="especial-estadio-texto mt-5 border-t border-slate-100 pt-4 text-center">

                    <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                      Estadio
                    </p>

                    <p className="mt-1 break-words text-sm font-bold text-slate-700 sm:text-base">
                      {homeTeam?.stadium ?? "Estadio pendiente"}
                    </p>

                  </div>
                </div>

                {/* FOTO DEL ESTADIO COMPLETA */}
                {homeTeam?.stadiumImage && (
                  <div className="especial-estadio-zona relative border-t border-slate-100 bg-gradient-to-b from-slate-100 to-slate-50 p-3">

                    <img
                      src={homeTeam.stadiumImage}
                      alt={homeTeam.stadium}
                      className="partidos-estadio mx-auto block max-h-56 w-full rounded-xl object-contain sm:max-h-64"
                    />

                  </div>
                )}

                {/* BOTÓN */}
                <div className="especial-boton-zona mt-auto border-t border-slate-100 bg-white p-4 sm:p-5">

                  <Link
  href={`/partidos/${match.id}`}
  className={`partidos-enlace block w-full rounded-xl bg-blue-950 px-5 py-3 text-center text-sm font-black tracking-wide text-white transition group-hover:bg-blue-700 focus-visible:outline focus-visible:outline-4 focus-visible:outline-blue-400 ${derby ? "derbi-enlace" : ""} ${clasico ? "clasico-enlace" : ""}`}
>
  Ver partido
</Link> 
                </div>

              </article>
            );
          })}
        </section>

      </div>
    </main>
  );
}