"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { matches } from "../data/matches";
import { teams } from "../data/teams";
import { imagenKit2027, variantesKit2027 } from "../data/kits2027";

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

const variantNames: Record<string, string> = {
  local: "Local",
  visitante: "Visitante",
  alternativa: "Alternativa",
  cuarta: "Cuarta",
  "local-2": "Local 2",
  quinta: "Quinta",
};

const refereeKits = [
  {
    key: "amarilla",
    label: "Amarillo",
    shirt: "camiseta_amarilla.png",
    socks: "/referee-kits/medias-amarillas.jpeg",
  },
  {
    key: "roja",
    label: "Rojo",
    shirt: "camiseta_roja.png",
    socks: "/referee-kits/medias-rojas.jpeg",
  },
  {
    key: "negra",
    label: "Negro",
    shirt: "camiseta_negra.png",
    socks: "/referee-kits/medias-negras.jpeg",
  },
  {
    key: "turquesa",
    label: "Turquesa",
    shirt: "camiseta_turquesa.png",
    socks: "/referee-kits/medias-turquesas.jpeg",
  },
  {
    key: "azul",
    label: "Azul",
    shirt: "camiseta_azul.png",
    socks: "/referee-kits/medias-azules.jpeg",
  },
];

function getTeamData(teamName: string) {
  const slug = teamSlugByMatchName[teamName];

  if (!slug) return undefined;

  return teams.find((team) => team.slug === slug);
}


type PrendaKit = "camiseta" | "pantalon" | "medias";
type GrupoKit = "field" | "goalkeeper";
type OpcionKit = {
  variante: string;
  nombre: string;
  imagen: string;
  izquierda: number;
  derecha: number;
  arriba: number;
  abajo: number;
};

const prendasKit: { id: PrendaKit; nombre: string; alto: string; arriba: number; abajo: number }[] = [
  { id: "camiseta", nombre: "Camiseta", alto: "h-60 sm:h-64", arriba: 0, abajo: 0.455 },
  { id: "pantalon", nombre: "Pantalón", alto: "h-36 sm:h-40", arriba: 0.445, abajo: 0.71 },
  { id: "medias", nombre: "Medias", alto: "h-44 sm:h-48", arriba: 0.695, abajo: 1 },
];

// La imagen de origen incluye las tres prendas. Se recorta cada una
// en el navegador; no se necesitan imágenes nuevas ni descargas.
function opcionesPrendaKit(
  equipo: string | undefined,
  grupo: GrupoKit,
  prenda: PrendaKit,
  variantes: string[]
): OpcionKit[] {
  if (!equipo) return [];
  const definicion = prendasKit.find((item) => item.id === prenda)!;
  const opciones: OpcionKit[] = [];
  for (const variante of variantes) {
    const imagen = imagenKit2027(
      equipo,
      grupo,
      variante,
      "/kits/" + equipo + "/" + (grupo === "goalkeeper" ? "portero-" : "") + variante + ".png"
    );
    const nombreBase = variantNames[variante] ?? variante;
    // Algunos originales incluyen varios pantalones o medias.
    if (equipo === "real-betis" && grupo === "field" && variante === "alternativa") {
      if (prenda === "medias") {
        opciones.push({ variante, nombre: nombreBase, imagen, izquierda: 0, derecha: 1, arriba: 0, abajo: 1 });
      }
      continue;
    }
    let partes = 1;
    if (grupo === "field") {
      if (equipo === "rcd-espanyol-de-barcelona" && variante === "local") partes = 2;
      if (prenda !== "camiseta" &&
          ((equipo === "ca-osasuna" && variante === "local") ||
           (equipo === "celta" && variante === "alternativa"))) partes = 2;
      if (prenda === "medias" &&
          ((equipo === "elche-cf" && variante === "alternativa") ||
           (equipo === "valencia-cf" && variante === "visitante"))) partes = 2;
      if (prenda === "medias" && equipo === "sevilla-fc" && variante === "local") partes = 3;
    }
    for (let parte = 0; parte < partes; parte++) {
      const nombre = partes === 1 ? nombreBase : nombreBase + " " + (parte + 1);
      opciones.push({
        variante,
        nombre,
        imagen,
        izquierda: parte / partes,
        derecha: (parte + 1) / partes,
        arriba: definicion.arriba,
        abajo: definicion.abajo,
      });
    }
  }
  return opciones;
}


