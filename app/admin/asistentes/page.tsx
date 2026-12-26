"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabase";
import type { Asistente } from "../../data/equipoArbitral";

function crearId(nombre: string) {
  return nombre.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default function PlantillaAsistentesAdmin() {
  const [lista, setLista] = useState<Asistente[]>([]);
  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("Primera División");
  const [estado, setEstado] = useState("Cargando plantilla…");
  const [autorizado, setAutorizado] = useState(false);
  const [guardando, setGuardando] = useState(false);

  async function cargar() {
    const { data, error } = await supabase.from("arbitros_asistentes")
      .select("id,nombre,categoria,foto_url").order("nombre");
    if (error) { setEstado("Error al consultar asistentes: " + error.message); return; }
    setLista(data ?? []);
    setEstado("");
  }

  useEffect(() => {
    let activo = true;
    async function iniciar() {
      const { data: sesion } = await supabase.auth.getUser();
      if (!sesion.user) { setEstado("Inicia sesión como administrador."); return; }
      const { data: usuario, error } = await supabase.from("usuarios").select("rol")
        .eq("id", sesion.user.id).maybeSingle();
      if (!activo) return;
      if (error || usuario?.rol !== "admin") {
        setEstado("Solo el administrador puede editar la plantilla."); return;
      }
      setAutorizado(true);
      await cargar();
    }
    void iniciar();
    return () => { activo = false; };
  }, []);

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    const limpio = nombre.trim().replace(/\s+/g, " ");
    const id = crearId(limpio);
    if (!id || guardando) return;
    if (lista.some(a => a.id === id)) { setEstado("Este asistente ya figura en la plantilla."); return; }
    setGuardando(true); setEstado("Guardando…");
    const { error } = await supabase.from("arbitros_asistentes")
      .insert({ id, nombre: limpio, categoria, foto_url: null });
    setGuardando(false);
    if (error) { setEstado("No se pudo guardar: " + error.message); return; }
    setNombre("");
    await cargar();
  }

  return <main className="min-h-screen bg-slate-950 px-5 py-10 text-white">
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/designaciones" className="text-sm font-bold text-blue-300">← Volver a designaciones</Link>
      <h1 className="mt-6 text-3xl font-black">Plantilla de árbitros asistentes</h1>
      <p className="mt-2 text-slate-300">Aquí solo se inscriben árbitros asistentes. Los cuartos árbitros se introducen directamente en las designaciones.</p>
      {autorizado && <form onSubmit={guardar} className="mt-7 flex flex-wrap items-end gap-3 rounded-2xl border border-white/15 bg-white/5 p-4">
        <label className="flex-1 text-sm font-bold">Nombre y apellidos
          <input required value={nombre} onChange={e => setNombre(e.target.value)}
            placeholder="Nombre del asistente" className="mt-2 w-full rounded-lg border border-white/20 bg-slate-900 p-3 text-white" />
        </label>
        <label className="text-sm font-bold">Categoría
          <select value={categoria} onChange={e => setCategoria(e.target.value)}
            className="mt-2 block rounded-lg border border-white/20 bg-slate-900 p-3 text-white">
            <option>Primera División</option><option>Segunda División</option>
          </select>
        </label>
        <button disabled={guardando} className="rounded-lg bg-blue-600 px-4 py-3 font-bold disabled:opacity-50">Añadir asistente</button>
      </form>}
      {estado && <p role="status" className="mt-5 text-amber-300">{estado}</p>}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {lista.map(a => <div key={a.id} className="rounded-xl border border-white/15 bg-white/5 p-4">
          <p className="font-bold">{a.nombre}</p><p className="text-sm text-slate-400">{a.categoria}</p>
        </div>)}
      </div>
      {!lista.length && !estado && <p className="mt-5 text-slate-400">Aún no hay asistentes inscritos.</p>}
    </div>
  </main>;
}
