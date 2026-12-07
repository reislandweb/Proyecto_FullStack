const express = require('express');
const router = express.Router();

const runValidation  = require('../middlewares/runValidation.js')
const {
    getFavorites,
    postFavorites,
    removeFavorites
} = require('../controllers/favorites.controller.js');

const {
    validateAddFavorite,
    validateRemoveFavorite,
} = require('../validation/favorites.validation.js');

// GET /api/favorites -> listar favoritos del usuario
router.get('/', getFavorites);

// POST /api/favorites -> añadir un favorito
router.post('/', validateAddFavorite, runValidation, postFavorites);

// DELETE /api/favorites/:body_key -> eliminar un favorito
router.delete('/:body_key', validateRemoveFavorite, runValidation, removeFavorites);

module.exports = router;