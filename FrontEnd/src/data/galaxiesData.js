const EXTRA_GALAXY_SPECS = [
  ['andromeda-m31', 'Andrómeda (M31)', 'Galaxia espiral', '2.54M años luz', '#38bdf8', '#f472b6'],
  ['triangulum-m33', 'Triángulo (M33)', 'Galaxia espiral', '2.73M años luz', '#34d399', '#818cf8'],
  ['sombrero-m104', 'Sombrero (M104)', 'Galaxia lenticular/espiral', '29.3M años luz', '#fbbf24', '#fb7185'],
  ['whirlpool-m51', 'Remolino (M51)', 'Galaxia espiral de gran diseño', '23.1M años luz', '#60a5fa', '#a855f7'],
  ['pinwheel-m101', 'Molinete (M101)', 'Galaxia espiral intermedia', '20.9M años luz', '#2dd4bf', '#60a5fa'],
  ['cartwheel', 'Rueda de Carro', 'Galaxia anular', '500M años luz', '#f472b6', '#facc15'],
  ['centaurus-a', 'Centaurus A (NGC 5128)', 'Galaxia activa / elíptica', '13.7M años luz', '#fb923c', '#c084fc'],
  ['bodes-m81', 'Galaxia de Bode (M81)', 'Galaxia espiral', '11.8M años luz', '#93c5fd', '#f472b6'],
  ['cigar-m82', 'Cigarro (M82)', 'Galaxia con brote estelar', '11.5M años luz', '#f87171', '#fbbf24'],
  ['black-eye-m64', 'Ojo Negro (M64)', 'Galaxia espiral', '17.3M años luz', '#a78bfa', '#38bdf8'],
  ['tadpole-ugc10214', 'Renacuajo (UGC 10214)', 'Galaxia espiral perturbada', '420M años luz', '#4ade80', '#38bdf8'],
  ['hoags-object', 'Objeto de Hoag', 'Galaxia anular poco común', '612M años luz', '#60a5fa', '#fde047'],
  ['sculptor-ngc253', 'Escultor (NGC 253)', 'Galaxia espiral barrada', '11.4M años luz', '#38bdf8', '#fb923c'],
  ['fireworks-ngc6946', 'Fuegos Artificiales (NGC 6946)', 'Galaxia espiral', '25.2M años luz', '#f43f5e', '#818cf8'],
  ['comet-galaxy', 'Galaxia Cometa', 'Galaxia espiral elongada', '3.2B años luz', '#22d3ee', '#a855f7'],
  ['malin-1', 'Malin 1', 'Galaxia espiral gigante', '1.19B años luz', '#818cf8', '#34d399'],
  ['mayalls-object', 'Objeto de Mayall', 'Galaxia peculiar en colisión', '450M años luz', '#fbbf24', '#ec4899'],
  ['bear-paw-ngc2537', 'Garra de Oso (NGC 2537)', 'Galaxia enana irregular', '22.0M años luz', '#a3e635', '#38bdf8'],
  ['antennae-ngc4038', 'Antenas (NGC 4038/4039)', 'Galaxias interactuantes', '45.0M años luz', '#f59e0b', '#60a5fa'],
  ['cygnus-a', 'Cygnus A', 'Radiogalaxia supermasiva', '730M años luz', '#c084fc', '#38bdf8'],
];

const PLANET_PALETTES = [
  ['#94a3b8', 'Planeta rocoso'],
  ['#f59e0b', 'Mundo volcánico'],
  ['#38bdf8', 'Mundo oceánico'],
  ['#ef4444', 'Planeta desértico'],
  ['#d97706', 'Gigante gaseoso'],
  ['#2dd4bf', 'Gigante helado'],
  ['#a855f7', 'Exoplaneta exótico'],
];

function seededRandom(seed) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function hashString(str) {
  return Array.from(String(str)).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 1000000007, 7);
}

