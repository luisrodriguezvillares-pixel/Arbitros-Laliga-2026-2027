"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { getRefereeById } from "../data/referees";
import { equipoInicial, nombreAsistente, type Asistente, type EquipoAmpliado } from "../data/equipoArbitral";
import { asistentesPrimera } from "../data/asistentesPrimera";

export default function EquipoArbitralAmpliado({ matchId, compacto = false, mostrarPrincipalVAR = false }: {
  matchId: string; compacto?: boolean; mostrarPrincipalVAR?: boolean;
}) {
  const [equipo, setEquipo] = useState<EquipoAmpliado>(equipoInicial);
  const [principal, setPrincipal] = useState<string | null>(null);
  const [varRef, setVarRef] = useState<string | null>(null);
  const [asistentes, setAsistentes] = useState<Asistente[]>(asistentesPrimera);

  useEffect(() => {
    let cancelado = false;
    Promise.all([
      supabase.from("designaciones_arbitrales")
        .select("referee_id,var_referee_id,equipo_ampliado").eq("match_id", matchId).maybeSingle(),
      supabase.from("arbitros_asistentes").select("id,nombre,categoria,foto_url"),
    ]).then(([designacion, plantilla]) => {
      if (cancelado) return;
      if (!designacion.error) {
        setEquipo({ ...equipoInicial, ...(designacion.data?.equipo_ampliado ?? {}) });
        setPrincipal(designacion.data?.referee_id ?? null);
        setVarRef(designacion.data?.var_referee_id ?? null);
      }
      if (!plantilla.error && plantilla.data) {
        const mapa = new Map(asistentesPrimera.map(a => [a.id, a]));
        for (const a of plantilla.data) mapa.set(a.id, { ...mapa.get(a.id), ...a });
        setAsistentes([...mapa.values()]);
      }
    });
    return () => { cancelado = true; };
  }, [matchId]);

  const puestos: [string, string | null][] = [
    ...(mostrarPrincipalVAR ? [["Árbitro principal", getRefereeById(principal)?.name ?? null] as [string, string | null]] : []),
    ["Asistente 1", nombreAsistente(equipo.asistente1, asistentes)],
    ["Asistente 2", nombreAsistente(equipo.asistente2, asistentes)],
    ["Cuarto árbitro", equipo.cuarto],
    ...(mostrarPrincipalVAR ? [["VAR", getRefereeById(varRef)?.name ?? null] as [string, string | null]] : []),
    ["AVAR", getRefereeById(equipo.avar)?.name ?? equipo.avar],
  ];
  return <section className={compacto ? "mt-5" : "mx-auto mt-8 max-w-5xl"}>
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="text-xs font-black uppercase tracking-[0.16em] text-blue-200">Equipo arbitral</h3>
      <span className="text-xs font-medium text-slate-400">{puestos.filter(([, nombre]) => Boolean(nombre)).length} de {puestos.length} puestos designados</span>
    </div>
    <div className={`grid gap-2 sm:grid-cols-2 ${mostrarPrincipalVAR ? "xl:grid-cols-3" : "lg:grid-cols-4"}`}>
      {puestos.map(([titulo, nombre], i) =>
        <div key={titulo} className={`min-w-0 rounded-xl border p-3.5 transition-colors ${nombre ? "border-blue-400/20 bg-blue-400/[0.075]" : "border-white/10 bg-white/[0.025]"}`}>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/5 text-[10px] font-black text-blue-200">{i+1}</span>
            <p className="text-[10px] font-black uppercase tracking-wide text-slate-400">{titulo}</p>
          </div>
          <p className={`mt-2 break-words text-sm font-semibold leading-snug ${nombre ? "text-white" : "italic text-slate-500"}`}>{nombre || "Pendiente"}</p>
        </div>)}
    </div>
  </section>;
}
