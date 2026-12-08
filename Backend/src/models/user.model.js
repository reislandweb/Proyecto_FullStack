const pool = require('../config/db_pgsql.js');
const queries = require('../queries/users.queries.js');

const createUser = async ( username, password, email, role="user") => {
    // const { username, password, email, role="user" } = entry asi no funciona da error el username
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
    return result5.rows;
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

//Funciones especificas para authGoogle (revisar mas adelante)

const getUserRecordByEmail = async (email) => {
  const client = await pool.connect();
  try {
    const result = await client.query(queries.findUserByEmail, [email]);
    return result.rows[0] || null;
  } catch (err) {
    console.error(err);
    throw err;
  } finally {
    client?.release();
  }
};

const createUserRecord = async (username, password, email, role = 'user') => {
  const client = await pool.connect();
  try {
    const result = await client.query(queries.createUser, [
      username,
      password,
      email,
      role
    ]);
    return result.rows[0] || null;
  } catch (err) {
    console.error(err);
    throw err;
  } finally {
    client?.release();
  }
};

//Funcion para obtener users como admin
const getAllUsersData = async () => {
    let client, result;
    try {
        client = await pool.connect();
        result = await client.query(queries.getAllUsers);
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client?.release();
    }
    return result.rows;
};

module.exports = {
    createUser,
    findUserByEmail,
    getAllUsers,
    updateUserProfile,
    deleteUser,
    getUserRecordByEmail,
    createUserRecord,
    getAllUsersData
}