export const GALAXIES_CATALOG = [
  {
    id: 'milky-way',
    name: 'Vía Láctea',
    type: 'Galaxia espiral barrada',
    distanceLabel: 'Sistema local (Hogar)',
    position: [0, 0, 0],
    sizeFactor: 1.2,
    colorA: '#60a5fa',
    colorB: '#c084fc',
    isHomeSystem: true,
    blackHoleMass: '4.15 millones de masas solares (Sagitario A*)',
    summary: 'Nuestra galaxia principal, donde reside el Sistema Solar y tus cuerpos creados.',
    details:
      'Galaxia espiral barrada de unos 100.000 años luz de diámetro con cientos de miles de millones de estrellas.',
  },
  ...EXTRA_GALAXY_SPECS.map(([id, name, type, distanceLabel, colorA, colorB], index) => {
    const rand = seededRandom(hashString(id) + index * 13);
    const angle = (index / EXTRA_GALAXY_SPECS.length) * Math.PI * 2 + rand() * 0.25;
    const ringRadius = 120 + (index % 4) * 155 + rand() * 75;
    const yOffset = (rand() - 0.5) * 320;
    const distanceBoost = 1 + ringRadius / 340;
    const sizeFactor = Number(((0.65 + rand() * 0.95) * distanceBoost).toFixed(2));

    return {
      id,
      name,
      type,
      distanceLabel,
      position: [
        Math.cos(angle) * ringRadius,
        yOffset,
        Math.sin(angle) * ringRadius - 30,
      ],
      sizeFactor,
      colorA,
      colorB,
      isHomeSystem: false,
      blackHoleMass: `${(18 + Math.floor(rand() * 940)) * 10} millones de masas solares`,
      summary: `${type} ubicada a ${distanceLabel}, con núcleo activo y sistema estelar propio.`,
      details: `Región central de ${name} dominada por un agujero negro supermasivo en su núcleo y un sistema solar de 7 planetas al entrar.`,
    };
  }),
];

export function buildGalaxySystemBodies(galaxy) {
  if (!galaxy || galaxy.isHomeSystem) return [];

  const rand = seededRandom(hashString(galaxy.id));
  const starColor = rand() > 0.35 ? '#fde047' : '#7dd3fc';
  const sunRadius = 2.35 + rand() * 0.65;

  const bodies = [
    {
      id: `${galaxy.id}-sun`,
      name: `Sol de ${galaxy.name}`,
      type: 'Estrella de secuencia principal',
      radius: sunRadius,
      distance: 0,
      speed: 0,
      color: starColor,
      summary: `Estrella central del sistema observado en ${galaxy.name}.`,
      details: 'Núcleo estelar en fusión que ilumina y mantiene en órbita los 7 planetas de este sistema.',
      temperatureC: Math.round(4400 + rand() * 5000),
    },
  ];

  for (let i = 0; i < 7; i += 1) {
    const [paletteColor, defaultType] = PLANET_PALETTES[i % PLANET_PALETTES.length];
    const distance = 5.4 + i * 2.8;
    const radius = Number((0.42 + rand() * 0.85).toFixed(2));
    const speed = Number((0.015 - i * 0.0015).toFixed(4));
    const temp = Math.round(480 - i * 68 + (rand() - 0.5) * 60);
    const gravity = Number((0.45 + radius * 1.45).toFixed(2));

    bodies.push({
      id: `${galaxy.id}-planet-${i + 1}`,
      name: `${galaxy.name.split(' ')[0]} ${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i]}`,
      type: defaultType,
      radius,
      distance,
      speed,
      color: paletteColor,
      summary: `${defaultType} en órbita #${i + 1} dentro de ${galaxy.name}.`,
      details: `Cuerpo celeste generado para ${galaxy.name} con órbita estable alrededor de su estrella central.`,
      gravity: `${gravity} g`,
      temperatureC: temp,
      hasRings: i === 4 || i === 5,
    });
  }

  return bodies;
}