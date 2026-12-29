"use client";

import { useEffect, useState } from "react";
import type { Match } from "../data/matches";

type Estado = "scheduled" | "live" | "finished" | "postponed";

function calcularEstado(partido: Pick<Match,"scheduledDate"|"kickoffTime"|"status"|"dateConfirmed"|"timeConfirmed">, ahora: Date): { estado: Estado; estimado: boolean } {
  if (partido.status === "postponed") return {estado:"postponed",estimado:false};
  if (partido.status === "finished") return {estado:"finished",estimado:false};
  if (partido.status === "live") return {estado:"live",estimado:false};

  // No deducir un estado si faltan fecha u hora confirmadas.
  if (!partido.kickoffTime || !partido.dateConfirmed || !partido.timeConfirmed)
    return {estado:"scheduled",estimado:false};

  // El horario de LaLiga está expresado en hora peninsular española.
  const madrid = new Intl.DateTimeFormat("sv-SE", {
    timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",
    hour:"2-digit",minute:"2-digit",hourCycle:"h23"
  }).format(ahora);
  const [fecha, hora] = madrid.split(" ");
  const [y,m,d] = fecha.split("-").map(Number);
  const [hh,mm] = hora.split(":").map(Number);
  const [py,pm,pd] = partido.scheduledDate.split("-").map(Number);
  const [ph,pmin] = partido.kickoffTime.split(":").map(Number);
  const minutos = (Date.UTC(y,m-1,d,hh,mm)-Date.UTC(py,pm-1,pd,ph,pmin))/60000;

  if (minutos < 0) return {estado:"scheduled",estimado:false};
  // El tramo de juego es una ventana aproximada; las interrupciones y el
  // aplazamiento real solo se pueden confirmar mediante datos oficiales.
  if (minutos < 110) return {estado:"live",estimado:true};
  return {estado:"finished",estimado:true};
}

const estilo: Record<Estado,string> = {
  scheduled:"border-blue-700 bg-blue-700 text-white shadow-[0_3px_15px_rgba(37,99,235,0.3)]",
  live:"border-green-700 bg-green-700 text-white shadow-[0_3px_15px_rgba(34,197,94,0.35)]",
  finished:"border-red-700 bg-red-700 text-white shadow-[0_3px_15px_rgba(220,38,38,0.3)]",
  postponed:"border-amber-300 bg-amber-100 text-amber-900",
};
const etiqueta: Record<Estado,string> = {
  scheduled:"No empezado",
  live:"En directo",
  finished:"Finalizado",
  postponed:"Aplazado",
};

export default function EstadoPartido({ partido, oscuro=false }: { partido: Pick<Match,"scheduledDate"|"kickoffTime"|"status"|"dateConfirmed"|"timeConfirmed">; oscuro?:boolean }) {
  // Antes de la hidratación se conserva el estado explícito para evitar
  // diferencias de renderizado entre servidor y navegador.
  const [ahora,setAhora] = useState<Date|null>(null);
  useEffect(()=>{
    const actualizar=()=>setAhora(new Date());
    actualizar();
    const timer=setInterval(actualizar,30_000);
    return ()=>clearInterval(timer);
  },[]);
  const resultado = ahora ? calcularEstado(partido,ahora) : {
    estado:partido.status as Estado, estimado:false
  };
  return <span
    title={resultado.estimado ? "Estado estimado según la hora programada. No confirmado en directo." : "Estado registrado en el calendario"}
    className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-black uppercase tracking-wide ${estilo[resultado.estado]}`}>
    {resultado.estado==="live" && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />}
    {etiqueta[resultado.estado]}
  </span>;
}
