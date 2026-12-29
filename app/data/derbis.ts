// Derbis históricos reconocibles por el emparejamiento, en ambas direcciones.
const DERBIS = [
  { equipos: ["Real Madrid", "Atlético de Madrid"], nombre: "Derbi madrileño" },
  { equipos: ["Sevilla FC", "Real Betis"], nombre: "Gran Derbi sevillano" },
  { equipos: ["Athletic Club", "Real Sociedad"], nombre: "Derbi vasco" },
  { equipos: ["FC Barcelona", "RCD Espanyol de Barcelona"], nombre: "Derbi barcelonés" },
  { equipos: ["RC Celta", "RC Deportivo"], nombre: "Derbi gallego" },
  { equipos: ["Valencia CF", "Levante UD"], nombre: "Derbi valenciano" },
] as const;
export function getDerby(local: string, visitante: string): { nombre: string } | null {
  const enfrentamiento = [local, visitante];
  const derbi = DERBIS.find(({ equipos }) => equipos.every((equipo) => enfrentamiento.includes(equipo)));
  return derbi ? { nombre: derbi.nombre } : null;
}
