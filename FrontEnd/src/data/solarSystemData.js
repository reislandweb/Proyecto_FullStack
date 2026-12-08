// Datos base del sistema solar (sirven para el 3D y como respaldo si la API falla o está vacía)
export const SOLAR_SYSTEM_BODIES = [
  {
    id: 'sun',
    apiSlug: 'soleil',
    name: 'Sol',
    type: 'Estrella',
    radius: 2.4,
    distance: 0,
    speed: 0,
    color: '#fbbf24',
    summary: 'Estrella central de nuestro sistema solar.',
    details: 'Concentra más del 99% de la masa del sistema solar y genera luz y calor por fusión nuclear.',
  },
  {
    id: 'mercury',
    apiSlug: 'mercure',
    name: 'Mercurio',
    type: 'Planeta rocoso',
    radius: 0.35,
    distance: 4.2,
    speed: 0.02,
    color: '#9ca3af',
    summary: 'El planeta más cercano al Sol.',
    details: 'Tiene temperaturas extremas y una superficie llena de cráteres similar a la de la Luna.',
  },
  {
    id: 'venus',
    apiSlug: 'venus',
    name: 'Venus',
    type: 'Planeta rocoso',
    radius: 0.55,
    distance: 6.2,
    speed: 0.015,
    color: '#f59e0b',
    summary: 'El planeta más caliente del sistema solar.',
    details: 'Rodeado por una densa atmósfera de CO2 que provoca un fuerte efecto invernadero.',
  },
  {
    id: 'earth',
    apiSlug: 'terre',
    name: 'Tierra',
    type: 'Planeta rocoso',
    radius: 0.65,
    distance: 8.6,
    speed: 0.01,
    color: '#3b82f6',
    summary: 'Nuestro hogar y el único mundo conocido con vida.',
    details: 'Cuenta con agua líquida en superficie, atmósfera protectora y un satélite natural: la Luna.',
    moon: {
      id: 'moon',
      apiSlug: 'lune',
      name: 'Luna',
      type: 'Satélite natural',
      radius: 0.2,
      distance: 1.35,
      speed: 0.05,
      color: '#e5e7eb',
      summary: 'Único satélite natural de la Tierra.',
      details: 'Estabiliza la inclinación axial de la Tierra y provoca las mareas oceánicas.',
    },
  },
  {
    id: 'mars',
    apiSlug: 'mars',
    name: 'Marte',
    type: 'Planeta rocoso',
    radius: 0.45,
    distance: 11.2,
    speed: 0.008,
    color: '#ef4444',
    summary: 'Conocido como el planeta rojo.',
    details: 'Su color proviene del óxido de hierro en su superficie; posee volcanes gigantes y casquetes polares.',
  },
  {
    id: 'jupiter',
    apiSlug: 'jupiter',
    name: 'Júpiter',
    type: 'Gigante gaseoso',
    radius: 1.35,
    distance: 15.2,
    speed: 0.0045,
    color: '#d97706',
    summary: 'El planeta más grande del sistema solar.',
    details: 'Compuesto principalmente por hidrógeno y helio, famoso por su Gran Mancha Roja y decenas de lunas.',
  },
  {
    id: 'saturn',
    apiSlug: 'saturne',
    name: 'Saturno',
    type: 'Gigante gaseoso',
    radius: 1.1,
    distance: 19.2,
    speed: 0.0032,
    color: '#eab308',
    summary: 'Famoso por su espectacular sistema de anillos.',
    details: 'Sus anillos están formados por miles de fragmentos de hielo y roca.',
  },
];

const SLUG_BY_ID = {
  sun: 'soleil',
  mercury: 'mercure',
  venus: 'venus',
  earth: 'terre',
  mars: 'mars',
  jupiter: 'jupiter',
  saturn: 'saturne',
  moon: 'lune',
};

export function resolvePlanetSlug(body) {
  if (!body) return '';
  if (body.apiSlug) return body.apiSlug;
  if (body.id && SLUG_BY_ID[body.id]) return SLUG_BY_ID[body.id];
  return String(body.body_key || body.id || body.name || '').toLowerCase();
}

export async function loadPlanetDetails(body, apiBaseUrl = '/api/astronomy') {
  const slug = resolvePlanetSlug(body);
  if (!slug) return body;

  try {
    const response = await fetch(`${apiBaseUrl}/${encodeURIComponent(slug)}`, {
      credentials: 'include',
    });
    if (!response.ok) return body;

    const apiData = await response.json();
    if (!apiData || typeof apiData !== 'object') return body;

    const hasValidImage =
      typeof apiData.imagen === 'string' && apiData.imagen.startsWith('http');
    const hasValidDescription =
      typeof apiData.descripcion === 'string' &&
      !apiData.descripcion.startsWith('Error ');

    return {
      ...body,
      name: apiData.nombre || body.name,
      type: apiData.tipoDeCuerpo || body.type,
      image_url: hasValidImage ? apiData.imagen : body.image_url || body.image || '',
      details: hasValidDescription ? apiData.descripcion : body.details || body.summary || '',
      gravity: apiData.gravedad ?? body.gravity ?? null,
      temperatureC: apiData.temperaturaPlaneta ?? body.temperatureC ?? null,
      moonsList: apiData.lunas ?? body.moonsList ?? '',
      rotationPeriod: apiData.duracionDiasHoras ?? body.rotationPeriod ?? null,
      orbitPeriod: apiData.duracionAñoDias ?? body.orbitPeriod ?? null,
    };
  } catch {
    return body;
  }
}

// Devuelve siempre los cuerpos base del sistema solar; los cuerpos creados
// por el usuario se cargan aparte desde /api/bodies y se añaden por fuera.
export async function loadSolarBodies() {
  return SOLAR_SYSTEM_BODIES;
}