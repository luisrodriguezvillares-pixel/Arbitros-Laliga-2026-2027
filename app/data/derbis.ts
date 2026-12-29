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
  { local:"Athletic Club", visitante:"CA Osasuna", nombre:"Derbi vasco-navarro" },
  { local:"Real Sociedad", visitante:"CA Osasuna", nombre:"Derbi vasco-navarro" },
  { local:"Deportivo Alavés", visitante:"CA Osasuna", nombre:"Derbi vasco-navarro" },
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
export function getDerby(local: string, visitante: string): {nombre:string} | null {
  const a=normalizar(local), b=normalizar(visitante);
  if(a===b) return null;
  const hallado=DERBIS.find(({local:l,visitante:v})=>{
    const d=normalizar(l),e=normalizar(v);
    return (a===d&&b===e)||(a===e&&b===d);
  });
  return hallado ? {nombre:hallado.nombre} : null;
}
