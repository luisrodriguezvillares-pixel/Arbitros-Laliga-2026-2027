"use client";

import { useEffect, useState } from "react";
import RefereeCard from "../components/RefereeCard";
import RefereeModal from "../components/RefereeModal";
import VarCard from "../components/VarCard";
import VarModal from "../components/VarModal";
import { supabase } from "../../lib/supabase";
import type { Asistente } from "../data/equipoArbitral";
import { asistentesPrimera } from "../data/asistentesPrimera";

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

type Pestana = "campo" | "asistentes" | "var";

const ARBITROS_STORAGE =
  "https://iuchjgobckaedpsubral.supabase.co/storage/v1/object/public/arbitros";

const VAR_STORAGE =
  "https://iuchjgobckaedpsubral.supabase.co/storage/v1/object/public/var";

export default function ArbitrosPage() {
  
  const [pestana, setPestana] = useState<Pestana>("campo");

  const [arbitrosCampo, setArbitrosCampo] = useState<ArbitroCampo[]>([]);
  const [asistentes, setAsistentes] = useState<Asistente[]>(asistentesPrimera);
  const [asistenteSeleccionado, setAsistenteSeleccionado] = useState<Asistente | null>(null);
  const [arbitrosVar, setArbitrosVar] = useState<ArbitroVar[]>([]);

  const [arbitroSeleccionado, setArbitroSeleccionado] =
    useState<ArbitroCampo | null>(null);

  const [varSeleccionado, setVarSeleccionado] =
    useState<ArbitroVar | null>(null);

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarDatos() {
      setCargando(true);
      setError("");

      const [resultadoCampo, resultadoVar] = await Promise.all([
        supabase
          .from("arbitros")
          .select(
            `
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
            `
          )
          .order("nombre_apellidos", { ascending: true }),

        supabase
          .from("arbitros_var")
          .select(
            `
            id,
            nombre,
            lugar_nacimiento,
            comite,
            fecha_nacimiento,
            temporadas_var,
            fifa,
            fifa_desde,
            foto_url
            `
          )
          .order("nombre", { ascending: true }),
      ]);

      if (resultadoCampo.error) {
        setError(
          `No se pudieron cargar los árbitros: ${resultadoCampo.error.message}`
        );
      } else if (resultadoVar.error) {
        setError(
          `No se pudieron cargar los VAR: ${resultadoVar.error.message}`
        );
      } else {
        setArbitrosCampo(resultadoCampo.data ?? []);
        console.log("FOTOS VAR SUPABASE:", resultadoVar.data);
        
        setArbitrosVar(
          (resultadoVar.data ?? []).map((arbitro) => {
    const nombreNormalizado = arbitro.nombre
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    const esFifaEspecial =
      nombreNormalizado.includes("muniz ruiz") ||
      nombreNormalizado.includes("cuadra fernandez");

    return {
      ...arbitro,
      fifa: arbitro.fifa || esFifaEspecial,
    };
  })
);
      }

      setCargando(false);
    }

    cargarDatos();
    // La plantilla existe en la web incluso antes de activar la migración.
    supabase.from("arbitros_asistentes").select("id,nombre,categoria,foto_url,fecha_nacimiento")
      .eq("categoria", "Primera División").order("nombre").then(({ data, error }) => {
        if (!error && data) {
          const mapa = new Map(asistentesPrimera.map(a => [a.id, a]));
          for (const a of data) mapa.set(a.id, { ...mapa.get(a.id), ...a });
          setAsistentes([...mapa.values()].sort((a,b) => a.nombre.localeCompare(b.nombre, "es")));
        }
      });
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-100 via-white to-slate-100 px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <header className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 px-6 py-9 text-white shadow-[0_24px_65px_rgba(15,23,42,0.2)] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full border-[26px] border-white/5" />
          <p className="text-sm font-black uppercase tracking-[0.24em] text-blue-300">
            Temporada 2026/2027
          </p>

          <h1 className="mt-3 text-4xl font-black tracking-tight text-white md:text-6xl">
  ÁRBITROS
</h1>

          
  <p className="mt-3 text-lg font-semibold text-slate-300">
  LaLiga EA Sports · Primera División
</p>
  
        </header>

        <div className="mt-7 flex justify-center sm:mt-10">
  <div className="grid w-full max-w-3xl grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg sm:grid-cols-3">

    <button
      type="button"
      onClick={() => setPestana("campo")}
      className={`
        rounded-xl px-3 py-3
        text-sm font-black uppercase tracking-wide
        transition-all duration-300
        ${
          pestana === "campo"
            ? "bg-blue-700 text-white shadow-lg"
            : "text-slate-600 hover:bg-slate-100"
        }
      `}
    >
      🟨🟥 Árbitros Principales
    </button>

    <button type="button" onClick={() => setPestana("asistentes")}
      className={`rounded-xl px-3 py-3 text-sm font-black uppercase tracking-wide ${pestana === "asistentes" ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
      🚩 Árbitros asistentes
    </button>

    <button
      type="button"
      onClick={() => setPestana("var")}
      className={`
        rounded-xl px-3 py-3
        text-sm font-black uppercase tracking-wide
        transition-all duration-300
        ${
          pestana === "var"
            ? "bg-emerald-600 text-white shadow-lg"
            : "text-slate-600 hover:bg-slate-100"
        }
      `}
    >
      🖥️ Árbitros VAR
    </button>

  </div>
</div>

        {cargando && (
          <p className="mt-10 font-bold text-slate-600">
            Cargando árbitros...
          </p>
        )}

        {error && (
          <div className="mt-10 rounded-2xl bg-red-50 p-5 font-bold text-red-700">
            {error}
          </div>
        )}

        {!cargando && !error && pestana === "campo" && (
          <section className="mt-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-700">
                  Primera División
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-950">
                  Árbitros Principales
                </h2>
              </div>

              <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-black text-blue-700">
                {arbitrosCampo.length} árbitros
              </span>
            </div>

            <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5">
              {arbitrosCampo.map((arbitro) => (
                <RefereeCard
                  key={arbitro.id}
                  nombre={arbitro.nombre_apellidos}
                  comite={arbitro.comite}
                  fechaNacimiento={arbitro.fecha_nacimiento}
                  fifa={arbitro.fifa}
                  fotoUrl={`/referees/principales/${arbitro.foto_url}`}
                  onClick={() => setArbitroSeleccionado(arbitro)}
                />
              ))}
            </div>
          </section>
        )}

        {!cargando && !error && pestana === "asistentes" && (
          <section className="mt-10">
            <h2 className="text-2xl font-black text-slate-950">Plantilla de árbitros asistentes</h2>
            <p className="mt-2 text-slate-600">Plantilla exclusiva de Primera División. Los cuartos árbitros figuran en las designaciones, no aquí.</p>
            <div className="mt-6 grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {asistentes.map(a => <button key={a.id} type="button" onClick={() => setAsistenteSeleccionado(a)}
                className="group min-w-0 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-[0_10px_30px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-[0_18px_40px_rgba(37,99,235,0.15)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-blue-400">
                <p className="break-words text-lg font-black text-slate-950">{a.nombre}</p>
                <p className="mt-2 text-sm text-slate-600">Primera División</p>
                <p className="mt-3 text-xs font-black uppercase tracking-wide text-blue-700">Ver ficha →</p>
              </button>)}
            </div>
            {!asistentes.length && <p className="mt-6 text-slate-500">La plantilla se completará desde el panel de administración.</p>}
          </section>
        )}

        {!cargando && !error && pestana === "var" && (
          <section className="mt-10">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-800">
                  Sala VOR
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-950">
                  Árbitros VAR
                </h2>
              </div>

              <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-800">
                {arbitrosVar.length} VAR
              </span>
            </div>

<div className="grid min-w-0 grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5">
  {arbitrosVar.map((arbitroVar) => (
    <VarCard
      key={arbitroVar.id}
      nombre={arbitroVar.nombre}
      comite={arbitroVar.comite}
      fechaNacimiento={arbitroVar.fecha_nacimiento}
      temporadasVar={arbitroVar.temporadas_var}
      fifa={arbitroVar.fifa}
      fifaDesde={arbitroVar.fifa_desde}
      fotoUrl={`/referees/var/${arbitroVar.foto_url}`}
      onClick={() => {
        setArbitroSeleccionado(null);
        setVarSeleccionado(arbitroVar);
      }}
    />
  ))}
</div>
          </section>
        )}
      </div>

      {arbitroSeleccionado && (
        <RefereeModal
          arbitro={arbitroSeleccionado}
          fotoUrl={`/referees/principales/${arbitroSeleccionado.foto_url}`}
          onClose={() => setArbitroSeleccionado(null)}
        />
      )}

      {asistenteSeleccionado && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4"
          role="presentation" onClick={() => setAsistenteSeleccionado(null)}>
          <section role="dialog" aria-modal="true" aria-label={"Ficha de " + asistenteSeleccionado.nombre}
            className="relative w-full max-w-lg rounded-3xl bg-white p-8 text-slate-950 shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <button type="button" aria-label="Cerrar ficha" onClick={() => setAsistenteSeleccionado(null)}
              className="absolute right-4 top-4 rounded-full bg-slate-100 px-3 py-1 text-2xl">×</button>
            <p className="text-xs font-black uppercase tracking-widest text-blue-700">Árbitro asistente · Primera División</p>
            <h2 className="mt-5 pr-8 text-3xl font-black">{asistenteSeleccionado.nombre}</h2>
            <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <p className="text-xs font-black uppercase tracking-wide text-slate-500">Fecha de nacimiento</p>
              <p className="mt-2 text-xl font-bold">
                {asistenteSeleccionado.fecha_nacimiento
                  ? asistenteSeleccionado.fecha_nacimiento.split("-").reverse().join("/")
                  : "Pendiente"}
              </p>
            </div>
          </section>
        </div>
      )}

      {varSeleccionado !== null && (
        <VarModal
          key={varSeleccionado.id}
          arbitroVar={varSeleccionado}
          fotoUrl={`/referees/var/${varSeleccionado.foto_url}?v=3`}
          onClose={() => setVarSeleccionado(null)}
        />
      )}
    </main>
  );
}