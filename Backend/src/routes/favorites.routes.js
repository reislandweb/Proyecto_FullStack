const express = require('express');
const router = express.Router();

const runValidation = require('../middlewares/runValidation.js');
const authMiddleware = require('../middlewares/auth.middleware.js');

const {
  getFavorites,
  postFavorites,
  removeFavorites
} = require('../controllers/favorites.controller.js');

const {
  validateAddFavorite,
  validateRemoveFavorite,
} = require('../validation/favorites.validation.js');

router.get('/', authMiddleware, getFavorites);
router.post('/', authMiddleware, validateAddFavorite, runValidation, postFavorites);
router.delete('/:body_key', authMiddleware, validateRemoveFavorite, runValidation, removeFavorites);

module.exports = router;