const Favorite = require('../models/favorite.model.js');

const getAllFavoritesByUser = async (users_id) => {
    return await Favorite.find({ users_id });
};

const isFavorite = async (users_id, body_key) => {
    return await Favorite.findOne({ users_id, body_key });
};

const addFavorite = async (favoriteData) => {
    const { users_id, body_key } = favoriteData;

    // Comprobamos si ya existe para evitar duplicados
    const exists = await isFavorite(users_id, body_key);
    if (exists) {
        const error = new Error('Ese favorito ya está guardado');
        error.status = 409;
        throw error;
    }

    return await Favorite.create(favoriteData);
};

const removeFavorite = async (users_id, body_key) => {
    return await Favorite.findOneAndDelete({ users_id, body_key });
};

module.exports = {
    getAllFavoritesByUser,
    addFavorite,
    isFavorite,
    removeFavorite
};