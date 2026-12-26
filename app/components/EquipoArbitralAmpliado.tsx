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
    <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-blue-300">Equipo arbitral completo</h3>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {puestos.map(([titulo, nombre]) =>
        <div key={titulo} className="rounded-xl border border-white/15 bg-white/5 p-3">
          <p className="text-xs font-black uppercase text-slate-400">{titulo}</p>
          <p className="mt-1 text-sm font-semibold text-white">{nombre || "Pendiente de designación"}</p>
        </div>)}
    </div>
  </section>;
}