function ImagenPrendaKit({
  opcion, nombre, equipo
}: {
  opcion: OpcionKit; nombre: string; equipo?: string
}) {
  const [recorte, setRecorte] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    setRecorte(null);
    const original = new window.Image();

    original.onload = () => {
      if (cancelado) return;
      const ancho = original.naturalWidth;
      const alto = original.naturalHeight;
      if (!ancho || !alto) return;

      // Analizar el espacio entre las prendas de CADA fotografía,
      // ya que camiseta, pantalón y medias no terminan a la misma altura.
      const mw = 200;
      const mh = Math.max(100, Math.round(alto / ancho * mw));
      const muestra = document.createElement("canvas");
      muestra.width = mw;
      muestra.height = mh;
      const ctx = muestra.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(original, 0, 0, mw, mh);
      const data = ctx.getImageData(0, 0, mw, mh).data;
      const xA = Math.floor(opcion.izquierda * mw);
      const xB = Math.ceil(opcion.derecha * mw);
      const xMin = Math.min(xB - 2, xA + Math.max(2, Math.floor((xB - xA) * 0.12)));
      const xMax = Math.max(xMin + 1, xB - Math.max(2, Math.floor((xB - xA) * 0.12)));
      const ocupacion = new Array<number>(mh).fill(1);
      const transicion = new Array<number>(mh).fill(0);

      for (let y = 1; y < mh - 1; y++) {
        const base = y * mw * 4;
        const previo = (y - 1) * mw * 4;
        const iz = base + xA * 4;
        const de = base + (xB - 1) * 4;
        const fondoR = (data[iz] + data[de]) / 2;
        const fondoG = (data[iz + 1] + data[de + 1]) / 2;
        const fondoB = (data[iz + 2] + data[de + 2]) / 2;
        let activos = 0;
        let diferencia = 0;
        let cantidad = 0;
        for (let x = xMin; x < xMax; x += 2) {
          const i = base + x * 4, anterior = previo + x * 4;
          const contraste = Math.max(
            Math.abs(data[i] - fondoR),
            Math.abs(data[i + 1] - fondoG),
            Math.abs(data[i + 2] - fondoB)
          );
          if (contraste > 28) activos++;
          diferencia += (
            Math.abs(data[i] - data[anterior]) +
            Math.abs(data[i + 1] - data[anterior + 1]) +
            Math.abs(data[i + 2] - data[anterior + 2])
          ) / 3;
          cantidad++;
        }
        if (cantidad) {
          ocupacion[y] = activos / cantidad;
          transicion[y] = diferencia / cantidad;
        }
      }

      function buscarSeparacion(desde: number, hasta: number): number {
        const inicio = Math.floor(desde * mh);
        const final = Math.min(mh - 3, Math.ceil(hasta * mh));
        let valle = inicio, minimo = Infinity;
        let salto = inicio, maximo = -Infinity;
        for (let y = inicio; y <= final; y++) {
          let mediaOcupacion = 0, mediaCambio = 0;
          for (let k = -2; k <= 2; k++) {
            const j = Math.max(1, Math.min(mh - 2, y + k));
            mediaOcupacion += ocupacion[j];
            mediaCambio += transicion[j];
          }
          mediaOcupacion /= 5;
          mediaCambio /= 5;
          if (mediaOcupacion < minimo) { minimo = mediaOcupacion; valle = y; }
          if (mediaCambio > maximo) { maximo = mediaCambio; salto = y; }
        }
        return (minimo < 0.14 ? valle : salto) / mh;
      }

      let corteSuperior = buscarSeparacion(0.403, 0.466);
      const corteInferior = buscarSeparacion(0.63, 0.724);
      if (equipo === "real-betis" && opcion.variante === "local") {
        corteSuperior = Math.max(0.454, corteSuperior);
      }

      let arriba = 0, abajo = 1;
      if (nombre === "Camiseta") {
        abajo = corteSuperior - 0.004;
      } else if (nombre === "Pantalón") {
        arriba = corteSuperior + 0.007;
        abajo = corteInferior - 0.009;
      } else {
        arriba = corteInferior + 0.009;
      }

      // Variante especial del Betis: la lámina contiene únicamente medias.
      if (equipo === "real-betis" &&
          opcion.variante === "alternativa" && nombre === "Medias") {
        arriba = 0;
        abajo = 1;
      }

      const x = Math.round(opcion.izquierda * ancho);
      const y = Math.max(0, Math.round(arriba * alto));
      const w = Math.max(1, Math.round(opcion.derecha * ancho) - x);
      const h = Math.max(1, Math.min(alto, Math.round(abajo * alto)) - y);
      const lienzo = document.createElement("canvas");
      lienzo.width = w;
      lienzo.height = h;
      const contexto = lienzo.getContext("2d");
      if (!contexto) return;
      contexto.drawImage(original, x, y, w, h, 0, 0, w, h);
      if (!cancelado) setRecorte(lienzo.toDataURL("image/webp", 0.92));
    };

    original.src = opcion.imagen;
    return () => { cancelado = true; };
  }, [
    opcion.imagen, opcion.izquierda, opcion.derecha,
    opcion.variante, nombre, equipo
  ]);

  return (
    <div className="flex h-full w-full items-center justify-center">
      {recorte ? (
        <img src={recorte} alt={nombre + " " + opcion.nombre}
          className="max-h-full max-w-full object-contain" />
      ) : (
        <span className="text-xs font-medium text-slate-400">Cargando prenda…</span>
      )}
    </div>
  );
}

