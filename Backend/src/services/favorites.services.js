const Favorite = require('../models/favorite.model.js');

const getAllFavoritesByUser = async (users_id) => {
    return await Favorite.find({ users_id });
};

const addFavorite = async (favoriteData) => {
    return await Favorite.create(favoriteData);
};

const isFavorite = async ( users_id, body_key ) => {
    return await Favorite.findOne({ users_id, body_key });
};

const removeFavorite = async ( users_id, body_key ) => {
    return await Favorite.findOneAndDelete({ users_id, body_key });
};

module.exports = {
    getAllFavoritesByUser,
    addFavorite,
    isFavorite,
    removeFavorite
};