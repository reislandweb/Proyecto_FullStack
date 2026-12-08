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
        res.status(500).json({ error: `Error en el servidor,aqui esta el error...${username}` });
    }
}
const getFindUser = async (req, res) => {
    let data;
    try {
        if(req.query.email) data = await users.findUserByEmail(req.query.email)
        else data = await users.getAllUsersData() || users.getAllUsers();
        res.status(200).json(data);
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Error en el servidor" });
    }
}

const putUpdateUserProfile = async (req, res) => {
     const { username, password, email } = req.body;
    try {

        if (!email) {
            return res.status(400).json({
                message: 'Error: falta el EMAIL para poder actualizar la BBDD'
            });
        }

        const userExists = await users.findUserByEmail(email);

        if (userExists !== 1) {
            return res.status(404).json({
                message: `No se encontró ningún usuario con email: ${email}`
            });
        } else {
            const result = await users.updateUserProfile(username, password, email);
            res.status(200).json({ message: `Usuario con email: ${email}, actualizado correctamente`});
            return result;
        }
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error en el servidor' });
    }
};

const deleteUser = async (req, res) => {
    const { email } = req.body;

    try {
        const userExists = await users.findUserByEmail(email);

        if(userExists === 1) {
            const result = await users.deleteUser(email);
            res.status(200).json({ message: `${email} borrado correctamente de la BBDD`});
            return result;
        } else if (!email) {
            return res.status(400).json({ message: `Introduce email para poder borrarlo de la BBDD`});
        } else {
            return res.status(400).json({ message: `Email: ${email} no existe en la BBDD`})
        }
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: "Error en el servidor" });
    }
}

module.exports = {
    postCreateUser,
    getFindUser,
    putUpdateUserProfile,
    deleteUser
}