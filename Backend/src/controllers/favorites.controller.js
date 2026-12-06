const favoriteService = require('../services/favorites.services.js');

const getFavorites = async (req, res) => {
    try {
        const favorites = await favoriteService.getAllFavoritesByUser();
        res.status(200).json(favorites);
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
};

const poatFavorites = async (req, res) => {
    try {

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
};

const putFavorites = async (req, res) => {
    try {

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
};

const removeFavorites = async (req, res) => {
    try {

    } catch (error) {
        res.status(500).json({ error: error.message })
    }
};

module.exports = {
    getFavorites,
    poatFavorites,
    putFavorites,
    removeFavorites
}