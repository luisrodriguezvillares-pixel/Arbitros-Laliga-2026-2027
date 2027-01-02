"use client";

import Link from "next/link";
import KitArbitroFlechas, { type SeleccionArbitro } from "../components/KitArbitroFlechas";
import { supabase } from "../../lib/supabase";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePartidosOficiales } from "../data/horarios-compartidos";
import { teams } from "../data/teams";
import { imagenKit2027, variantesKit2027 } from "../data/kits2027";
import { getRefereeById } from "../data/referees";
import MaterialPartidoSelector, { MATERIAL_INICIAL, type MaterialPartido } from "../components/MaterialPartidoSelector";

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
  "visitante-2": "Visitante 2",
  alternativa: "Alternativa",
  "alternativa-2": "Alternativa 2",
  cuarta: "Cuarta",
  "local-2": "Local 2",
  quinta: "Quinta",
};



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
  { id: "medias", nombre: "Medias", alto: "h-36 sm:h-40", arriba: 0.695, abajo: 1 },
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
    let imagen = imagenKit2027(
      equipo,
      grupo,
      variante,
      "/kits/" + equipo + "/" + (grupo === "goalkeeper" ? "portero-" : "") + variante + ".png"
    );
    // Betis: dos combinaciones reales de la segunda equipación.
    if (equipo === "real-betis" && grupo === "field" && variante === "visitante-2") {
      if (prenda === "pantalon") imagen = "/kits-2026-27/real-betis/local.webp";
      if (prenda === "medias") imagen = "/kits-2026-27/real-betis/alternativa.webp";
    }
    // La tercera del Betis tiene dos opciones de medias (azules o verdes).
    if (equipo === "real-betis" && grupo === "field" &&
        variante === "alternativa-2" && prenda === "medias") {
      imagen = "/kits-2026-27/real-betis/alternativa-2-medias.webp";
    }
    // Racing: tercera equipación con dos pantalones. La variante 2
    // conserva camiseta y medias negras, y utiliza solo el pantalón verde.
    if (equipo === "r-racing-club" && grupo === "field" &&
        variante === "alternativa-2" && prenda === "pantalon") {
      imagen = "/kits-2026-27/r-racing-club/alternativa-pantalon-verde.webp";
    }
    const nombreBase = variantNames[variante] ?? variante;
    // Algunos originales incluyen varios pantalones o medias.
    let partes = 1;
    if (grupo === "field") {
      if (equipo === "rcd-espanyol-de-barcelona" && variante === "local") partes = 2;
      if (prenda !== "camiseta" &&
          ((equipo === "ca-osasuna" && variante === "local") ||
           (equipo === "celta" && variante === "alternativa"))) partes = 2;
      if (prenda === "medias" &&
          ((equipo === "elche-cf" && variante === "alternativa") ||
           (equipo === "valencia-cf" && variante === "visitante"))) partes = 2;
      if (prenda === "medias" && equipo === "sevilla-fc" && variante === "local") partes = 2;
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


// Cortes revisados con las imágenes 2026/27: camiseta, pantalón y medias.
// Cada variante usa sus propios límites; no se detecta nada en el navegador.
const limitesKitVerificados: Record<string, Record<string, [number, number]>> = {"athletic-club":{"alternativa":[0.4486,0.6622],"local":[0.4405,0.6595],"portero-alternativa":[0.4459,0.673],"portero-cuarta":[0.4514,0.673],"portero-local":[0.4514,0.673],"portero-visitante":[0.4514,0.673],"visitante":[0.4405,0.6595]},"atletico-de-madrid":{"alternativa":[0.4568,0.6784],"local":[0.4568,0.6784],"portero-alternativa":[0.4568,0.6703],"portero-local":[0.4459,0.6703],"portero-visitante":[0.4568,0.6703],"visitante":[0.4568,0.6784]},"ca-osasuna":{"alternativa":[0.4297,0.6811],"local":[0.4243,0.6757],"portero-alternativa":[0.4541,0.6892],"portero-cuarta":[0.4486,0.6892],"portero-local":[0.4486,0.6865],"portero-visitante":[0.4486,0.6892],"visitante":[0.4297,0.6784]},"celta":{"alternativa":[0.4541,0.6757],"local":[0.4541,0.6757],"portero-alternativa":[0.4459,0.6892],"portero-cuarta":[0.4459,0.6892],"portero-local":[0.4459,0.6892],"portero-visitante":[0.4459,0.6892],"visitante":[0.4514,0.6784]},"deportivo-alaves":{"alternativa":[0.4892,0.7081],"local-2":[0.4351,0.6811],"local":[0.4324,0.6811],"portero-alternativa":[0.4297,0.673],"portero-cuarta":[0.4297,0.673],"portero-local":[0.4378,0.673],"portero-visitante":[0.4297,0.673],"visitante":[0.4892,0.7108]},"elche-cf":{"alternativa":[0.4378,0.6892],"local":[0.4216,0.673],"portero-alternativa":[0.4541,0.6676],"portero-local":[0.4541,0.6649],"portero-visitante":[0.4595,0.6676],"visitante":[0.427,0.6703]},"fc-barcelona":{"alternativa":[0.4486,0.6432],"local-2":[0.4432,0.6432],"local":[0.4405,0.6432],"portero-alternativa":[0.4649,0.6486],"portero-local":[0.4649,0.6486],"portero-visitante":[0.4649,0.6459],"visitante":[0.4459,0.6432]},"getafe-cf":{"alternativa":[0.4432,0.6919],"local":[0.4432,0.6973],"portero-alternativa":[0.4595,0.6514],"portero-cuarta":[0.4568,0.6514],"portero-local":[0.4432,0.6865],"portero-visitante":[0.4432,0.6865],"visitante":[0.4432,0.6973]},"levante-ud":{"alternativa":[0.4459,0.7],"cuarta":[0.4432,0.6946],"local":[0.4189,0.673],"portero-alternativa":[0.4649,0.6703],"portero-cuarta":[0.4703,0.673],"portero-local":[0.4676,0.673],"portero-quinta":[0.4432,0.673],"portero-visitante":[0.4676,0.673],"visitante":[0.4459,0.7]},"malaga-cf":{"alternativa":[0.4351,0.6946],"local":[0.4351,0.6946],"portero-alternativa":[0.4757,0.6649],"portero-local":[0.4757,0.6649],"portero-visitante":[0.4541,0.6514],"visitante":[0.4351,0.6973]},"r-racing-club":{"alternativa":[0.4486,0.6459],"local-2":[0.473,0.6811],"local":[0.4703,0.6811],"portero-alternativa":[0.4811,0.6676],"portero-local":[0.4811,0.6676],"portero-visitante":[0.4811,0.6676],"visitante":[0.4703,0.6811]},"rayo-vallecano":{"alternativa":[0.4405,0.6865],"local":[0.4405,0.6865],"portero-alternativa":[0.4378,0.6811],"portero-local":[0.4378,0.6784],"portero-visitante":[0.4378,0.6811],"visitante":[0.4405,0.6865]},"rc-deportivo":{"alternativa":[0.4432,0.6757],"local":[0.4351,0.6757],"portero-alternativa":[0.4703,0.6595],"portero-cuarta":[0.473,0.6595],"portero-local":[0.4838,0.6838],"portero-visitante":[0.4243,0.6838],"visitante":[0.4351,0.6757]},"rcd-espanyol-de-barcelona":{"alternativa":[0.4297,0.6676],"local":[0.4297,0.6676],"portero-alternativa":[0.4432,0.6676],"portero-local":[0.4378,0.6676],"portero-visitante":[0.4108,0.6676],"visitante":[0.4297,0.6676]},"real-betis":{"local":[0.4514,0.6919],"portero-alternativa":[0.4649,0.6838],"portero-cuarta":[0.4622,0.6838],"portero-local":[0.4649,0.6838],"portero-visitante":[0.4622,0.6838],"visitante":[0.4514,0.6919]},"real-madrid":{"alternativa":[0.4351,0.673],"local":[0.427,0.6514],"portero-alternativa":[0.4378,0.6649],"portero-cuarta":[0.4378,0.6649],"portero-local":[0.4378,0.6649],"portero-visitante":[0.4378,0.6649],"visitante":[0.427,0.6514]},"real-sociedad":{"alternativa":[0.4378,0.673],"local":[0.4351,0.673],"portero-alternativa":[0.4405,0.6676],"portero-local":[0.4405,0.6649],"portero-visitante":[0.4378,0.6649],"visitante":[0.4324,0.6757]},"sevilla-fc":{"alternativa":[0.4351,0.6568],"local":[0.4324,0.6541],"portero-alternativa":[0.4324,0.6486],"portero-cuarta":[0.427,0.6459],"portero-local":[0.4216,0.6459],"portero-visitante":[0.4324,0.6486],"visitante":[0.4324,0.6541]},"valencia-cf":{"alternativa":[0.4432,0.6703],"local":[0.4324,0.6676],"portero-alternativa":[0.427,0.6541],"portero-cuarta":[0.427,0.6541],"portero-local":[0.427,0.6541],"portero-visitante":[0.427,0.6541],"visitante":[0.4459,0.673]},"villarreal-cf":{"alternativa":[0.4514,0.6838],"local":[0.4459,0.6811],"portero-alternativa":[0.4514,0.6622],"portero-local":[0.4486,0.6622],"portero-visitante":[0.4486,0.6622],"visitante":[0.4459,0.6838]}};

// Reduce los márgenes de fondo del PANTALÓN de cada club.
// Si no se distingue el fondo (por ejemplo pantalón blanco sobre blanco),
// conserva el recorte verificado original sin arriesgar la imagen.
function recortarSiluetaPantalon(origen: HTMLCanvasElement): HTMLCanvasElement {
  const w = origen.width;
  const h = origen.height;
  if (w < 20 || h < 20) return origen;
  const contexto = origen.getContext("2d", { willReadFrequently: true });
  if (!contexto) return origen;
  const pixeles = contexto.getImageData(0, 0, w, h).data;
  const rgb = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return [pixeles[i], pixeles[i + 1], pixeles[i + 2]];
  };
  const esquina = [rgb(2, 2), rgb(w - 3, 2), rgb(2, h - 3), rgb(w - 3, h - 3)];
  const fondo = [0, 1, 2].map(c => esquina.reduce((suma, p) => suma + p[c], 0) / 4);
  let izq = w, der = -1, sup = h, inf = -1;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      const diferencia = Math.abs(pixeles[i] - fondo[0]) +
        Math.abs(pixeles[i + 1] - fondo[1]) + Math.abs(pixeles[i + 2] - fondo[2]);
      if (pixeles[i + 3] < 180 || diferencia < 65) continue;
      izq = Math.min(izq, x);
      der = Math.max(der, x);
      sup = Math.min(sup, y);
      inf = Math.max(inf, y);
    }
  }
  const ancho = der - izq;
  const alto = inf - sup;
  if (ancho < w * 0.22 || alto < h * 0.20 || ancho > w * 0.97) return origen;
  const mx = Math.max(3, Math.round(w * 0.03));
  const my = Math.max(2, Math.round(h * 0.025));
  const x = Math.max(0, izq - mx);
  const y = Math.max(0, sup - my);
  const x2 = Math.min(w, der + mx + 2);
  const y2 = Math.min(h, inf + my + 2);
  const destino = document.createElement("canvas");
  destino.width = x2 - x;
  destino.height = y2 - y;
  const ctx = destino.getContext("2d");
  if (!ctx || destino.width < 5 || destino.height < 5) return origen;
  ctx.drawImage(origen, x, y, destino.width, destino.height,
    0, 0, destino.width, destino.height);
  return destino;
}

