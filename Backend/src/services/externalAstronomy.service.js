require('dotenv').config();

async function loadPlanet(planet) {
    const urlFile = `https://api.le-systeme-solaire.net/rest/bodies/${planet}`;
    const urlPhoto = `https://images-api.nasa.gov/search?q=${planet}+planet&media_type=image`;

    try {
        const [resFile, resPhoto] = await Promise.all([
            fetch(urlFile, {
                headers: { Authorization: `Bearer ${process.env.SOLAR_SYSTEM_API_KEY}` }
            }),
            fetch(urlPhoto)
        ]);

        const dataFile = await resFile.json();
        const dataPhoto = await resPhoto.json();

        // Extraer datos de dataPhoto
        const firstItem = dataPhoto?.collection?.items?.[0] ?? null;
        const description = firstItem?.data?.[0]?.description ?? 'Error no se encontro descripcion';
        const imgUrl = firstItem?.links?.[0]?.href ?? 'Error no se encontro la imagen';

        // Extraer datos de dataFile
        const id = dataFile?.id ?? null;
        const name = dataFile?.name ?? 'Sin nombre';
        const bodyType = dataFile?.bodyType ?? null;
        const gravity = dataFile?.gravity ?? null;
        const avgTemp = dataFile?.avgTemp;

        const moons = Array.isArray(dataFile?.moons)
            ? dataFile.moons.map((item) => item?.moon).filter(Boolean).join(', ')
            : '';

        const sideralRotation =
            typeof dataFile?.sideralRotation === 'number' && !Number.isNaN(dataFile.sideralRotation)
                ? `${Number(dataFile.sideralRotation.toFixed(2))}:horas`
                : 'No disponible';

        const sideralOrbit =
            typeof dataFile?.sideralOrbit === 'number' && !Number.isNaN(dataFile.sideralOrbit)
                ? `${Number(dataFile.sideralOrbit.toFixed(2))}:dias`
                : 'No disponible';

        const temperaturaPlaneta =
            typeof avgTemp === 'number' && !Number.isNaN(avgTemp) && avgTemp > 0
                ? (avgTemp - 273.15).toFixed(1)
                : null;

        return {
            id,
            nombre: name,
            imagen: imgUrl,
            descripcion: description,
            tipoDeCuerpo: bodyType,
            gravedad: gravity,
            temperaturaPlaneta,
            lunas: moons,
            duracionDiasHoras: sideralRotation,
            duracionAñoDias: sideralOrbit
        };
    } catch (e) {
        console.error(e);
        return null;
    }
}

module.exports = loadPlanet;