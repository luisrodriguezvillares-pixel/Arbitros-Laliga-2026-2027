"use client";

type VarCardProps = {
  nombre: string;
  comite: string;
  fechaNacimiento: string;
  temporadasVar: number;
  fifa: boolean;
  fifaDesde: number | null;
  fotoUrl: string;
  onClick: () => void;
};

function calcularEdad(fechaNacimiento: string) {
  const nacimiento = new Date(`${fechaNacimiento}T00:00:00`);
  const hoy = new Date();

  let edad = hoy.getFullYear() - nacimiento.getFullYear();

  const noHaCumplido =
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() &&
      hoy.getDate() < nacimiento.getDate());

  if (noHaCumplido) edad--;

  return edad;
}

export default function VarCard({
  nombre,
  comite,
  fechaNacimiento,
  fifa,
  fotoUrl,
  onClick,
}: VarCardProps) {
  const edad = calcularEdad(fechaNacimiento);

  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group flex h-full w-full flex-col overflow-hidden rounded-[24px]
        border border-emerald-900/20 bg-white text-left
        shadow-[0_12px_30px_rgba(6,78,59,0.12)]
        transition-all duration-300
        hover:-translate-y-1.5 focus-visible:outline focus-visible:outline-4 focus-visible:outline-emerald-400
        hover:border-emerald-300
        hover:shadow-[0_24px_55px_rgba(5,150,105,0.22)]
      "
    >
      <div className="relative flex aspect-[1.08] items-end justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-emerald-50 pt-4">
        {fifa === true && (
          <img
            src="/escarapela-fifa-var.png"
            alt="Escarapela FIFA VAR"
            className="pointer-events-none absolute right-3 top-[7.5rem] z-30 h-14 w-auto object-contain drop-shadow-md"
          />
        )}
        <img
          src={fotoUrl}
          alt={nombre}
          className="
            relative z-10 mx-auto h-full max-h-[270px] w-auto max-w-full object-contain
            transition-transform duration-500
            group-hover:scale-[1.02]
          "
        />
      </div>

      <div className="flex flex-1 flex-col border-t border-emerald-900/10 px-5 pb-5 pt-4">
        <h2 className="min-h-[60px] text-xl font-black sm:text-[22px] leading-tight text-slate-950">
          {nombre}
        </h2>

        <p className="mt-3 text-sm font-bold text-emerald-800">
          {comite}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          {edad} años
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-sm font-black uppercase tracking-[0.2em] text-emerald-800">
            Ver ficha
          </span>

          <span className="text-3xl text-emerald-700 transition-transform duration-300 group-hover:translate-x-2">
            →
          </span>
        </div>
      </div>
    </button>
  );
}