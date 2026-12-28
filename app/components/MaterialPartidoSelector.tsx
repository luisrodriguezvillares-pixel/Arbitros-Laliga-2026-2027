"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";
import { datosSilbatos2027 } from "../data/materialArbitros2027";
import { referees } from "../data/referees";
import { useMemo } from "react";

export type EstadoSilbato = "pendiente" | "correcto" | "incorrecto" | "duda";
export type ManoMunequera = "pendiente" | "no" | "izquierda" | "derecha" | "ambas";
export type MaterialPartido = {
  munequera: ManoMunequera;
  silbato: {
    estado: EstadoSilbato;
    comentario: string;
    correccion: string;
  };
};
export const MATERIAL_INICIAL: MaterialPartido = {
  munequera: "pendiente",
  silbato: { estado: "pendiente", comentario: "", correccion: "" },
};

function normalizar(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

export default function MaterialPartidoSelector({
  nombreArbitro, value, onChange, disabled, recargarSilbato = 0,
}: {
  nombreArbitro: string | null;
  value: MaterialPartido;
  onChange: (value: MaterialPartido) => void;
  disabled: boolean;
  recargarSilbato?: number;
}) {
  const [silbatoFicha, setSilbatoFicha] = useState<string | null>(null);
  const [imagenSilbatoFallida, setImagenSilbatoFallida] = useState(false);
  const [imagenMunequeraFallida, setImagenMunequeraFallida] = useState(false);
  const idArbitro = useMemo(() => referees.find(r =>
    nombreArbitro && normalizar(r.name) === normalizar(nombreArbitro))?.id ?? null,
    [nombreArbitro]);
  useEffect(() => { setImagenSilbatoFallida(false); }, [idArbitro]);
  const [cargando, setCargando] = useState(false);
  const [aviso, setAviso] = useState("");
  useEffect(() => {
    if (!nombreArbitro) { setSilbatoFicha(null); setAviso(""); return; }
    let cancelado = false;
    setCargando(true);
    setAviso("");
    supabase.from("arbitros").select("nombre_apellidos,silbato").limit(150)
      .then(({ data, error }) => {
        if (cancelado) return;
        setCargando(false);
        if (error) { setAviso("No se pudo consultar la ficha: " + error.message); return; }
        const coincidencias = (data ?? []).filter(r => normalizar(r.nombre_apellidos) === normalizar(nombreArbitro));
        if (coincidencias.length !== 1) {
          setSilbatoFicha(null);
          setAviso("No se encontró una ficha única para este árbitro.");
          return;
        }
        setSilbatoFicha(coincidencias[0].silbato ?? null);
      });
    return () => { cancelado = true; };
  }, [nombreArbitro, recargarSilbato]);

  const escogerMunequera = (munequera: ManoMunequera) => onChange({ ...value, munequera });
  const actualizarSilbato = (cambios: Partial<MaterialPartido["silbato"]>) =>
    onChange({ ...value, silbato: { ...value.silbato, ...cambios } });
  const boton = (activo: boolean) =>
    "rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 " +
    (activo ? "border-yellow-300 bg-yellow-300 text-slate-950" : "border-white/25 bg-white/10 text-white hover:bg-white/20");

  if (!nombreArbitro) {
    return <p className="mt-4 rounded-xl border border-white/15 p-3 text-center text-xs text-slate-300">
      El material se podrá confirmar cuando se designe el árbitro.
    </p>;
  }

  return (
    <section className="mt-4 space-y-3 rounded-xl border border-yellow-400/25 bg-white/5 p-3">
      <h3 className="text-center text-sm font-black text-yellow-200">Material del árbitro</h3>

      <div className="rounded-xl border border-white/10 bg-slate-900/65 p-3">
        <div className="flex items-center gap-3">
          <img
            src={imagenMunequeraFallida ? "/material-arbitral/munequera.svg" : "/material-arbitral/material-arbitral/munequera-macron.webp"}
            onError={() => setImagenMunequeraFallida(true)}
            alt="Muñequera negra Macron"
            className="h-20 w-20 shrink-0 rounded-lg bg-white object-contain p-1"
          />
          <div className="min-w-0">
            <p className="text-sm font-bold">Muñequera</p>
            <p className="text-xs text-slate-300">¿Lleva muñequera en este partido? ¿En qué mano?</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {([
            ["no", "No lleva"], ["izquierda", "Izquierda"],
            ["derecha", "Derecha"], ["ambas", "Ambas manos"],
            ["pendiente", "No estoy seguro"],
          ] as const).map(([v, etiqueta]) =>
            <button key={v} type="button" disabled={disabled}
              aria-pressed={value.munequera === v}
              onClick={() => escogerMunequera(v)}
              className={boton(value.munequera === v)}>{etiqueta}</button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-slate-900/65 p-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-2 sm:h-20 sm:w-56">
            <img
              src={idArbitro && !imagenSilbatoFallida
                ? `/material-arbitral/material-arbitral/silbatos/${idArbitro}.webp`
                : "/material-arbitral/silbato.svg"}
              onError={() => setImagenSilbatoFallida(true)}
              alt={`Silbato de ${nombreArbitro}`}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold">Silbato</p>
            <p className="text-xs text-slate-200">{cargando ? "Consultando ficha…" : silbatoFicha || datosSilbatos2027[referees.find(r => normalizar(r.name) === normalizar(nombreArbitro))?.id ?? ""] || "Modelo sin registrar"}</p>
            <p className="text-[11px] text-slate-400">Imagen del silbato de referencia; se mantiene al corregir el texto.</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {([
            ["correcto", "✓ Correcto"], ["incorrecto", "✕ Incorrecto"],
            ["duda", "No estoy seguro"],
          ] as const).map(([v, etiqueta]) =>
            <button key={v} type="button" disabled={disabled}
              aria-pressed={value.silbato.estado === v}
              onClick={() => actualizarSilbato({ estado: v })}
              className={boton(value.silbato.estado === v)}>{etiqueta}</button>
          )}
        </div>
        {value.silbato.estado === "incorrecto" && (
          <div className="mt-3 space-y-2">
            <label className="block text-xs font-bold" htmlFor="silbato-correccion-partido">Modelo correcto (opcional)</label>
            <input id="silbato-correccion-partido" disabled={disabled}
              value={value.silbato.correccion}
              onChange={e => actualizarSilbato({ correccion: e.target.value })}
              maxLength={140} placeholder="Modelo que debería figurar en la ficha"
              className="w-full rounded-lg border border-white/20 bg-slate-950 p-2 text-sm text-white disabled:opacity-50" />
            <label className="block text-xs font-bold" htmlFor="silbato-comentario-partido">Comentario de la corrección *</label>
            <textarea id="silbato-comentario-partido" disabled={disabled}
              value={value.silbato.comentario}
              onChange={e => actualizarSilbato({ comentario: e.target.value })}
              maxLength={500} rows={2} placeholder="Explica por qué el silbato no es correcto"
              className="w-full rounded-lg border border-white/20 bg-slate-950 p-2 text-sm text-white disabled:opacity-50" />
            <p className="text-[11px] text-slate-400">El comentario se guarda con el partido. Si escribes un modelo nuevo, se actualizará también el texto de la ficha; la imagen permanecerá igual.</p>
          </div>
        )}
        {aviso && <p role="status" className="mt-2 text-xs text-amber-300">{aviso}</p>}
      </div>
    </section>
  );
}