function ImagenPrendaKit({
  opcion, nombre, equipo, compacto = false
}: {
  opcion: OpcionKit; nombre: string; equipo?: string; compacto?: boolean;
}) {
  const [recorte, setRecorte] = useState<string | null>(null);
  const [errorImagen, setErrorImagen] = useState(false);

  useEffect(() => {
    let cancelado = false;
    setRecorte(null);
    setErrorImagen(false);
    const original = new window.Image();

    original.onload = () => {
      if (cancelado || !original.naturalWidth || !original.naturalHeight) return;
      const ancho = original.naturalWidth;
      const alto = original.naturalHeight;
      const nombreArchivo = opcion.imagen.split("/").pop()?.replace(/\.[^.]+$/, "") ?? "";
      const [limiteCamiseta, limitePantalon] =
        equipo === "atletico-de-madrid" && nombreArchivo === "portero-cuarta"
          ? [0.438, 0.668]
          : limitesKitVerificados[equipo ?? ""]?.[nombreArchivo] ?? [0.444, 0.675];

      // Evitar restos de las prendas vecinas dejando márgenes de separación.
      let inicio = 0;
      let fin = 1;
      if (nombre === "Camiseta") fin = limiteCamiseta - 0.006;
      else if (nombre === "Pantalón") {
        inicio = limiteCamiseta + 0.008;
        fin = limitePantalon - 0.008;
      } else if (nombre === "Medias") inicio = limitePantalon + 0.008;

      // Única imagen excepcional: la alternativa del Betis contiene
      // solamente las medias, sin camiseta ni pantalón.
      if (equipo === "real-betis" && nombreArchivo === "alternativa" && nombre === "Medias") {
        inicio = 0;
        fin = 1;
      }
      // Este archivo ya contiene únicamente las medias verdes de la tercera.
      if (equipo === "real-betis" && nombreArchivo === "alternativa-2-medias" && nombre === "Medias") {
        inicio = 0;
        fin = 1;
      }
      // El pantalón verde del Racing es una imagen individual, no un conjunto.
      if (equipo === "r-racing-club" &&
          nombreArchivo === "alternativa-pantalon-verde" && nombre === "Pantalón") {
        inicio = 0;
        fin = 1;
      }

      // Pantalón naranja (cuarta equipación del Atlético):
      // recorte verificado sobre el archivo original de 418 x 917 px.
      // Este rectángulo excluye completamente la camiseta y las medias,
      // y centra la prenda real, que está desplazada en la foto de origen.
      const esPantalonNaranja = equipo === "atletico-de-madrid" &&
        nombreArchivo === "portero-cuarta" && nombre === "Pantalón";
      const margenHorizontal = (opcion.derecha - opcion.izquierda) * 0.008;
      const izquierda = esPantalonNaranja
        ? Math.round((80 / 418) * ancho)
        : Math.max(0, Math.round((opcion.izquierda + margenHorizontal) * ancho));
      const derecha = esPantalonNaranja
        ? Math.round((370 / 418) * ancho)
        : Math.min(ancho, Math.round((opcion.derecha - margenHorizontal) * ancho));
      const arriba = esPantalonNaranja
        ? Math.round((402 / 917) * alto)
        : Math.max(0, Math.floor(inicio * alto));
      const abajo = esPantalonNaranja
        ? Math.round((613 / 917) * alto)
        : Math.min(alto, Math.ceil(fin * alto));
      const w = Math.max(1, derecha - izquierda);
      const h = Math.max(1, abajo - arriba);

      const lienzo = document.createElement("canvas");
      lienzo.width = w;
      lienzo.height = h;
      const contexto = lienzo.getContext("2d");
      if (!contexto) { setErrorImagen(true); return; }
      contexto.drawImage(original, izquierda, arriba, w, h, 0, 0, w, h);
      if (!cancelado) {
        try {
          const salida = nombre === "Pantalón" ? recortarSiluetaPantalon(lienzo) : lienzo;
          setRecorte(salida.toDataURL("image/webp", 0.94));
        } catch {
          setErrorImagen(true);
        }
      }
    };
    original.onerror = () => { if (!cancelado) setErrorImagen(true); };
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
          className={compacto
            ? "mx-auto block h-auto w-auto object-contain"
            : nombre === "Camiseta"
            ? "block h-[94%] w-[88%] object-contain"
            : nombre === "Pantalón"
            ? "mx-auto block h-auto w-auto max-h-[120px] max-w-[75%] object-contain"
            : "block h-[92%] w-[70%] object-contain"}
          style={compacto ? {
            maxWidth: nombre === "Camiseta" ? "min(180px, 100%)" :
                      nombre === "Pantalón" ? "min(106px, 100%)" :
                      "min(130px, 100%)",
            maxHeight: nombre === "Camiseta" ? 120 :
                       nombre === "Pantalón" ? 63 : 88,
            // Centrado medido sobre la silueta de la cuarta equipación naranja.
            transform: equipo === "atletico-de-madrid" &&
              nombre === "Pantalón" && opcion.imagen.endsWith("/portero-cuarta.webp")
                ? "translateX(10px)" : undefined
          } : equipo === "atletico-de-madrid" &&
                nombre === "Pantalón" && opcion.imagen.endsWith("/portero-cuarta.webp")
              ? { transform: "translateX(10px)" } : undefined} />
      ) : (
        <span className="text-xs font-medium text-slate-400">
          {errorImagen ? "Imagen no disponible" : "Cargando prenda…"}
        </span>
      )}
    </div>
  );
}

