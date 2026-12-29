"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { calcularNotaArbitral, obtenerDetalleArbitral } from "../../lib/notaArbitral";
import { matches } from "../data/matches";
import { referees } from "../data/referees";

type Vista = "general" | "luis-rodriguez-villares" | "rodrigo-hilla-blanc";
type Registro = {
  match_id: string;
  referee_id: string | null;
  valorador_id: string | null;
  criterios: Record<string, number> | null;
  decisiones_clave: { valor?: number; decision?: string; correccionTrasVAR?: boolean }[] | null;
  updated_at: string | null;
};
type Punto = { partido: string; jornada: number; nota: number; correccionesVAR: number };
const nombres: Record<Vista, string> = {
  general: "General (Luis + Hilla)",
  "luis-rodriguez-villares": "Luis",
  "rodrigo-hilla-blanc": "Hilla",
};
const principales = new Set([
  "adrian-cordero-vega","alejandro-hernandez-hernandez","alejandro-quintero-gonzalez",
  "carlos-muniz-munoz","cesar-soto-grado","francisco-jose-hernandez-maeso",
  "isidro-diaz-de-mera-escuderos","javier-alberola-rojas","jesus-gil-manzano",
  "jon-ander-gonzalez-esteban","jose-luis-munuera-montero","jose-maria-sanchez-martinez",
  "juan-martinez-munuera","luis-bestard-servera","manuel-jesus-orellana-cid",
  "mateo-busquets-ferrer","miguel-angel-ortiz-arias","miguel-sesma-espinosa",
  "ricardo-de-burgos-bengoetxea","victor-garcia-verdura",
]);
const fmt = (n: number) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function EstadisticasPage() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [vista, setVista] = useState<Vista>("general");
  const [arbitroId, setArbitroId] = useState("jose-luis-munuera-montero");
  const [comparado, setComparado] = useState("jesus-gil-manzano");
  useEffect(() => {
    let activo = true;
    async function cargar() {
      const { data, error: fallo } = await supabase.from("valoraciones")
        .select("match_id,referee_id,valorador_id,criterios,decisiones_clave,updated_at")
        .limit(5000);
      if (!activo) return;
      if (fallo) setError(fallo.message);
      else setRegistros((data ?? []) as Registro[]);
      setCargando(false);
    }
    void cargar();
    return () => { activo = false; };
  }, []);

  const datos = useMemo(() => {
    // Solo una valoración por árbitro, partido y valorador.
    const ultimos = new Map<string, Registro>();
    for (const registro of registros) {
      if (!registro.referee_id || !principales.has(registro.referee_id) ||
          (registro.valorador_id !== "luis-rodriguez-villares" && registro.valorador_id !== "rodrigo-hilla-blanc")) continue;
      const clave = [registro.referee_id, registro.match_id, registro.valorador_id].join("|");
      const anterior = ultimos.get(clave);
      if (!anterior || (registro.updated_at ?? "") >= (anterior.updated_at ?? "")) ultimos.set(clave, registro);
    }
    const agrupado = new Map<string, Map<string, Registro[]>>();
    for (const registro of ultimos.values()) {
      if (!registro.referee_id) continue;
      if (!agrupado.has(registro.referee_id)) agrupado.set(registro.referee_id, new Map());
      const porPartido = agrupado.get(registro.referee_id)!;
      if (!porPartido.has(registro.match_id)) porPartido.set(registro.match_id, []);
      porPartido.get(registro.match_id)!.push(registro);
    }
    return referees.filter(r => principales.has(r.id)).map(referee => {
      const partidos: Punto[] = [];
      for (const [matchId, valoraciones] of agrupado.get(referee.id) ?? new Map<string, Registro[]>()) {
        const seleccionadas = vista === "general" ? valoraciones : valoraciones.filter(v => v.valorador_id === vista);
        if (!seleccionadas.length) continue;
        const notas = seleccionadas.map(v => calcularNotaArbitral(v.criterios,v.decisiones_clave));
        const media = notas.reduce((s,n) => s+n,0)/notas.length;
        const correccionesVAR = seleccionadas.reduce((s,v) => s+Number(obtenerDetalleArbitral(v.criterios,v.decisiones_clave).correccionVAR),0);
        const match = matches.find(m => m.id === matchId);
        partidos.push({
          partido: match ? match.homeTeam + " – " + match.awayTeam : matchId,
          jornada: match?.matchday ?? 99,
          nota: media, correccionesVAR,
        });
      }
      partidos.sort((a,b) => a.jornada - b.jornada || a.partido.localeCompare(b.partido));
      const total = partidos.reduce((s,p) => s+p.nota,0);
      return {
        id: referee.id, nombre: referee.name, partidos,
        media: partidos.length ? total/partidos.length : null,
        mejor: partidos.length ? Math.max(...partidos.map(p=>p.nota)) : null,
        var: partidos.reduce((s,p)=>s+p.correccionesVAR,0),
      };
    });
  }, [registros,vista]);
  const actual = datos.find(d=>d.id===arbitroId) ?? datos[0];
  const rival = datos.find(d=>d.id===comparado) ?? datos[1];
  const conDatos = datos.filter(d=>d.media!==null);
  const ordenados = [...conDatos].sort((a,b)=>(b.media??0)-(a.media??0));
  const linea = actual?.partidos ?? [];
  const mediaActual = linea.length ? linea.reduce((s,p)=>s+p.nota,0)/linea.length : 0;
  const mejorPartido = linea.length ? [...linea].sort((a,b)=>b.nota-a.nota)[0] : null;
  const peorPartido = linea.length ? [...linea].sort((a,b)=>a.nota-b.nota)[0] : null;
  const tendencia = linea.length > 1 ? linea[linea.length-1].nota - linea[0].nota : null;
  const diferenciaMedias = actual?.media != null && rival?.media != null ? actual.media-rival.media : null;
  const promedio5 = (puntos:Punto[]) => puntos.length ?
    puntos.slice(-5).reduce((s,p)=>s+p.nota,0)/Math.min(puntos.length,5) : null;
  const formatear = (n:number|null) => n===null ? "—" : fmt(n);

  return <main className="min-h-screen min-w-0 overflow-x-hidden bg-gradient-to-b from-slate-950 via-[#0d2044] to-slate-950 px-3 py-7 text-white sm:px-7 sm:py-10">
    <div className="mx-auto max-w-7xl">
      <header className="relative overflow-hidden rounded-[30px] border border-blue-400/20 bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 p-7 shadow-2xl sm:p-10">
        <div className="absolute -right-14 -top-20 h-56 w-56 rounded-full border-[24px] border-blue-400/10" />
        <p className="relative text-xs font-black uppercase tracking-[0.25em] text-blue-300">LaLiga EA Sports · 2026/27</p>
        <h1 className="relative mt-3 break-words text-3xl font-black tracking-tight sm:text-5xl">Estadísticas arbitrales</h1>
        <p className="relative mt-3 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base">Evolución y comparativas calculadas con las valoraciones reales de la temporada. La vista general promedia las notas de Luis y Hilla por partido, sin contar cada encuentro dos veces.</p>
      </header>

      <section className="mt-7 flex min-w-0 flex-wrap items-end gap-4 rounded-[24px] border border-white/10 bg-white/5 p-4 sm:p-5">
        <label className="flex min-w-0 flex-1 flex-col gap-2 text-sm font-bold text-slate-200 sm:flex-none">Valoraciones
          <select value={vista} onChange={e=>setVista(e.target.value as Vista)}
            className="w-full max-w-full rounded-xl border border-blue-400/25 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400">
            {Object.entries(nombres).map(([v,n])=><option key={v} value={v}>{n}</option>)}
          </select>
        </label>
        <label className="flex min-w-0 flex-[2] flex-col gap-2 text-sm font-bold text-slate-200 sm:min-w-[220px]">Árbitro
          <select value={arbitroId} onChange={e=>setArbitroId(e.target.value)}
            className="w-full max-w-full rounded-xl border border-blue-400/25 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-400">
            {datos.map(d=><option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>
        </label>
      </section>

      {cargando && <p className="mt-8 rounded-xl border border-white/10 bg-white/5 p-6 text-slate-300" role="status">Cargando estadísticas reales…</p>}
      {error && <p className="mt-8 rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-red-200" role="alert">No se han podido consultar las valoraciones: {error}</p>}
      {!cargando && !error && <>
        <section className="mt-7 grid min-w-0 grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">
          {[
            ["Media de "+(actual?.nombre ?? "árbitro"),actual?.media===null?"—":fmt(actual?.media??0)],
            ["Partidos valorados",String(actual?.partidos.length??0)],
            ["Mejor nota",actual?.mejor===null?"—":fmt(actual?.mejor??0)],
            ["Partidos con corrección VAR",String(actual?.partidos.filter(p=>p.correccionesVAR>0).length??0)],
          ].map(([label,valor])=><div key={label} className="min-w-0 overflow-hidden rounded-[22px] border border-blue-400/15 bg-white/[0.065] p-3 shadow-lg sm:p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
            <p className="mt-3 break-words text-2xl font-black tabular-nums text-white sm:text-4xl">{valor}</p>
          </div>)}
        </section>

        {mejorPartido && peorPartido && (
          <section aria-label="Actuaciones destacadas" className="mt-7 grid min-w-0 gap-4 md:grid-cols-3">
            <article className="min-w-0 overflow-hidden rounded-[24px] border border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 via-slate-900/90 to-slate-950 p-5 shadow-xl sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-300">Mejor actuación</p>
              <p className="mt-3 text-4xl font-black tabular-nums text-white">{fmt(mejorPartido.nota)}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-emerald-400" style={{width:`${Math.min(100,mejorPartido.nota*10)}%`}} />
              </div>
              <p className="mt-4 text-xs font-black text-emerald-300">Jornada {mejorPartido.jornada}</p>
              <h3 className="mt-1 break-words text-sm font-bold leading-snug text-white">{mejorPartido.partido}</h3>
            </article>
            <article className="min-w-0 overflow-hidden rounded-[24px] border border-rose-400/20 bg-gradient-to-br from-rose-500/15 via-slate-900/90 to-slate-950 p-5 shadow-xl sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-rose-300">Nota más baja</p>
              <p className="mt-3 text-4xl font-black tabular-nums text-white">{fmt(peorPartido.nota)}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-rose-400" style={{width:`${Math.min(100,peorPartido.nota*10)}%`}} />
              </div>
              <p className="mt-4 text-xs font-black text-rose-300">Jornada {peorPartido.jornada}</p>
              <h3 className="mt-1 break-words text-sm font-bold leading-snug text-white">{peorPartido.partido}</h3>
            </article>
            <article className="min-w-0 overflow-hidden rounded-[24px] border border-blue-400/20 bg-gradient-to-br from-blue-500/20 via-slate-900/90 to-slate-950 p-5 shadow-xl sm:p-6">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">Evolución general</p>
              <p className={`mt-3 text-4xl font-black tabular-nums ${tendencia===null?"text-white":tendencia>0?"text-emerald-300":tendencia<0?"text-rose-300":"text-white"}`}>
                {tendencia===null?"—":`${tendencia>0?"+":""}${fmt(tendencia)}`}
              </p>
              <p className="mt-4 text-sm leading-6 text-slate-300">{tendencia===null?"Se necesitan al menos dos actuaciones valoradas.":tendencia>0?"La última nota mejora la primera.":tendencia<0?"La última nota está por debajo de la primera.":"La última nota es igual a la primera."}</p>
              <p className="mt-2 text-xs text-slate-500">Comparación entre primera y última actuación valoradas</p>
            </article>
          </section>
        )}

        <section className="mx-auto mt-7 max-w-5xl overflow-hidden rounded-[28px] border border-blue-400/15 bg-slate-900/80 shadow-[0_20px_55px_rgba(2,6,23,0.3)]">
          <div className="border-b border-white/10 bg-gradient-to-r from-blue-950/70 to-slate-900/80 px-5 py-6 sm:px-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">Rendimiento por partido</p>
                <h2 className="mt-2 text-xl font-black leading-snug text-white sm:text-2xl">{actual?.nombre}</h2>
                <p className="mt-2 text-sm text-slate-400">{linea.length} {linea.length === 1 ? "partido valorado" : "partidos valorados"} · Escala de 0 a 10</p>
              </div>
              {linea.length > 0 && <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-5 py-3 text-center">
                <p className="text-[11px] font-black uppercase tracking-widest text-amber-200">Nota media</p>
                <p className="mt-1 text-3xl font-black tabular-nums text-white">{fmt(mediaActual)}</p>
              </div>}
            </div>
          </div>
          {linea.length ? <div className="space-y-3 p-4 sm:p-7">
            {linea.map((p,i) => {
              const anchura = Math.max(0,Math.min(100,p.nota*10));
              const anterior = i === 0 ? null : linea[i-1].nota;
              const cambio = anterior === null ? null : p.nota-anterior;
              return <article key={i} className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.035] p-4 transition-colors hover:border-blue-400/40 hover:bg-white/[0.07] sm:p-5">
                <div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-300">Jornada {p.jornada}</p>
                    <h3 className="mt-1 break-words text-sm font-bold leading-snug text-white sm:text-base">{p.partido}</h3>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {cambio !== null && <span className={`rounded-lg px-2 py-1 text-xs font-bold tabular-nums ${cambio>0?"bg-emerald-500/10 text-emerald-300":cambio<0?"bg-rose-500/10 text-rose-300":"bg-white/10 text-slate-300"}`}>
                      {cambio>0?"+":""}{cambio.toLocaleString("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2})}
                    </span>}
                    <span className="rounded-xl border border-blue-400/25 bg-blue-400/10 px-3 py-1.5 text-xl font-black tabular-nums text-white sm:text-2xl">{fmt(p.nota)}</span>
                  </div>
                </div>
                <div className="mt-4">
                  <div role="img" aria-label={`Nota ${fmt(p.nota)} sobre 10`} className="relative h-4 w-full overflow-hidden rounded-full bg-slate-950 ring-1 ring-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-blue-700 via-blue-500 to-cyan-300 transition-[width] duration-500"
                      style={{width:`${anchura}%`}} />
                    <div className="absolute inset-y-0 w-0.5 bg-amber-300/90"
                      style={{left:`${Math.min(99.5,Math.max(0,mediaActual*10))}%`}} />
                  </div>
                  <div className="mt-2 flex justify-between text-[11px] font-semibold text-slate-500">
                    <span>0</span><span className="text-amber-200">Marca amarilla: media</span><span>10</span>
                  </div>
                </div>
              </article>;
            })}
            <p className="px-1 text-xs leading-relaxed text-slate-400">Las barras muestran las notas reales de cada partido. El cambio indica la diferencia respecto al partido anterior valorado.</p>
          </div> : <p className="m-5 rounded-xl border border-dashed border-white/20 p-7 text-center text-slate-400">Todavía no hay valoraciones de este árbitro en la vista seleccionada.</p>}
        </section>

        <section className="mt-7 grid min-w-0 gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-5 shadow-xl sm:p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">Comparar árbitros</p>
            <h2 className="mt-2 text-2xl font-black">Notas medias</h2>
            <label className="mt-5 block text-sm font-bold text-slate-300">Comparar con
              <select value={comparado} onChange={e=>setComparado(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-slate-950 px-4 py-3 text-white">
                {datos.map(d=><option key={d.id} value={d.id}>{d.nombre}</option>)}
              </select>
            </label>
            <div className="comparador-duelo mt-5 grid grid-cols-3 items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/70 px-3 py-5 text-center sm:px-5">
              <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wider text-blue-300">Árbitro A</p>
                <p className="mt-2 truncate text-xs font-black sm:text-sm" title={actual?.nombre}>{actual?.nombre}</p>
                <p className="mt-2 text-2xl font-black tabular-nums text-blue-300 sm:text-4xl">{formatear(actual?.media??null)}</p></div>
              <div><span className="comparador-vs block text-xl font-black sm:text-3xl">VS</span><p className="mt-2 text-[10px] font-bold uppercase text-slate-400">Dif. media</p>
                <p className="mt-1 text-sm font-black tabular-nums">{diferenciaMedias===null?"—":(diferenciaMedias>0?"+":"")+fmt(diferenciaMedias)}</p></div>
              <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-wider text-emerald-300">Árbitro B</p>
                <p className="mt-2 truncate text-xs font-black sm:text-sm" title={rival?.nombre}>{rival?.nombre}</p>
                <p className="mt-2 text-2xl font-black tabular-nums text-emerald-300 sm:text-4xl">{formatear(rival?.media??null)}</p></div>
            </div>
            <div className="comparador-indicadores mt-3 grid grid-cols-2 gap-3 text-center">
              {[actual,rival].map((persona,i)=><div key={i} className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Últimos 5 valorados</p>
                <p className={`mt-1 text-xl font-black tabular-nums ${i===0?"text-blue-300":"text-emerald-300"}`}>{formatear(promedio5(persona?.partidos??[]))}</p>
                <p className="text-[10px] text-slate-400">{persona?.partidos.length??0} partidos en total</p>
              </div>)}
            </div>
            {[actual,rival].filter((d): d is NonNullable<typeof d> => Boolean(d)).map((d,i)=><div key={i} className="mt-5">
              <div className="flex min-w-0 flex-wrap justify-between gap-2 text-sm"><span className="font-bold">{d.nombre}</span>
                <span className="font-black tabular-nums">{d.media===null?"Sin notas":fmt(d.media)}</span></div>
              <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/10">
                <div className={i===0?"h-full rounded-full bg-blue-400":"h-full rounded-full bg-emerald-400"}
                  style={{width:`${(d.media??0)*10}%`}} />
              </div>
              <p className="mt-1 text-xs text-slate-500">{d.partidos.length} partidos valorados</p>
            </div>)}
          </div>
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-5 shadow-xl sm:p-7">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">Temporada 2026/27</p>
            <h2 className="mt-2 text-2xl font-black">Mejores medias</h2>
            {ordenados.length ? <div className="mt-5 space-y-3">
              {ordenados.slice(0,5).map((d,i)=><div key={d.id} className="flex items-center gap-3">
                <span className="w-6 text-center text-sm font-black text-blue-300">{i+1}</span>
                <div className="min-w-0 flex-1"><div className="flex min-w-0 flex-wrap justify-between gap-2 text-sm"><span className="truncate font-semibold">{d.nombre}</span><b>{fmt(d.media!)}</b></div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-blue-500" style={{width:`${d.media!*10}%`}} />
                  </div></div>
              </div>)}
            </div>:<p className="mt-6 text-slate-400">No hay valoraciones registradas todavía.</p>}
          </div>
        </section>
      </>}
    </div>
  </main>;
}
