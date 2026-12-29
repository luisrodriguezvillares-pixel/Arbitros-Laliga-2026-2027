"use client";

type RefereeCardProps = {
  nombre: string;
  comite: string;
  fechaNacimiento: string;
  fifa: boolean;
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

export default function RefereeCard({
  nombre,
  comite,
  fechaNacimiento,
  fifa,
  fotoUrl,
  onClick,
}: RefereeCardProps) {
  const edad = calcularEdad(fechaNacimiento);

  return (
    <button
      type="button"
      onClick={onClick}
      className="
        group flex h-full min-w-0 w-full flex-col overflow-hidden rounded-[24px]
        border border-blue-100 bg-white text-left
        shadow-[0_12px_30px_rgba(15,23,42,0.12)]
        transition-all duration-300
        hover:-translate-y-1.5 focus-visible:outline focus-visible:outline-4 focus-visible:outline-blue-400
        hover:border-blue-400
        hover:shadow-[0_24px_55px_rgba(37,99,235,0.22)]
      "
    >
      <div className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50">
        {/* Foto real del árbitro */}
        <img
          src={fotoUrl}
          alt={nombre}
          className="
            block h-auto w-full object-contain
            transition-transform duration-500
            group-hover:scale-[1.015]
          "
        />


      </div>

      <div className="flex flex-1 flex-col border-t border-blue-100 px-5 pb-5 pt-4">
        <h2 className="min-h-[48px] break-words text-lg font-black leading-tight text-slate-950 sm:min-h-[60px] sm:text-[22px]">
          {nombre}
        </h2>

        <p className="mt-3 text-sm font-bold text-blue-800">
          {comite}
        </p>

        <p className="mt-1 text-sm text-slate-500">
          {edad} años
        </p>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs font-black uppercase tracking-[0.13em] text-blue-700 sm:text-sm">
            Ver ficha
          </span>

          <span className="text-3xl text-blue-700 transition-transform duration-300 group-hover:translate-x-2">
            →
          </span>
        </div>
      </div>
    </button>
  );
}