function KitPartesSelector({
  equipo, grupo, titulo, variantes
}: {
  equipo: string | undefined;
  grupo: GrupoKit;
  titulo: string;
  variantes: string[];
}) {
  const [indices, setIndices] = useState<Record<PrendaKit, number>>({
    camiseta: 0, pantalon: 0, medias: 0
  });
  const opciones = useMemo(() => ({
    camiseta: opcionesPrendaKit(equipo, grupo, "camiseta", variantes),
    pantalon: opcionesPrendaKit(equipo, grupo, "pantalon", variantes),
    medias: opcionesPrendaKit(equipo, grupo, "medias", variantes),
  }), [equipo, grupo, variantes]);

  if (!variantes.length) return null;
  const mover = (prenda: PrendaKit, delta: number) => {
    const total = opciones[prenda].length;
    if (!total) return;
    setIndices((anterior) => ({
      ...anterior,
      [prenda]: ((anterior[prenda] + delta) % total + total) % total
    }));
  };
  const conjuntoCompleto = (variante: string) => {
    setIndices({
      camiseta: Math.max(0, opciones.camiseta.findIndex((opcion) => opcion.variante === variante)),
      pantalon: Math.max(0, opciones.pantalon.findIndex((opcion) => opcion.variante === variante)),
      medias: Math.max(0, opciones.medias.findIndex((opcion) => opcion.variante === variante)),
    });
  };

  return (
    <div className="mt-6">
      <h3 className="mb-3 text-center text-sm font-black uppercase tracking-[0.18em] text-slate-200">
        {titulo}
      </h3>
      <p className="mb-2 text-center text-xs text-slate-300">
        Cambia por separado camiseta, pantalón y medias con las flechas.
      </p>
      <div className="mb-4 flex flex-wrap justify-center gap-2">
        {variantes.map((variante) => (
          <button
            key={variante}
            type="button"
            onClick={() => conjuntoCompleto(variante)}
            className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
            title="Aplicar esta equipación completa"
          >
            {variantNames[variante] ?? variante}
          </button>
        ))}
      </div>
      <div className="overflow-hidden rounded-[26px] border border-white/15 bg-white p-3 shadow-2xl">
        {prendasKit.map((prenda) => {
          const lista = opciones[prenda.id];
          if (!lista.length) return null;
          const activo = indices[prenda.id] % lista.length;
          const seleccionada = lista[activo];
          return (
            <div key={prenda.id} className="py-2 first:pt-1 last:pb-1">
              <div className="mb-1 flex justify-between px-3 text-xs font-bold text-slate-500">
                <span>{prenda.nombre}</span>
                <span>{seleccionada.nombre} · {activo + 1}/{lista.length}</span>
              </div>
              <div className={"flex items-center gap-2 " + prenda.alto}>
                <button
                  type="button"
                  disabled={lista.length < 2}
                  onClick={() => mover(prenda.id, -1)}
                  aria-label={"Anterior " + prenda.nombre.toLowerCase()}
                  className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-3xl font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-20 sm:w-10"
                >‹</button>
                <div className="flex h-full min-w-0 flex-1 items-center justify-center bg-white">
                  <ImagenPrendaKit opcion={seleccionada} nombre={prenda.nombre} equipo={equipo} />
                </div>
                <button
                  type="button"
                  disabled={lista.length < 2}
                  onClick={() => mover(prenda.id, 1)}
                  aria-label={"Siguiente " + prenda.nombre.toLowerCase()}
                  className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-3xl font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-20 sm:w-10"
                >›</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function KitSelectorContent() {
  const searchParams = useSearchParams();
  const matchId = searchParams.get("partido");

  const match = matches.find((item) => item.id === matchId);

  const homeTeam = match ? getTeamData(match.homeTeam) : undefined;
  const awayTeam = match ? getTeamData(match.awayTeam) : undefined;

  const homeVariants = useMemo(
    () => variantesKit2027(homeTeam?.slug, "field", homeTeam?.kits?.field ?? {}),
    [homeTeam]
  );

  const awayVariants = useMemo(
    () => variantesKit2027(awayTeam?.slug, "field", awayTeam?.kits?.field ?? {}),
    [awayTeam]
  );

  const homeGoalkeeperVariants = useMemo(
    () => variantesKit2027(homeTeam?.slug, "goalkeeper", homeTeam?.kits?.goalkeeper ?? {}),
    [homeTeam]
  );

  const awayGoalkeeperVariants = useMemo(
    () => variantesKit2027(awayTeam?.slug, "goalkeeper", awayTeam?.kits?.goalkeeper ?? {}),
    [awayTeam]
  );

  const [selectedRefereeKit, setSelectedRefereeKit] =
    useState<string>("amarilla");

  const [jornadaSeleccionada, setJornadaSeleccionada] = useState(1);
  if (!match) {
    const partidosDeJornada = matches
      .filter((partido) => partido.matchday === jornadaSeleccionada)
      .sort((a, b) => `${a.scheduledDate}T${a.kickoffTime ?? "23:59"}`.localeCompare(`${b.scheduledDate}T${b.kickoffTime ?? "23:59"}`));
    return (
      <main className="min-h-screen bg-slate-950 px-5 py-12 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-4xl font-black">Kit Selector</h1>
          <p className="mt-3 text-slate-300">Selecciona un partido para ver las equipaciones de los equipos, sus porteros y el árbitro.</p>
          <label htmlFor="jornada-kit-selector" className="mt-8 block font-bold">Jornada</label>
          <select id="jornada-kit-selector" value={jornadaSeleccionada} onChange={(e) => setJornadaSeleccionada(Number(e.target.value))} className="mt-2 w-full max-w-xs rounded-xl border border-white/20 bg-slate-800 px-4 py-3 text-white">
            {Array.from({ length: 38 }, (_, index) => index + 1).map((numero) => <option key={numero} value={numero}>Jornada {numero}</option>)}
          </select>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {partidosDeJornada.map((partido) => (
              <Link key={partido.id} href={`/kit-selector?partido=${encodeURIComponent(partido.id)}`} className="rounded-2xl border border-white/15 bg-white/5 p-5 transition hover:border-blue-400 hover:bg-white/10">
                <span className="text-sm font-bold text-blue-300">Jornada {partido.matchday} · {partido.scheduledDate} · {partido.kickoffTime ?? "Hora pendiente"}</span>
                <span className="mt-2 block text-lg font-black">{partido.homeTeam} – {partido.awayTeam}</span>
                <span className="mt-3 block text-sm font-bold text-blue-300">Elegir equipaciones →</span>
              </Link>
            ))}
            {partidosDeJornada.length === 0 && <p className="text-slate-300">No hay partidos cargados para esta jornada.</p>}
          </div>
        </div>
      </main>
    );
  }

  const currentRefereeKit =
    refereeKits.find((kit) => kit.key === selectedRefereeKit) ??
    refereeKits[0];

  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* ESTADIO */}
      {homeTeam?.stadiumImage && (
        <img
          src={homeTeam.stadiumImage}
          alt={homeTeam.stadium}
          className="fixed inset-0 h-full w-full object-cover"
        />
      )}

      <div className="fixed inset-0 bg-slate-950/65" />
      <div className="fixed inset-0 bg-gradient-to-b from-slate-950/10 via-transparent to-slate-950/70" />

      <div className="relative z-10 mx-auto max-w-[1600px] px-5 py-10 sm:px-8">
        {/* VOLVER */}
        <Link
          href={`/partidos/${match.id}`}
          className="mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-2xl font-black text-white shadow-lg backdrop-blur-md transition hover:-translate-x-1 hover:bg-white/15"
          aria-label="Volver al partido"
        >
          ←
        </Link>

        {/* CABECERA */}
        <header>
          <p className="text-sm font-black uppercase tracking-[0.24em] text-blue-300">
            Kit Selector · Jornada {match.matchday}
          </p>

          <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                {match.homeTeam} – {match.awayTeam}
              </h1>

              <p className="mt-3 text-lg font-bold text-slate-200">
                {match.kickoffTime ?? "—"} ·{" "}
                {homeTeam?.stadium ?? "Estadio pendiente"}
              </p>
            </div>

            <span className="w-fit rounded-full border border-white/15 bg-black/30 px-4 py-2 text-sm font-black uppercase tracking-wide backdrop-blur">
              No empezado
            </span>
          </div>
        </header>

        {/* 3 COLUMNAS */}
        <section className="mt-10 grid gap-5 xl:grid-cols-[1fr_0.7fr_1fr]">
          {/* ================= LOCAL ================= */}
          <article className="rounded-[32px] border border-white/15 bg-black/35 p-6 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-4">
              {homeTeam?.crest && (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2">
                  <img
                    src={homeTeam.crest}
                    alt={match.homeTeam}
                    className="h-full w-full object-contain"
                  />
                </div>
              )}

              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">
                  Equipo local
                </p>

                <h2 className="mt-1 text-2xl font-black">
                  {match.homeTeam}
                </h2>
              </div>
            </div>

            <KitPartesSelector key={homeTeam?.slug + "-jugadores"} equipo={homeTeam?.slug} grupo="field" titulo="Jugadores" variantes={homeVariants} />
            <KitPartesSelector key={homeTeam?.slug + "-porteros"} equipo={homeTeam?.slug} grupo="goalkeeper" titulo="Portero" variantes={homeGoalkeeperVariants} />
          </article>

          {/* ================= ÁRBITRO ================= */}
          <article className="self-start rounded-[32px] border border-yellow-400/30 bg-black/45 p-6 shadow-2xl backdrop-blur-md">
            <div className="text-center">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-yellow-300">
                Equipo arbitral
              </p>

              <h2 className="mt-2 text-3xl font-black">
                Árbitro
              </h2>

              <p className="mt-2 text-sm text-slate-300">
                {match.refereeId ?? "Pendiente de designación"}
              </p>
            </div>

            {/* COLORES */}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {refereeKits.map((kit) => (
                <button
                  key={kit.key}
                  type="button"
                  onClick={() => setSelectedRefereeKit(kit.key)}
                  className={`rounded-xl px-3 py-2 text-xs font-black transition ${
                    selectedRefereeKit === kit.key
                      ? "bg-yellow-400 text-slate-950"
                      : "border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  {kit.label}
                </button>
              ))}
            </div>

            {/* EQUIPACIÓN ÁRBITRO */}
            <div className="mt-7 flex min-h-[720px] items-center justify-center p-3">
              <div className="flex min-h-[690px] w-full flex-col items-center justify-center overflow-hidden rounded-[28px] bg-white px-4 py-8 shadow-2xl">
                <img
                  src={`/referee-kits/${currentRefereeKit.shirt}`}
                  alt={`Camiseta arbitral ${currentRefereeKit.label}`}
                  className="h-72 w-full -translate-x-2 object-contain"
                />

                <img
  src="/referee-kits/pantalon_negro.png"
  alt="Pantalón arbitral negro"
  className="mt-2 h-40 w-[132%] max-w-none -translate-x-2 object-contain"
/>

                <img
  src={currentRefereeKit.socks}
  alt={`Medias arbitrales ${currentRefereeKit.label}`}
  className="mt-7 h-48 w-full max-w-none -translate-x-2 object-contain"
/>
              </div>
            </div>
          </article>

          {/* ================= VISITANTE ================= */}
          <article className="rounded-[32px] border border-white/15 bg-black/35 p-6 shadow-2xl backdrop-blur-md">
            <div className="flex items-center gap-4">
              {awayTeam?.crest && (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white p-2">
                  <img
                    src={awayTeam.crest}
                    alt={match.awayTeam}
                    className="h-full w-full object-contain"
                  />
                </div>
              )}

              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-300">
                  Equipo visitante
                </p>

                <h2 className="mt-1 text-2xl font-black">
                  {match.awayTeam}
                </h2>
              </div>
            </div>

            <KitPartesSelector key={awayTeam?.slug + "-jugadores"} equipo={awayTeam?.slug} grupo="field" titulo="Jugadores" variantes={awayVariants} />
            <KitPartesSelector key={awayTeam?.slug + "-porteros"} equipo={awayTeam?.slug} grupo="goalkeeper" titulo="Portero" variantes={awayGoalkeeperVariants} />
          </article>
        </section>
      </div>
    </main>
  );
}
export default function KitSelectorPage() {
  return (
    <Suspense fallback={<div>Cargando Kit Selector...</div>}>
      <KitSelectorContent />
    </Suspense>
  );
}
