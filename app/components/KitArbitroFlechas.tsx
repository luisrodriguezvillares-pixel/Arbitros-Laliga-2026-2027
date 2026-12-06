"use client";

import { useEffect, useState, type ReactNode } from "react";

type Color = "amarilla" | "roja" | "negra" | "turquesa" | "azul";
type Manga = "corta" | "larga";

const colores: { key: Color; titulo: string; fondo: string }[] = [
  { key: "amarilla", titulo: "Amarillo", fondo: "#edff00" },
  { key: "roja", titulo: "Rojo", fondo: "#ea1222" },
  { key: "negra", titulo: "Negro", fondo: "#191919" },
  { key: "turquesa", titulo: "Turquesa", fondo: "#62dccc" },
  { key: "azul", titulo: "Azul", fondo: "#38bdfa" },
];

const base = "/referee-kits/2026-27/";

function Flechas({
  anterior, siguiente, nombre, children, disabled = false,
}: {
  anterior: () => void; siguiente: () => void; nombre: string; children: ReactNode; disabled?: boolean;
}) {
  return (
    <div className="grid h-full w-full grid-cols-[40px_minmax(0,1fr)_40px] items-center">
      <button type="button" onClick={anterior} disabled={disabled}
        aria-label={`Anterior ${nombre}`}
        className="z-10 flex h-11 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-3xl font-bold text-slate-800 shadow-sm transition hover:bg-yellow-100 disabled:opacity-30"
      >‹</button>
      <div className="flex h-full min-w-0 items-center justify-center overflow-hidden">{children}</div>
      <button type="button" onClick={siguiente} disabled={disabled}
        aria-label={`Siguiente ${nombre}`}
        className="z-10 flex h-11 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-3xl font-bold text-slate-800 shadow-sm transition hover:bg-yellow-100 disabled:opacity-30"
      >›</button>
    </div>
  );
}

// Centra la silueta real de cada prenda; los originales tienen márgenes asimétricos.
function ImagenArbitroCentrada({ src, alt, className }: {
  src: string; alt: string; className: string;
}) {
  const [imagenFinal, setImagenFinal] = useState(src);

  useEffect(() => {
    let cancelado = false;
    setImagenFinal(src);
    const original = new window.Image();
    original.onload = () => {
      try {
        const escala = Math.min(1, 320 / Math.max(original.naturalWidth, original.naturalHeight));
        const ancho = Math.max(1, Math.round(original.naturalWidth * escala));
        const alto = Math.max(1, Math.round(original.naturalHeight * escala));
        const prueba = document.createElement("canvas");
        prueba.width = ancho;
        prueba.height = alto;
        const ctx = prueba.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;
        ctx.drawImage(original, 0, 0, ancho, alto);
        const px = ctx.getImageData(0, 0, ancho, alto).data;
        const pixel = (x: number, y: number) => {
          const i = (y * ancho + x) * 4;
          return [px[i], px[i + 1], px[i + 2]];
        };
        const esquinas = [pixel(0, 0), pixel(ancho - 1, 0), pixel(0, alto - 1), pixel(ancho - 1, alto - 1)];
        const fondo = [0, 1, 2].map(c => esquinas.reduce((sum, p) => sum + p[c], 0) / 4);
        let izquierda = ancho, derecha = -1, arriba = alto, abajo = -1;
        for (let y = 0; y < alto; y++) {
          for (let x = 0; x < ancho; x++) {
            const i = (y * ancho + x) * 4;
            const diferencia = Math.abs(px[i] - fondo[0]) + Math.abs(px[i + 1] - fondo[1]) + Math.abs(px[i + 2] - fondo[2]);
            // La pequeña diferencia entre fondo blanco y gris no cuenta como prenda.
            if (px[i + 3] < 60 || diferencia < 100) continue;
            izquierda = Math.min(izquierda, x);
            derecha = Math.max(derecha, x);
            arriba = Math.min(arriba, y);
            abajo = Math.max(abajo, y);
          }
        }
        if (derecha <= izquierda || abajo <= arriba) return;
        const margen = Math.max(3, Math.round(Math.min(ancho, alto) * 0.015));
        const x1 = Math.max(0, Math.floor((izquierda - margen) / escala));
        const y1 = Math.max(0, Math.floor((arriba - margen) / escala));
        const x2 = Math.min(original.naturalWidth, Math.ceil((derecha + margen + 1) / escala));
        const y2 = Math.min(original.naturalHeight, Math.ceil((abajo + margen + 1) / escala));
        const recorte = document.createElement("canvas");
        recorte.width = x2 - x1;
        recorte.height = y2 - y1;
        const salida = recorte.getContext("2d");
        if (!salida || recorte.width <= 0 || recorte.height <= 0) return;
        salida.drawImage(original, x1, y1, recorte.width, recorte.height, 0, 0, recorte.width, recorte.height);
        if (!cancelado) setImagenFinal(recorte.toDataURL("image/webp", 0.92));
      } catch {
        // Si un navegador no permite el recorte, usar imagen original.
        if (!cancelado) setImagenFinal(src);
      }
    };
    original.src = src;
    return () => { cancelado = true; };
  }, [src]);

  return <img src={imagenFinal} alt={alt} className={className} />;
}

