// Equipaciones 2026/27 extraídas de la presentación proporcionada por el usuario.
// Estas rutas se usan exclusivamente en Kit Selector; no alteran las fichas ni partidos.
export type KitGrupo2027 = "field" | "goalkeeper";
export type Kits2027 = Record<string, {
  field: Record<string, string>;
  goalkeeper: Record<string, string>;
}>;

export const kits2027: Kits2027 = {
  "athletic-club": {
    "field": {
      "local": "/kits-2026-27/athletic-club/local.webp",
      "visitante": "/kits-2026-27/athletic-club/visitante.webp",
      "alternativa": "/kits-2026-27/athletic-club/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/athletic-club/portero-local.webp",
      "visitante": "/kits-2026-27/athletic-club/portero-visitante.webp",
      "alternativa": "/kits-2026-27/athletic-club/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/athletic-club/portero-cuarta.webp"
    }
  },
  "atletico-de-madrid": {
    "field": {
      "local": "/kits-2026-27/atletico-de-madrid/local.webp",
      "visitante": "/kits-2026-27/atletico-de-madrid/visitante.webp",
      "alternativa": "/kits-2026-27/atletico-de-madrid/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/atletico-de-madrid/portero-local.webp",
      "visitante": "/kits-2026-27/atletico-de-madrid/portero-visitante.webp",
      "alternativa": "/kits-2026-27/atletico-de-madrid/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/atletico-de-madrid/portero-cuarta.webp"
    }
  },
  "ca-osasuna": {
    "field": {
      "local": "/kits-2026-27/ca-osasuna/local.webp",
      "visitante": "/kits-2026-27/ca-osasuna/visitante.webp",
      "alternativa": "/kits-2026-27/ca-osasuna/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/ca-osasuna/portero-local.webp",
      "visitante": "/kits-2026-27/ca-osasuna/portero-visitante.webp",
      "alternativa": "/kits-2026-27/ca-osasuna/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/ca-osasuna/portero-cuarta.webp"
    }
  },
  "celta": {
    "field": {
      "local": "/kits-2026-27/celta/local.webp",
      "visitante": "/kits-2026-27/celta/visitante.webp",
      "alternativa": "/kits-2026-27/celta/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/celta/portero-local.webp",
      "visitante": "/kits-2026-27/celta/portero-visitante.webp",
      "alternativa": "/kits-2026-27/celta/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/celta/portero-cuarta.webp"
    }
  },
  "deportivo-alaves": {
    "field": {
      "local": "/kits-2026-27/deportivo-alaves/local.webp",
      "local-2": "/kits-2026-27/deportivo-alaves/local-2.webp",
      "visitante": "/kits-2026-27/deportivo-alaves/visitante.webp",
      "alternativa": "/kits-2026-27/deportivo-alaves/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/deportivo-alaves/portero-local.webp",
      "visitante": "/kits-2026-27/deportivo-alaves/portero-visitante.webp",
      "alternativa": "/kits-2026-27/deportivo-alaves/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/deportivo-alaves/portero-cuarta.webp"
    }
  },
  "elche-cf": {
    "field": {
      "local": "/kits-2026-27/elche-cf/local.webp",
      "visitante": "/kits-2026-27/elche-cf/visitante.webp",
      "alternativa": "/kits-2026-27/elche-cf/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/elche-cf/portero-local.webp",
      "visitante": "/kits-2026-27/elche-cf/portero-visitante.webp",
      "alternativa": "/kits-2026-27/elche-cf/portero-alternativa.webp"
    }
  },
  "fc-barcelona": {
    "field": {
      "local": "/kits-2026-27/fc-barcelona/local.webp",
      "local-2": "/kits-2026-27/fc-barcelona/local-2.webp",
      "visitante": "/kits-2026-27/fc-barcelona/visitante.webp",
      "alternativa": "/kits-2026-27/fc-barcelona/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/fc-barcelona/portero-local.webp",
      "visitante": "/kits-2026-27/fc-barcelona/portero-visitante.webp",
      "alternativa": "/kits-2026-27/fc-barcelona/portero-alternativa.webp"
    }
  },
  "getafe-cf": {
    "field": {
      "local": "/kits-2026-27/getafe-cf/local.webp",
      "visitante": "/kits-2026-27/getafe-cf/visitante.webp",
      "alternativa": "/kits-2026-27/getafe-cf/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/getafe-cf/portero-local.webp",
      "visitante": "/kits-2026-27/getafe-cf/portero-visitante.webp",
      "alternativa": "/kits-2026-27/getafe-cf/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/getafe-cf/portero-cuarta.webp"
    }
  },
  "levante-ud": {
    "field": {
      "local": "/kits-2026-27/levante-ud/local.webp",
      "visitante": "/kits-2026-27/levante-ud/visitante.webp",
      "alternativa": "/kits-2026-27/levante-ud/alternativa.webp",
      "cuarta": "/kits-2026-27/levante-ud/cuarta.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/levante-ud/portero-local.webp",
      "visitante": "/kits-2026-27/levante-ud/portero-visitante.webp",
      "alternativa": "/kits-2026-27/levante-ud/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/levante-ud/portero-cuarta.webp",
      "quinta": "/kits-2026-27/levante-ud/portero-quinta.webp"
    }
  },
  "malaga-cf": {
    "field": {
      "local": "/kits-2026-27/malaga-cf/local.webp",
      "visitante": "/kits-2026-27/malaga-cf/visitante.webp",
      "alternativa": "/kits-2026-27/malaga-cf/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/malaga-cf/portero-local.webp",
      "visitante": "/kits-2026-27/malaga-cf/portero-visitante.webp",
      "alternativa": "/kits-2026-27/malaga-cf/portero-alternativa.webp"
    }
  },
  "r-racing-club": {
    "field": {
      "local": "/kits-2026-27/r-racing-club/local.webp",
      "local-2": "/kits-2026-27/r-racing-club/local-2.webp",
      "visitante": "/kits-2026-27/r-racing-club/visitante.webp",
      "alternativa": "/kits-2026-27/r-racing-club/alternativa.webp",
      "alternativa-2": "/kits-2026-27/r-racing-club/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/r-racing-club/portero-local.webp",
      "visitante": "/kits-2026-27/r-racing-club/portero-visitante.webp",
      "alternativa": "/kits-2026-27/r-racing-club/portero-alternativa.webp"
    }
  },
  "rayo-vallecano": {
    "field": {
      "local": "/kits-2026-27/rayo-vallecano/local.webp",
      "visitante": "/kits-2026-27/rayo-vallecano/visitante.webp",
      "alternativa": "/kits-2026-27/rayo-vallecano/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/rayo-vallecano/portero-local.webp",
      "visitante": "/kits-2026-27/rayo-vallecano/portero-visitante.webp",
      "alternativa": "/kits-2026-27/rayo-vallecano/portero-alternativa.webp"
    }
  },
  "rc-deportivo": {
    "field": {
      "local": "/kits-2026-27/rc-deportivo/local.webp",
      "visitante": "/kits-2026-27/rc-deportivo/visitante.webp",
      "alternativa": "/kits-2026-27/rc-deportivo/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/rc-deportivo/portero-local.webp",
      "visitante": "/kits-2026-27/rc-deportivo/portero-visitante.webp",
      "alternativa": "/kits-2026-27/rc-deportivo/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/rc-deportivo/portero-cuarta.webp"
    }
  },
  "rcd-espanyol-de-barcelona": {
    "field": {
      "local": "/kits-2026-27/rcd-espanyol-de-barcelona/local.webp",
      "visitante": "/kits-2026-27/rcd-espanyol-de-barcelona/visitante.webp",
      "alternativa": "/kits-2026-27/rcd-espanyol-de-barcelona/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/rcd-espanyol-de-barcelona/portero-local.webp",
      "visitante": "/kits-2026-27/rcd-espanyol-de-barcelona/portero-visitante.webp",
      "alternativa": "/kits-2026-27/rcd-espanyol-de-barcelona/portero-alternativa.webp"
    }
  },
  "real-betis": {
    "field": {
      "local": "/kits-2026-27/real-betis/local.webp",
      "visitante": "/kits-2026-27/real-betis/visitante.webp",
      "visitante-2": "/kits-2026-27/real-betis/visitante.webp",
      "alternativa": "/kits-2026-27/real-betis/alternativa-completa.webp",
      "alternativa-2": "/kits-2026-27/real-betis/alternativa-completa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/real-betis/portero-local.webp",
      "visitante": "/kits-2026-27/real-betis/portero-visitante.webp",
      "alternativa": "/kits-2026-27/real-betis/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/real-betis/portero-cuarta.webp"
    }
  },
  "real-madrid": {
    "field": {
      "local": "/kits-2026-27/real-madrid/local.webp",
      "visitante": "/kits-2026-27/real-madrid/visitante.webp",
      "alternativa": "/kits-2026-27/real-madrid/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/real-madrid/portero-local.webp",
      "visitante": "/kits-2026-27/real-madrid/portero-visitante.webp",
      "alternativa": "/kits-2026-27/real-madrid/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/real-madrid/portero-cuarta.webp"
    }
  },
  "real-sociedad": {
    "field": {
      "local": "/kits-2026-27/real-sociedad/local.webp",
      "visitante": "/kits-2026-27/real-sociedad/visitante.webp",
      "alternativa": "/kits-2026-27/real-sociedad/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/real-sociedad/portero-local.webp",
      "visitante": "/kits-2026-27/real-sociedad/portero-visitante.webp",
      "alternativa": "/kits-2026-27/real-sociedad/portero-alternativa.webp"
    }
  },
  "sevilla-fc": {
    "field": {
      "local": "/kits-2026-27/sevilla-fc/local.webp",
      "visitante": "/kits-2026-27/sevilla-fc/visitante.webp",
      "alternativa": "/kits-2026-27/sevilla-fc/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/sevilla-fc/portero-local.webp",
      "visitante": "/kits-2026-27/sevilla-fc/portero-visitante.webp",
      "alternativa": "/kits-2026-27/sevilla-fc/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/sevilla-fc/portero-cuarta.webp"
    }
  },
  "valencia-cf": {
    "field": {
      "local": "/kits-2026-27/valencia-cf/local.webp",
      "visitante": "/kits-2026-27/valencia-cf/visitante.webp",
      "alternativa": "/kits-2026-27/valencia-cf/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/valencia-cf/portero-local.webp",
      "visitante": "/kits-2026-27/valencia-cf/portero-visitante.webp",
      "alternativa": "/kits-2026-27/valencia-cf/portero-alternativa.webp",
      "cuarta": "/kits-2026-27/valencia-cf/portero-cuarta.webp"
    }
  },
  "villarreal-cf": {
    "field": {
      "local": "/kits-2026-27/villarreal-cf/local.webp",
      "visitante": "/kits-2026-27/villarreal-cf/visitante.webp",
      "alternativa": "/kits-2026-27/villarreal-cf/alternativa.webp"
    },
    "goalkeeper": {
      "local": "/kits-2026-27/villarreal-cf/portero-local.webp",
      "visitante": "/kits-2026-27/villarreal-cf/portero-visitante.webp",
      "alternativa": "/kits-2026-27/villarreal-cf/portero-alternativa.webp"
    }
  }
};

export function variantesKit2027(
  slug: string | undefined,
  grupo: KitGrupo2027,
  anteriores: Record<string, string> = {}
): string[] {
  const nuevos = slug ? kits2027[slug]?.[grupo] : undefined;
  return Object.keys(nuevos ?? anteriores);
}

export function imagenKit2027(
  slug: string | undefined,
  grupo: KitGrupo2027,
  variante: string | undefined,
  anterior: string
): string {
  if (!slug || !variante) return anterior;
  return kits2027[slug]?.[grupo]?.[variante] ?? anterior;
}
