"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { matches } from "../data/matches";
import { teams } from "../data/teams";
import EstadoPartido from "../components/EstadoPartido";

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
  const [currentMatchday, setCurrentMatchday] = useState(1);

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

  const distribucion = useMemo(() => {
    const dias = new Map<string,number>();
    for (const partido of currentMatches) dias.set(partido.scheduledDate,(dias.get(partido.scheduledDate)??0)+1);
    return [...dias].sort(([a],[b])=>a.localeCompare(b)).map(([fecha,cantidad])=>({fecha,cantidad}));
  }, [currentMatches]);
  const mayorCantidad = Math.max(1,...distribucion.map(d=>d.cantidad));
  const conHora = currentMatches.filter(p=>p.kickoffTime && p.timeConfirmed).length;
  const equiposJornada = new Set(currentMatches.flatMap(p=>[p.homeTeam,p.awayTeam])).size;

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
        <header className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 px-6 py-9 text-white shadow-[0_20px_55px_rgba(15,23,42,0.18)] sm:px-10">
          <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[24px] border-white/5" />
          <p className="relative text-sm font-black uppercase tracking-[0.22em] text-blue-300">
            LaLiga EA Sports 2026/2027
          </p>

          <h1 className="relative mt-3 text-4xl font-black tracking-tight text-white md:text-5xl">
            Partidos
          </h1>

          <p className="relative mt-3 text-lg font-semibold text-slate-300">
            Calendario completo de la temporada
          </p>
        </header>

        {/* SELECTOR DE JORNADAS */}
        <section className="mt-7 rounded-[24px] border border-blue-100 bg-white p-3 shadow-[0_12px_36px_rgba(15,23,42,0.08)] sm:p-4">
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
                    className={`min-w-12 rounded-xl px-4 py-3 text-sm font-black transition-all duration-200 ${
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

        {/* PANEL GRÁFICO DE LA JORNADA */}
        <section aria-label="Resumen visual de la jornada" className="mt-5 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className="min-w-0 overflow-hidden rounded-[26px] border border-blue-900/20 bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 p-5 text-white shadow-[0_18px_42px_rgba(15,23,42,0.17)] sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-blue-300">Progreso de temporada</p>
                <p className="mt-2 text-3xl font-black tabular-nums sm:text-4xl">Jornada {currentMatchday}<span className="text-lg font-semibold text-slate-400"> / 38</span></p>
              </div>
              <span className="rounded-xl border border-blue-300/20 bg-blue-400/10 px-3 py-2 text-sm font-black tabular-nums text-blue-100">{Math.round(currentMatchday/38*100)} %</span>
            </div>
            <div role="img" aria-label={`Jornada ${currentMatchday} de 38`} className="mt-6 grid grid-cols-[repeat(38,minmax(0,1fr))] gap-[3px]">
              {Array.from({length:38},(_,i)=><div key={i} className={`h-5 rounded-[3px] transition-colors ${i+1===currentMatchday?"bg-cyan-300 ring-1 ring-white/70":i+1<currentMatchday?"bg-blue-500":"bg-white/15"}`} />)}
            </div>
            <div className="mt-3 flex justify-between text-[11px] font-bold text-slate-400">
              <span>J1 · Inicio</span><span>J38 · Final</span>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-white/10 pt-5">
              <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Partidos</p><p className="mt-1 text-2xl font-black tabular-nums">{currentMatches.length}</p></div>
              <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Equipos</p><p className="mt-1 text-2xl font-black tabular-nums">{equiposJornada}</p></div>
              <div><p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Hora confirmada</p><p className="mt-1 text-2xl font-black tabular-nums">{conHora}<span className="text-sm font-bold text-slate-400">/{currentMatches.length}</span></p></div>
            </div>
          </div>
          <div className="min-w-0 rounded-[26px] border border-blue-100 bg-white p-5 shadow-[0_12px_35px_rgba(15,23,42,0.08)] sm:p-6">
            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-blue-700">Distribución de partidos</p>
            <h3 className="mt-2 text-lg font-black text-slate-950">Encuentros por día</h3>
            {distribucion.length ? <div className="mt-6 flex h-36 items-end justify-around gap-2 border-b border-slate-200 pb-2">
              {distribucion.map(d=><div key={d.fecha} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className="text-sm font-black tabular-nums text-blue-900">{d.cantidad}</span>
                <div className="w-full max-w-[52px] rounded-t-lg bg-gradient-to-t from-blue-900 to-blue-400 transition-all"
                  style={{height:`${Math.max(14,d.cantidad/mayorCantidad*82)}px`}} />
              </div>)}
            </div> : <p className="mt-8 text-sm text-slate-500">Sin encuentros registrados.</p>}
            {distribucion.length>0&&<div className="mt-3 flex justify-around gap-2">
              {distribucion.map(d=><div key={d.fecha} className="min-w-0 flex-1 text-center text-[10px] font-bold capitalize text-slate-600 sm:text-xs">
                {formatMatchDate(d.fecha)}
              </div>)}
            </div>}
            <p className="mt-4 text-xs leading-5 text-slate-500">Cantidad de encuentros programados para cada fecha de la jornada.</p>
          </div>
        </section>

        {/* PARTIDOS */}
        <section
          key={currentMatchday}
          className="mt-6 grid min-w-0 items-stretch gap-5 md:grid-cols-2 xl:gap-6"
        >
          {currentMatches.map((match, indice) => {
            const homeTeam = getTeamData(match.homeTeam);
            const awayTeam = getTeamData(match.awayTeam);

            return (
              <article
                key={match.id}
                className="group flex min-w-0 h-full flex-col overflow-hidden rounded-[26px] border border-blue-100 bg-white shadow-[0_12px_40px_rgba(15,23,42,0.09)] transition-all duration-300 hover:-translate-y-1 hover:border-blue-400 hover:shadow-[0_24px_58px_rgba(37,99,235,0.16)]"
              >

                <div className="relative flex-1 p-4 sm:p-6">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-900 via-blue-500 to-blue-900" />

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
                  <div className="mt-6 grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-[20px] border border-slate-100 bg-gradient-to-b from-white to-blue-50/50 p-2.5 sm:gap-4 sm:p-4">

                    {/* LOCAL */}
                    <div className="flex min-w-0 flex-col items-center text-center">

                      <p className="flex min-h-[44px] w-full items-center justify-center break-words text-center text-xs font-black leading-tight text-slate-950 sm:min-h-12 sm:text-base xl:text-lg">
                        {match.homeTeam}
                      </p>

                      <div className="mt-3 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 sm:h-28 sm:w-28">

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
                    <div className="min-w-[66px] self-center rounded-xl border border-blue-100 bg-white px-2 py-3 text-center shadow-sm sm:min-w-[100px] sm:px-3">
                      <p className="text-xl font-black tabular-nums tracking-tight text-blue-950 sm:text-3xl">
                        {match.kickoffTime ?? "—"}
                      </p>
                    </div>

                    {/* VISITANTE */}
                    <div className="flex min-w-0 flex-col items-center text-center">

                      <p className="flex min-h-[44px] w-full items-center justify-center break-words text-center text-xs font-black leading-tight text-slate-950 sm:min-h-12 sm:text-base xl:text-lg">
                        {match.awayTeam}
                      </p>

                      <div className="mt-3 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-2xl bg-white p-2 shadow-sm ring-1 ring-slate-200 sm:h-28 sm:w-28">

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
                  <div className="mt-5 border-t border-slate-100 pt-4 text-center">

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
                  <div className="relative border-t border-slate-100 bg-gradient-to-b from-slate-100 to-slate-50 p-3">

                    <img
                      src={homeTeam.stadiumImage}
                      alt={homeTeam.stadium}
                      className="mx-auto block max-h-56 w-full rounded-xl object-contain sm:max-h-64"
                    />

                  </div>
                )}

                {/* BOTÓN */}
                <div className="mt-auto border-t border-slate-100 bg-white p-4 sm:p-5">

                  <Link
  href={`/partidos/${match.id}`}
  className="block w-full rounded-xl bg-blue-950 px-5 py-3 text-center text-sm font-black tracking-wide text-white transition group-hover:bg-blue-700 focus-visible:outline focus-visible:outline-4 focus-visible:outline-blue-400"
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