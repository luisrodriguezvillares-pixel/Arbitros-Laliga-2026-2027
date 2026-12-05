"use client";

import { useState, type ReactNode, type Dispatch, type SetStateAction } from "react";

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
    <>
      <button type="button" onClick={anterior} disabled={disabled}
        aria-label={`Anterior ${nombre}`}
        className="z-10 flex h-11 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-3xl font-bold text-slate-800 shadow-sm transition hover:bg-yellow-100 disabled:opacity-30"
      >‹</button>
      <div className="flex h-full min-w-0 flex-1 items-center justify-center">{children}</div>
      <button type="button" onClick={siguiente} disabled={disabled}
        aria-label={`Siguiente ${nombre}`}
        className="z-10 flex h-11 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-slate-100 text-3xl font-bold text-slate-800 shadow-sm transition hover:bg-yellow-100 disabled:opacity-30"
      >›</button>
    </>
  );
}

export default function KitArbitroFlechas() {
  const [indiceCamiseta, setIndiceCamiseta] = useState(0);
  const [indiceMedias, setIndiceMedias] = useState(0);
  const [manga, setManga] = useState<Manga>("corta");
  const camiseta = colores[indiceCamiseta];
  const medias = colores[indiceMedias];

  const rotar = (actualizar: Dispatch<SetStateAction<number>>, delta: number) =>
    actualizar((n) => (n + delta + colores.length) % colores.length);

  // Las flechas de la camiseta pasan por las 10 combinaciones:
  // 5 colores × manga corta/larga. No afectan a las medias.
  const moverCamiseta = (delta: number) => {
    const actual = indiceCamiseta * 2 + (manga === "larga" ? 1 : 0);
    const nuevo = (actual + delta + colores.length * 2) % (colores.length * 2);
    setIndiceCamiseta(Math.floor(nuevo / 2));
    setManga(nuevo % 2 === 0 ? "corta" : "larga");
  };

  return (
    <div className="mt-6 space-y-3">
      <p className="text-center text-xs text-slate-300">
        Flechas de camiseta: cambian color y manga. Las medias se cambian por separado.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {colores.map((c, i) => (
          <button key={c.key} type="button" onClick={() => {setIndiceCamiseta(i); setIndiceMedias(i);}}
            className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${i === indiceCamiseta ? "border-yellow-300 bg-yellow-300 text-slate-950" : "border-white/25 bg-white/10 text-white hover:bg-white/20"}`}
          >{c.titulo}</button>
        ))}
      </div>
      <div className="flex justify-center gap-2" role="group" aria-label="Tipo de manga del árbitro">
        {(["corta", "larga"] as const).map((tipo) => (
          <button key={tipo} type="button" onClick={() => setManga(tipo)}
            aria-pressed={manga === tipo}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition ${manga === tipo ? "bg-yellow-300 text-slate-950" : "border border-white/25 bg-white/10 text-white hover:bg-white/20"}`}
          >Manga {tipo}</button>
        ))}
      </div>

      <div className="overflow-hidden rounded-[26px] border border-white/15 bg-white px-1 py-3 shadow-2xl">
        <p className="mb-1 text-center text-xs font-bold text-slate-600">Camiseta · {camiseta.titulo} · Manga {manga}</p>
        <div className="flex h-72 items-center justify-center gap-1 sm:h-80">
          <Flechas nombre="camiseta arbitral"
            anterior={() => moverCamiseta(-1)} siguiente={() => moverCamiseta(1)} >
            <img key={camiseta.key + manga} src={`${base}${camiseta.key}-${manga}.webp`}
              alt={`Camiseta arbitral ${camiseta.titulo}, manga ${manga}`}
              className="h-full w-full object-contain" />
          </Flechas>
        </div>
        <p className="mt-3 mb-1 text-center text-xs font-bold text-slate-600">Pantalón · Negro</p>
        <div className="flex h-40 items-center justify-center sm:h-44">
          <img src={`${base}pantalon.webp`} alt="Pantalón negro arbitral"
            className="h-full w-full object-contain" />
        </div>
        <p className="mt-3 mb-1 text-center text-xs font-bold text-slate-600">Medias · {medias.titulo}</p>
        <div className="flex h-48 items-center justify-center gap-1 sm:h-52">
          <Flechas nombre="medias arbitrales"
            anterior={() => rotar(setIndiceMedias, -1)} siguiente={() => rotar(setIndiceMedias, 1)} >
            <img key={medias.key} src={`${base}${medias.key}-medias.webp`}
              alt={`Medias arbitrales ${medias.titulo}`}
              className="h-full w-full object-contain" />
          </Flechas>
        </div>
      </div>
    </div>
  );
}
