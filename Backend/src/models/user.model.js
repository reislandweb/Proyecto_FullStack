const pool = require('../config/db_pgsql.js');
const queries = require('../queries/users.queries.js');

const createUser = async (entry) => {
    const { username, password, email, role="user" } = entry
    let client, result1;

    try {
        client = await pool.connect();
        result1 = await client.query(queries.createUser,[ username, password, email, role ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        // Cerrar conexión
        client?.release()
    }
    return  result1.rowCount
}
const findUserByUsername = async (username) => {
    let client, result2;
    try {
        client = await pool.connect();
        result2 = await client.query(queries.findUserByUsername,[ username ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result2.rowCount;
}

const findUserByEmail = async (email) => {
    let client, result3;
    try {
        client = await pool.connect();
        result3 = await client.query(queries.findUserByEmail, [ email ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result3.rowCount
}
const getAllUsers = async () => {
    let client, result4;
    try {
        client = await pool.connect();
        result4 = await client.query(queries.getAllUsers)
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result4.rowCount;
}
const updateUserProfile = async (entry) => {
    const { username, password, email } = entry;

    let client, result5;

    try {
        client = await pool.connect();
        result5 = await client.query(queries.updateUserProfile, [ username, password, email ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result5.rowCount;
}
 const deleteUser = async (email) => {
    let client, result6;

    try {
        client = await pool.connect();
        result6 = await client.query(queries.deleteUser,[ email ])
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release()
    }
    return result6.rowCount
}

module.exports = {
    createUser,
    findUserByUsername,
    findUserByEmail,
    getAllUsers,
    updateUserProfile,
    deleteUser
}