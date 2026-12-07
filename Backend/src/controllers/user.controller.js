const users = require('../models/user.model.js');

const postCreateUser = async (req, res) => {
    const { username, password, email } = req.body;
    try {
        //Leemos el email en la BBDD si existe
        const userExists = await users.findUserByEmail(email);
        if(userExists === 1 ) return res.status(400).json({ message: `Usuarrio con email: ${email} ya existe`})
        else {
            const result = await users.createUser( username, password, email );
            res.status(201).json({ message: `Usuario creado`});
            return result;
        }
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Error en el servidor" });
    }
}
const getFindUserByUsername = async (req, res) => {

    try {

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Error en el servidor" });
    }
}

const putUpdateUserProfile = async (req, res) => {

    try {

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Error en el servidor" });
    }
}

const deleteUser = async (req, res) => {

    try {

    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Error en el servidor" });
    }
}

module.exports = {
    postCreateUser,
    getFindUserByUsername,
    putUpdateUserProfile,
    deleteUser
}