export type SeleccionArbitro = { indiceCamiseta: number; indiceMedias: number; manga: Manga };
export default function KitArbitroFlechas({ inicial, onChange, compacto = false }: {
  compacto?: boolean;
  inicial?: SeleccionArbitro;
  onChange?: (seleccion: SeleccionArbitro) => void;
} = {}) {
  const [indiceCamiseta, setIndiceCamiseta] = useState(inicial?.indiceCamiseta ?? 0);
  const [indiceMedias, setIndiceMedias] = useState(inicial?.indiceMedias ?? 0);
  const [manga, setManga] = useState<Manga>(inicial?.manga ?? "corta");
  const camiseta = colores[indiceCamiseta];
  const medias = colores[indiceMedias];

  const rotar = (n: number, delta: number) => (n + delta + colores.length) % colores.length;
  const actualizar = (camiseta: number, medias: number, tipo: Manga) => {
    setIndiceCamiseta(camiseta);
    setIndiceMedias(medias);
    setManga(tipo);
    onChange?.({ indiceCamiseta: camiseta, indiceMedias: medias, manga: tipo });
  };
  const moverCamiseta = (delta: number) => {
    actualizar(rotar(indiceCamiseta, delta), indiceMedias, manga);
  };

  return (
    <div className={compacto ? "mt-3 space-y-2" : "mt-6 space-y-3"}>
      <p className="text-center text-xs text-slate-300">
        Las flechas cambian el color manteniendo la manga seleccionada. Las medias son independientes.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {colores.map((c, i) => (
          <button key={c.key} type="button" onClick={() => actualizar(i, i, manga)}
            className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${i === indiceCamiseta ? "border-yellow-300 bg-yellow-300 text-slate-950" : "border-white/25 bg-white/10 text-white hover:bg-white/20"}`}
          >{c.titulo}</button>
        ))}
      </div>
      <div className="flex justify-center gap-2" role="group" aria-label="Tipo de manga del árbitro">
        {(["corta", "larga"] as const).map((tipo) => (
          <button key={tipo} type="button" onClick={() => actualizar(indiceCamiseta, indiceMedias, tipo)}
            aria-pressed={manga === tipo}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${manga === tipo ? "bg-yellow-300 text-slate-950" : "border border-white/25 bg-white/10 text-white hover:bg-white/20"}`}
          >Manga {tipo}</button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[26px] border border-white/15 bg-white px-1 py-3 shadow-2xl">
        
        <div className={compacto ? "flex h-[196px] min-h-0 items-center justify-center gap-1 overflow-hidden" : "flex h-72 items-center justify-center gap-1 sm:h-80"}>
          <Flechas nombre="camiseta arbitral"
            anterior={() => moverCamiseta(-1)} siguiente={() => moverCamiseta(1)} >
            <ImagenArbitroCentrada key={camiseta.key + manga}
              src={`${base}${camiseta.key}-${manga}.webp`}
              alt={`Camiseta arbitral ${camiseta.titulo}, manga ${manga}`}
              className={compacto
                ? "mx-auto block h-auto w-auto max-h-[188px] max-w-[190px] object-contain"
                : "mx-auto block h-full w-auto max-w-full object-contain"} />
          </Flechas>
        </div>
        
        <div className={compacto
          ? "grid h-[132px] min-h-0 grid-cols-[40px_minmax(0,1fr)_40px] items-center overflow-hidden"
          : "grid h-52 grid-cols-[40px_minmax(0,1fr)_40px] items-center sm:h-60"}>
          <div />
          <div className="flex h-full min-h-0 min-w-0 items-center justify-center overflow-hidden">
            <ImagenArbitroCentrada
              src={`${base}pantalon.webp`}
              alt="Pantalón negro arbitral"
              className={compacto
                ? "mx-auto block h-auto w-auto max-h-[120px] max-w-[155px] object-contain"
                : "mx-auto block h-full max-h-full w-auto max-w-full object-contain scale-[0.78]"}
            />
          </div>
          <div />
        </div>

        <div className={compacto ? "flex h-[160px] min-h-0 items-center justify-center gap-1 overflow-hidden" : "flex h-48 items-center justify-center gap-1 sm:h-52"}>
          <Flechas nombre="medias arbitrales"
            anterior={() => actualizar(indiceCamiseta, rotar(indiceMedias, -1), manga)} siguiente={() => actualizar(indiceCamiseta, rotar(indiceMedias, 1), manga)} >
            <ImagenArbitroCentrada key={medias.key}
              src={`${base}${medias.key}-medias.webp`}
              alt={`Medias arbitrales ${medias.titulo}`}
              className={compacto
                ? "mx-auto block h-auto w-auto max-h-[148px] max-w-[120px] object-contain"
                : "mx-auto block h-full w-auto max-w-full object-contain"} />
          </Flechas>
        </div>
      </div>
    </div>
  );
}
