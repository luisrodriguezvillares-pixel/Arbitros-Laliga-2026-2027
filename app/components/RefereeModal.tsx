"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { matches } from "../data/matches";
import { referees } from "../data/referees";
import { calcularNotaArbitral } from "../../lib/notaArbitral";
import Link from "next/link";
import { datosSilbatos2027, munequerasIniciales2027 } from "../data/materialArbitros2027";

type ArbitroDetalle = {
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

type RefereeModalProps = {
  arbitro: ArbitroDetalle;
  fotoUrl: string;
  onClose: () => void;
};

function calcularEdad(fechaNacimiento: string) {
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`);
  const hoy = new Date();

  let edad = hoy.getFullYear() - nacimiento.getFullYear();

  const noHaCumplido =
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() &&
      hoy.getDate() < nacimiento.getDate());

  if (noHaCumplido) edad--;

  return edad;
}

function formatearFecha(fecha: string) {
  const [anio, mes, dia] = fecha.split("-");
  return `${dia}/${mes}/${anio}`;
}

export default function RefereeModal({
  arbitro,
  fotoUrl,
  onClose,
}: RefereeModalProps) {
  const edad = calcularEdad(arbitro.fecha_nacimiento);
  const nombreNormalizado = (t: string) => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g,"").replace(/ +/g," ").trim();
  const idArbitro = referees.find(r=>nombreNormalizado(r.name)===nombreNormalizado(arbitro.nombre_apellidos))?.id ?? null;
  const [silbatoImagenError, setSilbatoImagenError] = useState(false);
  useEffect(() => { setSilbatoImagenError(false); }, [idArbitro]);
  const [llevaMunequera, setLlevaMunequera] = useState(() => {
    const id = referees.find(r => r.name === arbitro.nombre_apellidos)?.id;
    return id ? munequerasIniciales2027.has(id) : false;
  });
  const [errorMunequera, setErrorMunequera] = useState("");
  const [resumen, setResumen] = useState<{ partidos: number; media: number | null; mejor: number | null; ultimo: string | null } | null>(null);
  const [cargandoResumen, setCargandoResumen] = useState(true);

  useEffect(() => {
    let cancelado = false;
    const fichaInicial = referees.find(r => r.name === arbitro.nombre_apellidos);
    setLlevaMunequera(fichaInicial ? munequerasIniciales2027.has(fichaInicial.id) : false);
    setErrorMunequera("");

    async function consultarUltimaMunequera() {
      const normalizar = (texto: string) => texto.normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();

      const ficha = referees.find(r =>
        normalizar(r.name) === normalizar(arbitro.nombre_apellidos));
      if (!ficha) return;

      // Se consulta directamente el material confirmado; desde ahora cada
      // guardado incluye el ID del árbitro para no depender de otra tabla.
      const [respuestaMaterial, respuestaDesignaciones] = await Promise.all([
        supabase.from("equipaciones_partido")
          .select("match_id,seleccion,updated_at")
          .order("updated_at", { ascending: false })
          .limit(1000),
        supabase.from("designaciones_arbitrales")
          .select("match_id,referee_id")
          .eq("referee_id", ficha.id),
      ]);
      if (cancelado) return;
      if (respuestaMaterial.error) {
        setErrorMunequera("No se pudo consultar la muñequera: " + respuestaMaterial.error.message);
        return;
      }

      // Compatibilidad con los registros anteriores, que solo incluían
      // información del kit y no el identificador en seleccion.
      const partidosAsignados = new Set(
        matches.filter(m => m.refereeId === ficha.id).map(m => m.id)
      );
      for (const designacion of respuestaDesignaciones.data ?? []) {
        partidosAsignados.add(designacion.match_id);
      }

      const registros = respuestaMaterial.data ?? [];
      const ultimo = registros.find(r => {
        const seleccion = r.seleccion as {
          refereeId?: string | null;
          material?: { munequera?: string };
        } | null;
        const asignado = seleccion?.refereeId
          ? seleccion.refereeId === ficha.id
          : partidosAsignados.has(r.match_id);
        return asignado && ["no", "izquierda", "derecha", "ambas"]
          .includes(seleccion?.material?.munequera ?? "");
      });
      const dato = (ultimo?.seleccion as {
        material?: { munequera?: string }
      } | null)?.material?.munequera;
      if (!cancelado && dato) setLlevaMunequera(
        dato === "izquierda" || dato === "derecha" || dato === "ambas"
      );
    }

    void consultarUltimaMunequera();
    return () => { cancelado = true; };
  }, [arbitro.nombre_apellidos]);

  useEffect(() => {
    let activo = true;
    const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
    const id = referees.find(r => normalizar(r.name) === normalizar(arbitro.nombre_apellidos))?.id;
    setResumen(null);
    setCargandoResumen(Boolean(id));
    if (!id) return;
    supabase.from("valoraciones")
      .select("match_id,valorador_id,criterios,decisiones_clave,updated_at")
      .eq("referee_id",id).limit(1000)
      .then(({data,error}) => {
        if (!activo) return;
        if (error) { setCargandoResumen(false); return; }
        type V = {match_id:string; valorador_id:string|null; criterios:Record<string,number>|null; decisiones_clave:{valor?:number;decision?:string;correccionTrasVAR?:boolean}[]|null;updated_at?:string|null};
        const ultimos = new Map<string,V>();
        for (const v of (data??[]) as V[]) {
          if (v.valorador_id !== "luis-rodriguez-villares" && v.valorador_id !== "rodrigo-hilla-blanc") continue;
          const key = v.match_id + ":" + v.valorador_id;
          if (!ultimos.has(key) || (ultimos.get(key)?.updated_at??"") <= (v.updated_at??"")) ultimos.set(key,v);
        }
        const porPartido = new Map<string,number[]>();
        for (const v of ultimos.values()) porPartido.set(v.match_id,[...(porPartido.get(v.match_id)??[]),calcularNotaArbitral(v.criterios,v.decisiones_clave)]);
        const notas = [...porPartido.values()].map(n=>n.reduce((a,b)=>a+b,0)/n.length);
        const ordenados = [...porPartido.keys()].map(id => matches.find(m=>m.id===id)).filter((m): m is NonNullable<typeof m>=>Boolean(m)).sort((a,b)=>b.scheduledDate.localeCompare(a.scheduledDate));
        setResumen({partidos:notas.length,media:notas.length?notas.reduce((a,b)=>a+b,0)/notas.length:null,mejor:notas.length?Math.max(...notas):null,ultimo:ordenados[0]?ordenados[0].homeTeam+" – "+ordenados[0].awayTeam:null});
        setCargandoResumen(false);
      });
    return () => { activo = false; };
  },[arbitro.nombre_apellidos]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-2 backdrop-blur-md sm:p-5"
      onClick={onClose}
    >
      <article
        className="relative max-h-[96dvh] w-full max-w-5xl overflow-y-auto rounded-[22px] border border-blue-100 bg-white shadow-[0_35px_90px_rgba(2,6,23,0.35)] sm:max-h-[92vh] sm:rounded-[30px]"
        onClick={(evento) => evento.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha"
          className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/80 text-2xl text-white transition hover:bg-slate-950"
        >
          ×
        </button>

 <div className="grid min-w-0 lg:grid-cols-[minmax(0,0.83fr)_minmax(0,1.17fr)]">
          <section className="flex items-start justify-center bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 p-4 sm:p-8 lg:sticky lg:top-0 lg:min-h-full">
            <div className="w-full max-w-[470px] overflow-hidden rounded-[22px] border border-white/20 bg-white shadow-xl">
              <img src={fotoUrl} alt={arbitro.nombre_apellidos}
                className="block h-auto w-full" />
            </div>
          </section>

          <section className="min-w-0 p-5 sm:p-7 md:p-9">
            <h2 className="pr-12 text-3xl font-black leading-tight text-slate-950 md:text-4xl">
              {arbitro.nombre_apellidos}
            </h2>

            <p className="mt-3 text-lg font-bold text-blue-700">
              {arbitro.comite}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <Dato
                titulo="Lugar de nacimiento"
                contenido={arbitro.lugar_nacimiento || "-"}
              />

              <Dato
                titulo="Fecha de nacimiento"
                contenido={`${formatearFecha(arbitro.fecha_nacimiento)} · ${edad} años`}
              />

              <Dato
                titulo="Temporadas en Primera"
                contenido={String(arbitro.temporadas_primera)}
              />

              {arbitro.fifa && (
                <Dato
  titulo="FIFA desde"
  contenido={
    arbitro.nombre_apellidos === "Alejandro Quintero González" ||
    arbitro.nombre_apellidos === "Víctor García Verdura"
      ? "A partir de 2027"
      : arbitro.fifa_desde
      ? String(arbitro.fifa_desde)
      : "-"
  }
/>
              )}
            </div>

            <div className="mt-7 rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-800">Rendimiento 2026/27</p>
                <Link href="/estadisticas" onClick={onClose} className="text-xs font-bold text-blue-700 hover:underline">Ver estadísticas completas →</Link>
              </div>
              {cargandoResumen ? <p className="mt-3 text-sm text-slate-500">Consultando valoraciones…</p> :
              <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  ["Valorados",String(resumen?.partidos??0)],
                  ["Nota media",resumen?.media===null||resumen?.media===undefined?"—":resumen.media.toLocaleString("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2})],
                  ["Mejor nota",resumen?.mejor===null||resumen?.mejor===undefined?"—":resumen.mejor.toLocaleString("es-ES",{minimumFractionDigits:2,maximumFractionDigits:2})],
                ].map(([label,valor])=><div key={label} className="min-w-0 rounded-xl bg-white p-3 text-center shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{label}</p>
                  <p className="mt-2 text-xl font-black tabular-nums text-blue-950 sm:text-2xl">{valor}</p>
                </div>)}
              </div>}
              {resumen?.ultimo && <p className="mt-3 break-words text-xs text-slate-500">Último partido valorado: {resumen.ultimo}</p>}
            </div>

            <div className="mt-7 space-y-3">
              <div className="min-w-0 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-slate-50 via-white to-blue-50 p-4 sm:p-5">
                <h3 className="text-sm font-black uppercase tracking-[0.14em] text-blue-800">Su silbato</h3>
                <div className="mt-4 flex min-h-32 w-full items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 sm:min-h-44">
                  <img
                    src={idArbitro && !silbatoImagenError
                      ? `/material-arbitral/material-arbitral/silbatos/${idArbitro}.webp`
                      : "/material-arbitral/silbato.svg"}
                    alt={`Silbato de ${arbitro.nombre_apellidos}`}
                    onError={() => setSilbatoImagenError(true)}
                    className="block max-h-44 w-full object-contain"
                  />
                </div>
                <p className="mt-4 break-words text-center text-sm font-normal leading-relaxed text-slate-800 sm:text-base">
                  {idArbitro === "manuel-jesus-orellana-cid" ? datosSilbatos2027[idArbitro] : arbitro.silbato || datosSilbatos2027[idArbitro ?? ""] || "Modelo sin registrar"}
                </p>
              </div>

              <DatoGrande
                titulo="Sus tarjetas"
                contenido={arbitro.tarjetas || "-"}
              />

              {llevaMunequera && (
                <DatoGrande titulo="Muñequera" contenido="Sí" />
              )}
              {errorMunequera && (
                <p role="status" className="text-sm text-red-600">{errorMunequera}</p>
              )}

              <DatoGrande
  titulo="Lleva las tarjetas"
  contenido={arbitro.lleva_tarjetas || "-"}
/>

              <DatoGrande
                titulo="Pitido final"
                contenido={arbitro.pitido_final || "-"}
              />
            </div>
          </section>
        </div>
      </article>
    </div>
  );
}

function Dato({
  titulo,
  contenido,
}: {
  titulo: string;
  contenido: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-slate-500">
        {titulo}
      </p>

      <p className="mt-2 font-bold text-slate-900">{contenido}</p>
    </div>
  );
}

function DatoGrande({
  titulo,
  contenido,
}: {
  titulo: string;
  contenido: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 p-5">
      <p className="text-sm font-black uppercase tracking-[0.14em] text-blue-700">
        {titulo}
      </p>

      <p className="mt-3 leading-7 text-slate-700">{contenido}</p>
    </div>
  );
}