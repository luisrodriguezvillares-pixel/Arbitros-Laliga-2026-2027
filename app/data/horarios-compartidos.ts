"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import { matches } from "./matches";
import type { Match } from "./matches";
import respaldo from "./horarios-laliga-primera.json";

type Horario = {
  fecha: string;
  hora: string;
};

type Horarios = Record<string, Horario>;

const idsValidos = new Set(matches.map(m => m.id));

let cache: Horarios | null = null;
let ultimaConsulta = 0;
let consultaPendiente: Promise<Horarios> | null = null;

async function obtenerHorarios(): Promise<Horarios> {
  if (cache && Date.now() - ultimaConsulta < 60000) {
    return cache;
  }

  if (consultaPendiente) return consultaPendiente;

  consultaPendiente = (async () => {
    const { data, error } = await supabase
      .from("da_horarios_oficiales")
      .select("match_id,fecha,hora")
      .eq("temporada", "2026/2027")
      .eq("division", "primera")
      .limit(500);

    if (error) throw new Error(error.message);

    const resultado: Horarios = {};

    for (const fila of data ?? []) {
      const fecha = String(fila.fecha);
      const hora = String(fila.hora).slice(0, 5);

      if (
        idsValidos.has(fila.match_id) &&
        /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
        /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(hora)
      ) {
        resultado[fila.match_id] = { fecha, hora };
      }
    }

    cache = resultado;
    ultimaConsulta = Date.now();

    return resultado;
  })();

  try {
    return await consultaPendiente;
  } finally {
    consultaPendiente = null;
  }
}

function aplicarHorarios(
  horarios: Horarios
): Match[] {
  return matches.map(partido => {
    const horario = horarios[partido.id];

    if (!horario) return partido;

    return {
      ...partido,
      scheduledDate: horario.fecha,
      kickoffTime: horario.hora,
      dateConfirmed: true,
      timeConfirmed: true
    };
  });
}

export function ordenarPartidosOficiales(
  a: Match,
  b: Match
): number {
  const fechaA = a.dateConfirmed
    ? a.scheduledDate : "9999-12-31";

  const fechaB = b.dateConfirmed
    ? b.scheduledDate : "9999-12-31";

  const horaA = a.timeConfirmed
    ? a.kickoffTime ?? "99:99" : "99:99";

  const horaB = b.timeConfirmed
    ? b.kickoffTime ?? "99:99" : "99:99";

  return (
    `${fechaA} ${horaA}`.localeCompare(
      `${fechaB} ${horaB}`
    ) || a.id.localeCompare(b.id)
  );
}

export function usePartidosOficiales(): Match[] {
  const [horarios, setHorarios] = useState<Horarios>(
    () => ({ ...respaldo, ...(cache ?? {}) })
  );

  useEffect(() => {
    let activo = true;

    async function actualizar() {
      try {
        const oficiales = await obtenerHorarios();

        if (activo) {
          setHorarios({
            ...respaldo,
            ...oficiales
          });
        }
      } catch (error) {
        console.warn(
          "Horarios oficiales: respaldo conservado",
          error
        );
      }
    }

    actualizar();

    const intervalo = setInterval(
      actualizar, 60000
    );

    return () => {
      activo = false;
      clearInterval(intervalo);
    };
  }, []);

  return useMemo(
    () => aplicarHorarios(horarios),
    [horarios]
  );
}