function KitPartesSelector({
  equipo, grupo, titulo, variantes, inicial, onChange, compacto = false
}: {
  equipo: string | undefined;
  grupo: GrupoKit;
  titulo: string;
  variantes: string[];
  compacto?: boolean;
  inicial?: Record<PrendaKit, number>;
  onChange?: (seleccion: Record<PrendaKit, number>) => void;
}) {
  const [indices, setIndices] = useState<Record<PrendaKit, number>>(
    inicial ?? { camiseta: 0, pantalon: 0, medias: 0 }
  );
  const actualizar = (seleccion: Record<PrendaKit, number>) => {
    setIndices(seleccion);
    onChange?.(seleccion);
  };
  const opciones = useMemo(() => ({
    camiseta: opcionesPrendaKit(equipo, grupo, "camiseta", variantes),
    pantalon: opcionesPrendaKit(equipo, grupo, "pantalon", variantes),
    medias: opcionesPrendaKit(equipo, grupo, "medias", variantes),
  }), [equipo, grupo, variantes]);

  if (!variantes.length) return null;
  const mover = (prenda: PrendaKit, delta: number) => {
    const total = opciones[prenda].length;
    if (!total) return;
    actualizar({
      ...indices,
      [prenda]: ((indices[prenda] + delta) % total + total) % total
    });
  };
  const conjuntoCompleto = (variante: string) => {
    actualizar({
      camiseta: Math.max(0, opciones.camiseta.findIndex((opcion) => opcion.variante === variante)),
      pantalon: Math.max(0, opciones.pantalon.findIndex((opcion) => opcion.variante === variante)),
      medias: Math.max(0, opciones.medias.findIndex((opcion) => opcion.variante === variante)),
    });
  };

  return (
    <div className={compacto ? "mt-3" : "mt-6"}>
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
            className="kit-variante-boton rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-blue-600"
            title="Aplicar esta equipación completa"
          >
            {variantNames[variante] ?? variante}
          </button>
        ))}
      </div>
      <div className="kit-escaparate overflow-hidden rounded-[26px] border border-white/15 bg-white px-3 py-2 shadow-2xl">
        {prendasKit.map((prenda) => {
          const lista = opciones[prenda.id];
          if (!lista.length) return null;
          const activo = indices[prenda.id] % lista.length;
          const seleccionada = lista[activo];
          return (
            <div key={prenda.id} className="kit-prenda-fila py-0.5">
              <div className={"flex items-center gap-2 " + (
                compacto
                  ? ({camiseta:"h-32", pantalon:"h-24", medias:"h-24"}[prenda.id])
                  : prenda.alto
              )}>
                <button
                  type="button"
                  disabled={lista.length < 2}
                  onClick={() => mover(prenda.id, -1)}
                  aria-label={"Anterior " + prenda.nombre.toLowerCase()}
                  className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-100 text-3xl font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-20 sm:w-10"
                >‹</button>
                <div className="kit-imagen-marco flex h-full min-w-0 flex-1 items-center justify-center bg-white">
                  <div key={`${prenda.id}-${activo}`} className="kit-cambio-prenda flex h-full w-full items-center justify-center"><ImagenPrendaKit opcion={seleccionada} nombre={prenda.nombre} equipo={equipo} compacto={compacto} /></div>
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
  const matches = usePartidosOficiales();

  const searchParams = useSearchParams();
  const matchId = searchParams.get("partido");
  // EQUIPACIONES INTEGRADAS CON GUARDADO
  const integrado = searchParams.get("integrado") === "1";
  type PrendasElegidas = Record<PrendaKit, number>;
  const [equiposElegidos, setEquiposElegidos] = useState<Record<string, PrendasElegidas>>({});
  const [arbitroElegido, setArbitroElegido] = useState<SeleccionArbitro>({ indiceCamiseta: 0, indiceMedias: 0, manga: "corta" });
  const [version, setVersion] = useState(0);
  const [confirmado, setConfirmado] = useState(false);
  const [editando, setEditando] = useState(false);
  const [ocultoKit, setOcultoKit] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [materialElegido, setMaterialElegido] = useState<MaterialPartido>(MATERIAL_INICIAL);
  const [refereeId, setRefereeId] = useState<string | null>(null);
  const [recargarSilbato, setRecargarSilbato] = useState(0);
  useEffect(() => {
    if (!integrado || !matchId) return;
    let cancelado = false;
    setCargando(true);
    setConfirmado(false);
    setEditando(false);
    setMaterialElegido(MATERIAL_INICIAL);
    setMensaje("");
    supabase.from("equipaciones_partido").select("seleccion").eq("match_id", matchId).maybeSingle()
      .then(({ data, error }) => {
        if (cancelado) return;
        if (error) setMensaje("No se pudo consultar Supabase: " + error.message);
        else if (data?.seleccion) {
          const elegidas = data.seleccion as {
            equipos?: Record<string, PrendasElegidas>;
            arbitro?: SeleccionArbitro;
            material?: MaterialPartido;
          };
          setEquiposElegidos(elegidas.equipos ?? {});
          setArbitroElegido(elegidas.arbitro ?? { indiceCamiseta: 0, indiceMedias: 0, manga: "corta" });
          setMaterialElegido({
            munequera: elegidas.material?.munequera ?? "pendiente",
            silbato: {
              estado: elegidas.material?.silbato?.estado ?? "pendiente",
              comentario: elegidas.material?.silbato?.comentario ?? "",
              correccion: elegidas.material?.silbato?.correccion ?? "",
            },
          });
          setConfirmado(true);
        }
        setVersion(v => v + 1);
        setCargando(false);
      });
    return () => { cancelado = true; };
  }, [integrado, matchId]);

  useEffect(() => {
    if (!integrado || !matchId) return;
    const contenido = document.querySelector("main");
    if (!contenido) return;
    const publicarAltura = () => {
      const altura = Math.ceil(contenido.getBoundingClientRect().height);
      window.parent.postMessage({
        tipo: "altura-kit-selector", partido: matchId,
        altura
      }, window.location.origin);
    };
    const observador = new ResizeObserver(publicarAltura);
    observador.observe(contenido);
    publicarAltura();
    return () => observador.disconnect();
  }, [integrado, matchId]);

  useEffect(() => {
    if (!integrado || !matchId) return;
    let cancelado = false;
    const datoInicial = matches.find(m => m.id === matchId)?.refereeId ?? null;
    setRefereeId(datoInicial);
    supabase.from("designaciones_arbitrales").select("referee_id").eq("match_id", matchId).maybeSingle()
      .then(({ data, error }) => {
        if (!cancelado && !error) setRefereeId(data?.referee_id ?? datoInicial);
      });
    return () => { cancelado = true; };
  }, [integrado, matchId]);

  async function seleccionarMaterial(nuevo: MaterialPartido) {
    setMaterialElegido(nuevo);
    if (!integrado || !matchId) return;

    // Las muñequeras se confirman automáticamente por partido:
    // no dependen de pulsar «Guardar equipaciones» ni de confirmar el silbato.
    if (nuevo.munequera === materialElegido.munequera) return;
    if (cargando || guardando) {
      setMensaje("El kit todavía se está guardando. Vuelve a seleccionar la muñequera.");
      return;
    }

    setGuardando(true);
    setMensaje("Guardando muñequera…");
    try {
      const { data: actual, error: errorLectura } = await supabase
        .from("equipaciones_partido")
        .select("seleccion")
        .eq("match_id", matchId).maybeSingle();
      if (errorLectura) throw new Error(errorLectura.message);

      const seleccionActual = (actual?.seleccion ?? {}) as Record<string, unknown>;
      const materialActual = (seleccionActual.material ?? {}) as Record<string, unknown>;
      const seleccion = {
        ...seleccionActual,
        // Respetar cualquier kit ya guardado; los cambios de equipaciones
        // que todavía se estén editando seguirán usando su botón habitual.
        refereeId: refereeId ?? seleccionActual.refereeId ?? null,
        material: {
          ...materialActual,
          munequera: nuevo.munequera,
        },
      };
      const { error: errorEscritura } = await supabase
        .from("equipaciones_partido")
        .upsert({ match_id: matchId, seleccion, updated_at: new Date().toISOString() },
          { onConflict: "match_id" });
      if (errorEscritura) throw new Error(errorEscritura.message);
      const { data: comprobado, error: errorVerificacion } = await supabase
        .from("equipaciones_partido")
        .select("seleccion").eq("match_id", matchId).maybeSingle();
      if (errorVerificacion ||
          (comprobado?.seleccion as { material?: { munequera?: string } } | null)
            ?.material?.munequera !== nuevo.munequera) {
        throw new Error(errorVerificacion?.message ?? "No se pudo verificar el cambio.");
      }
      setMensaje("Muñequera guardada automáticamente ✓");
    } catch (e) {
      setMensaje("No se guardó la muñequera: " +
        (e instanceof Error ? e.message : "Error desconocido"));
    } finally { setGuardando(false); }
  }

  async function guardarEquipaciones() {
    if (!matchId || guardando || cargando) return;
    const nombreArbitro = getRefereeById(refereeId)?.name ?? null;
    if (nombreArbitro && materialElegido.silbato.estado === "incorrecto" &&
        !materialElegido.silbato.comentario.trim()) {
      setMensaje("Añade un comentario sobre el silbato incorrecto."); return;
    }
    setGuardando(true);
    setMensaje("");
    try {
      // Una corrección escrita modifica únicamente el texto de la ficha;
      // nunca se modifica automáticamente la imagen del silbato.
      const modelo = materialElegido.silbato.estado === "incorrecto"
        ? materialElegido.silbato.correccion.trim() : "";
      if (modelo && nombreArbitro) {
        const { data: auth, error: errorAuth } = await supabase.auth.getUser();
        if (errorAuth || !auth.user) throw new Error("Debes iniciar sesión para corregir el silbato.");
        const { data: permiso, error: errorPermiso } = await supabase.from("usuarios")
          .select("rol").eq("id", auth.user.id).maybeSingle();
        if (errorPermiso || !["admin", "valorador"].includes(permiso?.rol ?? "")) {
          throw new Error("La corrección del silbato requiere permiso de valorador o administrador.");
        }
        const { data: fichas, error: errorFicha } = await supabase.from("arbitros")
          .select("id,nombre_apellidos,silbato").limit(150);
        if (errorFicha) throw new Error("No se pudo consultar la ficha: " + errorFicha.message);
        const normalizar = (texto: string) => texto.normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
        const encontradas = (fichas ?? []).filter(f =>
          normalizar(f.nombre_apellidos) === normalizar(nombreArbitro));
        if (encontradas.length !== 1) throw new Error("No existe una ficha única para corregir el silbato.");
        if (encontradas[0].silbato !== modelo) {
          const { error: errorUpdate, count } = await supabase.from("arbitros")
            .update({ silbato: modelo }, { count: "exact" }).eq("id", encontradas[0].id);
          if (errorUpdate || count !== 1) throw new Error(
            "No se pudo actualizar el silbato en la ficha: " + (errorUpdate?.message ?? "0 registros modificados"));
        }
      }
      const { error } = await supabase.from("equipaciones_partido").upsert({
        match_id: matchId,
        seleccion: { equipos: equiposElegidos, arbitro: arbitroElegido, material: materialElegido, refereeId },
        updated_at: new Date().toISOString()
      }, { onConflict: "match_id" });
      if (error) throw new Error("Error al guardar equipaciones y material: " + error.message);

      // Verificar la escritura real: mostrar éxito solo si el valor guardado
      // en Supabase coincide con la muñequera elegida para este partido.
      const { data: comprobado, error: errorComprobacion } = await supabase
        .from("equipaciones_partido")
        .select("seleccion")
        .eq("match_id", matchId)
        .maybeSingle();
      if (errorComprobacion || !comprobado?.seleccion) {
        throw new Error("El guardado se ha enviado, pero no se ha podido comprobar en Supabase. " +
          (errorComprobacion?.message ?? "No se puede leer el registro."));
      }
      const guardado = comprobado.seleccion as {
        refereeId?: string | null;
        material?: { munequera?: string };
      };
      if (guardado.material?.munequera !== materialElegido.munequera ||
          guardado.refereeId !== refereeId) {
        throw new Error("No coincide el material o el árbitro guardado. No se ha confirmado.");
      }
      if (modelo) setRecargarSilbato(n => n + 1);
      setConfirmado(true);
      setEditando(false);
      setMensaje("Equipaciones y muñequera guardadas y comprobadas en Supabase ✓");
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : "No se ha podido guardar.");
    } finally { setGuardando(false); }
  }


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



  return (
    <main className={`relative overflow-hidden bg-slate-950 text-white ${integrado ? "min-h-0" : "min-h-screen"}`}>
      {integrado && <style>{`body > header { display: none !important; }`}</style>}
      {/* ESTADIO */}
      {homeTeam?.stadiumImage && (
        <img
          src={homeTeam.stadiumImage}
          alt={homeTeam.stadium}
          className={integrado ? "hidden" : "fixed inset-0 h-full w-full object-cover"}
        />
      )}

      <div className={integrado ? "hidden" : "fixed inset-0 bg-slate-950/65"} />
      <div className={integrado ? "hidden" : "fixed inset-0 bg-gradient-to-b from-slate-950/10 via-transparent to-slate-950/70"} />

      <div className={integrado ? "relative z-10 mx-auto max-w-[1600px] px-2 py-4" : "relative z-10 mx-auto max-w-[1600px] px-5 py-10 sm:px-8"}>
        {/* VOLVER */}
        <Link
          href={`/partidos/${match.id}`}
          className={`${integrado ? "hidden" : "inline-flex"} mb-6 h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-black/40 text-2xl font-black text-white shadow-lg backdrop-blur-md transition hover:-translate-x-1 hover:bg-white/15`}
          aria-label="Volver al partido"
        >
          ←
        </Link>

        {/* CABECERA */}
        <header className={integrado ? "hidden" : "kit-cabecera"}>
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

        {integrado && (
          <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-yellow-300/30 bg-gradient-to-r from-yellow-500/[0.12] via-slate-950/80 to-slate-950/80 shadow-[0_12px_35px_rgba(2,6,23,0.2)] ${ocultoKit ? "mb-1 p-2" : "mb-4 p-4"}`}>
            <div>
              <h2 className={ocultoKit ? "text-sm font-bold" : "text-lg font-black tracking-tight"}>Kit Selector del partido</h2>
              {!ocultoKit && <p className="text-xs text-slate-300">{confirmado && !editando ? "Equipaciones confirmadas" : "Selecciona jugadores, porteros y árbitro"}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {confirmado && !editando ? (
                <button type="button"
                  className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-blue-500"
                  onClick={() => {
                    setEditando(true);
                    setOcultoKit(false);
                  }}>
                  Editar equipaciones
                </button>
              ) : (
                <button type="button"
                  className="rounded-lg bg-yellow-300 px-3 py-2 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-yellow-200 disabled:opacity-40"
                  onClick={guardarEquipaciones}
                  disabled={guardando || cargando}>
                  {guardando ? "Guardando…" : "Guardar equipaciones"}
                </button>
              )}
              <button type="button"
                aria-expanded={!ocultoKit}
                aria-controls="kit-equipaciones-detalle"
                onClick={() => setOcultoKit(actual => !actual)}
                className="rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-bold text-white hover:bg-white/20">
                {ocultoKit ? "Mostrar" : "Ocultar"}
              </button>
            </div>
            {mensaje && <p role="status" className="w-full text-xs text-amber-200">{mensaje}</p>}
          </div>
        )}
        {/* 3 COLUMNAS */}
        <fieldset id="kit-equipaciones-detalle"
          disabled={integrado && (cargando || (confirmado && !editando))}
          className={integrado && ocultoKit ? "hidden" : "min-w-0 border-0 p-0"}>
        <section className={`kit-tres-columnas ${integrado ? "mt-2 md:grid-cols-3" : "mt-10 xl:grid-cols-[1fr_1fr_1fr]"} grid gap-3`}>
          {/* ================= LOCAL ================= */}
          <article className={integrado ? "min-w-0 rounded-2xl border border-white/15 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-3 shadow-[0_12px_32px_rgba(2,6,23,0.2)]" : "rounded-[30px] border border-white/20 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-md"}>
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

            <KitPartesSelector compacto={integrado} key={homeTeam?.slug + "-jugadores-" + version} equipo={homeTeam?.slug} grupo="field" titulo="Jugadores" variantes={homeVariants} inicial={equiposElegidos["local-jugadores"]} onChange={(x) => setEquiposElegidos(prev => ({...prev, "local-jugadores": x}))} />
            <KitPartesSelector compacto={integrado} key={homeTeam?.slug + "-porteros-" + version} equipo={homeTeam?.slug} grupo="goalkeeper" titulo="Portero" variantes={homeGoalkeeperVariants} inicial={equiposElegidos["local-porteros"]} onChange={(x) => setEquiposElegidos(prev => ({...prev, "local-porteros": x}))} />
          </article>

          {/* ================= ÁRBITRO ================= */}
          <article className={integrado ? "min-w-0 self-start rounded-2xl border border-amber-300/40 bg-gradient-to-b from-slate-900/95 to-slate-950/90 p-3 shadow-[0_15px_40px_rgba(245,158,11,0.1)]" : "self-start rounded-[30px] border border-amber-300/40 bg-slate-950/80 p-6 shadow-2xl backdrop-blur-md"}>
            <div className="text-center">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-yellow-300">Equipo arbitral</p>
              <h2 className="mt-2 text-3xl font-black">Árbitro</h2>
              <p className="mt-2 text-sm text-slate-300">{match.refereeId ?? "Pendiente de designación"}</p>
            </div>
            <KitArbitroFlechas compacto={integrado} key={"arbitro-" + version} inicial={arbitroElegido} onChange={setArbitroElegido} />
            {integrado && (
              <MaterialPartidoSelector
                nombreArbitro={getRefereeById(refereeId)?.name ?? null}
                value={materialElegido}
                onChange={seleccionarMaterial}
                disabled={cargando || (confirmado && !editando)}
                recargarSilbato={recargarSilbato}
              />
            )}
          </article>

          {/* ================= VISITANTE ================= */}
          <article className={integrado ? "min-w-0 rounded-2xl border border-white/15 bg-gradient-to-b from-slate-900/90 to-slate-950/90 p-3 shadow-[0_12px_32px_rgba(2,6,23,0.2)]" : "rounded-[30px] border border-white/20 bg-slate-950/70 p-6 shadow-2xl backdrop-blur-md"}>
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

            <KitPartesSelector compacto={integrado} key={awayTeam?.slug + "-jugadores-" + version} equipo={awayTeam?.slug} grupo="field" titulo="Jugadores" variantes={awayVariants} inicial={equiposElegidos["visitante-jugadores"]} onChange={(x) => setEquiposElegidos(prev => ({...prev, "visitante-jugadores": x}))} />
            <KitPartesSelector compacto={integrado} key={awayTeam?.slug + "-porteros-" + version} equipo={awayTeam?.slug} grupo="goalkeeper" titulo="Portero" variantes={awayGoalkeeperVariants} inicial={equiposElegidos["visitante-porteros"]} onChange={(x) => setEquiposElegidos(prev => ({...prev, "visitante-porteros": x}))} />
          </article>
        </section>
        </fieldset>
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
