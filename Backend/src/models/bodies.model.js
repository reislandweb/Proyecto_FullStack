const pool = require('../config/db_pgsql.js');
const queries = require('../queries/bodies.queries.js');

const createBody = async (entry) => {

    const { name, body_type, description, metrics, image_url, users_id } = entry
    const serializedMetrics = metrics ? JSON.stringify(metrics) : null;
    let client, bodies1;

    try {
        client = await pool.connect();
        bodies1 = await client.query(queries.createBody,[ name, body_type, description, serializedMetrics, image_url, users_id ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        // Cerrar conexión
        client?.release()
    }
    return  bodies1.rowCount
}
const findBodyByName = async (name) => {
    let client, bodies2;
    try {
        client = await pool.connect();
        bodies2 = await client.query(queries.findBodyByName,[ name ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return bodies2.rowCount;
}

const getAllBodies = async () => {
    let client, bodies3;
    try {
        client = await pool.connect();
        bodies3 = await client.query(queries.getAllBodies)
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return bodies3.rowCount;
}

const getBodiesByUserId = async (bodies_id) => {
  let client, bodies6;
    try {
        client = await pool.connect();
        bodies6 = await client.query(queries.getBodiesByUserIdQuery, [bodies_id])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return bodies6.rows;
};

const updateBody = async (entry) => {

    const { name, body_type, description, metrics, image_url, bodies_id } = entry;
    const serializedMetrics = metrics ? JSON.stringify(metrics) : null;

    let client, bodies4;

    try {
        client = await pool.connect();
        bodies4 = await client.query(queries.updateBody, [ name, body_type, description, serializedMetrics, image_url, bodies_id ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return bodies4.rowCount;
}

 const deleteBody = async (bodies_id) => {
    let client, bodies5;

    try {
        client = await pool.connect();
        bodies5 = await client.query(queries.deleteBody,[ bodies_id ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return bodies5.rowCount
}

 const findBodyById = async (bodies_id) => {
    let client, result;

    try {
        client = await pool.connect();
        result = await client.query(queries.findBodyByIdQuery,[ bodies_id ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result.rowCount
}

 const updateBodyById = async (bodies_id, { name, body_type, description, metrics }) => {

    const metricsPayload = typeof metrics === 'string' ? metrics : JSON.stringify(metrics ?? {});

    let client, result;

    try {
        client = await pool.connect();
        result = await client.query(queries.updateBodyByIdQuery,[ name, body_type, description, metricsPayload, bodies_id])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result.rowCount
}

module.exports = {
    createBody,
    findBodyByName,
    getBodiesByUserId,
    getAllBodies,
    updateBody,
    deleteBody,
    findBodyById,
    updateBodyById
}