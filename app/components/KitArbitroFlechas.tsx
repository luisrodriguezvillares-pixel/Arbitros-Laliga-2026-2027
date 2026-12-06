"use client";

import { useState, type ReactNode } from "react";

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
        
        <div className={compacto ? "flex h-52 min-h-0 items-center justify-center gap-1 overflow-hidden" : "flex h-72 items-center justify-center gap-1 sm:h-80"}>
          <Flechas nombre="camiseta arbitral"
            anterior={() => moverCamiseta(-1)} siguiente={() => moverCamiseta(1)} >
            <img key={camiseta.key + manga} src={`${base}${camiseta.key}-${manga}.webp`}
              alt={`Camiseta arbitral ${camiseta.titulo}, manga ${manga}`}
              className={compacto
                ? "block h-[188px] w-auto max-w-full object-contain"
                : "h-full w-full object-contain"} />
          </Flechas>
        </div>
        
        <div className={compacto
          ? "grid h-40 min-h-0 grid-cols-[40px_minmax(0,1fr)_40px] items-center overflow-hidden"
          : "grid h-52 grid-cols-[40px_minmax(0,1fr)_40px] items-center sm:h-60"}>
          <div />
          <div className="flex h-full min-h-0 min-w-0 items-center justify-center overflow-hidden">
            <img
              src={`${base}pantalon.webp`}
              alt="Pantalón negro arbitral"
              className={compacto
                ? "mx-auto block h-[144px] max-h-full w-auto max-w-full object-contain"
                : "mx-auto block h-full max-h-full w-auto max-w-full object-contain"}
            />
          </div>
          <div />
        </div>

        <div className={compacto ? "flex h-44 min-h-0 items-center justify-center gap-1 overflow-hidden" : "flex h-48 items-center justify-center gap-1 sm:h-52"}>
          <Flechas nombre="medias arbitrales"
            anterior={() => actualizar(indiceCamiseta, rotar(indiceMedias, -1), manga)} siguiente={() => actualizar(indiceCamiseta, rotar(indiceMedias, 1), manga)} >
            <img key={medias.key} src={`${base}${medias.key}-medias.webp`}
              alt={`Medias arbitrales ${medias.titulo}`}
              className={compacto
                ? "mx-auto block h-[156px] w-auto max-w-full object-contain"
                : "h-full w-full object-contain"} />
          </Flechas>
        </div>
      </div>
    </div>
  );
}
