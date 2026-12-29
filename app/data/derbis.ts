// Emparejamientos de rivalidades locales y regionales seleccionados para la temporada.
// Se reconocen independientemente del orden local/visitante y de tildes o abreviaturas.
const DERBIS: { local: string; visitante: string; nombre: string }[] = [
  { local:"Real Madrid", visitante:"Atlético de Madrid", nombre:"Derbi madrileño" },
  { local:"Real Madrid", visitante:"Rayo Vallecano", nombre:"Derbi madrileño" },
  { local:"Real Madrid", visitante:"Getafe CF", nombre:"Derbi madrileño" },
  { local:"Atlético de Madrid", visitante:"Rayo Vallecano", nombre:"Derbi madrileño" },
  { local:"Atlético de Madrid", visitante:"Getafe CF", nombre:"Derbi madrileño" },
  { local:"Getafe CF", visitante:"Rayo Vallecano", nombre:"Derbi madrileño" },
  { local:"Sevilla FC", visitante:"Real Betis", nombre:"El Gran Derbi" },
  { local:"Athletic Club", visitante:"Real Sociedad", nombre:"Derbi vasco" },
  { local:"Athletic Club", visitante:"Deportivo Alavés", nombre:"Derbi vasco" },
  { local:"Real Sociedad", visitante:"Deportivo Alavés", nombre:"Derbi vasco" },
  { local:"FC Barcelona", visitante:"RCD Espanyol de Barcelona", nombre:"Derbi barcelonés" },
  { local:"RC Celta", visitante:"RC Deportivo", nombre:"Derbi gallego" },
  { local:"Valencia CF", visitante:"Levante UD", nombre:"Derbi valenciano" },
  { local:"Valencia CF", visitante:"Villarreal CF", nombre:"Derbi de la Comunitat" },
  { local:"Valencia CF", visitante:"Elche CF", nombre:"Derbi de la Comunitat" },
  { local:"Villarreal CF", visitante:"Levante UD", nombre:"Derbi de la Comunitat" },
  { local:"Villarreal CF", visitante:"Elche CF", nombre:"Derbi provincial" },
  { local:"Levante UD", visitante:"Elche CF", nombre:"Derbi de la Comunitat" },
  { local:"Sevilla FC", visitante:"Málaga CF", nombre:"Derbi andaluz" },
  { local:"Real Betis", visitante:"Málaga CF", nombre:"Derbi andaluz" },
];
const ALIAS: Record<string,string> = {
  "atletico madrid":"atletico de madrid",
  "real madrid cf":"real madrid",
  "betis":"real betis",
  "real betis balompie":"real betis",
  "sevilla":"sevilla fc",
  "rayo":"rayo vallecano",
  "getafe":"getafe cf",
  "barcelona":"fc barcelona",
  "espanyol":"rcd espanyol de barcelona",
  "rcd espanyol":"rcd espanyol de barcelona",
  "deportivo":"rc deportivo",
  "deportivo la coruna":"rc deportivo",
  "celta":"rc celta",
  "celta de vigo":"rc celta",
  "alaves":"deportivo alaves",
  "osasuna":"ca osasuna",
  "levante":"levante ud",
  "villarreal":"villarreal cf",
  "valencia":"valencia cf",
  "elche":"elche cf",
  "malaga":"malaga cf",
};
function normalizar(nombre: string): string {
  const clave = nombre.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
  return ALIAS[clave] ?? clave;
}
// Colores principales de las camisetas/identidades de clubes de esta temporada.
const COLORES: Record<string,string> = {
  "real madrid":"#F5F5F2",
  "atletico de madrid":"#D71920",
  "rayo vallecano":"#E51B2B",
  "getafe cf":"#1261A0",
  "sevilla fc":"#D5202E",
  "real betis":"#098F4D",
  "malaga cf":"#62B5E5",
  "athletic club":"#D71920",
  "real sociedad":"#1459A6",
  "deportivo alaves":"#1167B1",
  "ca osasuna":"#B51F38",
  "fc barcelona":"#A50044",
  "rcd espanyol de barcelona":"#1767C4",
  "rc celta":"#8AD8F5",
  "rc deportivo":"#1455B5",
  "valencia cf":"#F4F4F2",
  "levante ud":"#B02245",
  "villarreal cf":"#F3D416",
  "elche cf":"#168953",
};
// Solo estos cinco enfrentamientos tienen categoría de GRAN DERBI.
const GRANDES_DERBIS: ReadonlyArray<readonly [string,string]> = [
  ["rc celta","rc deportivo"],
  ["real madrid","atletico de madrid"],
  ["sevilla fc","real betis"],
  ["athletic club","real sociedad"],
  ["fc barcelona","rcd espanyol de barcelona"],
];
export type DerbyConfig = {nombre:string;colorLocal:string;colorVisitante:string;conBlanco:boolean;granDerbi:boolean;estilo:string};
export function getDerby(local: string, visitante: string): DerbyConfig | null {
  const a=normalizar(local), b=normalizar(visitante);
  if(a===b) return null;
  const hallado=DERBIS.find(({local:l,visitante:v})=>{
    const d=normalizar(l),e=normalizar(v);
    return (a===d&&b===e)||(a===e&&b===d);
  });
  return hallado ? {
    nombre:hallado.nombre,
    granDerbi: GRANDES_DERBIS.some(([x,y]) => (a===x && b===y) || (a===y && b===x)),
    estilo:
      [a,b].includes("rc celta") && [a,b].includes("rc deportivo") ? "gallego" :
      [a,b].includes("real madrid") && [a,b].includes("atletico de madrid") ? "madrileno" :
      [a,b].includes("sevilla fc") && [a,b].includes("real betis") ? "sevillano" :
      [a,b].includes("athletic club") && [a,b].includes("real sociedad") ? "vasco" :
      [a,b].includes("fc barcelona") && [a,b].includes("rcd espanyol de barcelona") ? "barcelones" : "regional",
    colorLocal:COLORES[a] ?? "#1D4ED8",
    colorVisitante:COLORES[b] ?? "#1D4ED8",
    conBlanco: (
      (a==="sevilla fc" && b==="real betis") || (a==="real betis" && b==="sevilla fc") ||
      (a==="athletic club" && b==="real sociedad") || (a==="real sociedad" && b==="athletic club")
    ),
  } : null;
}
