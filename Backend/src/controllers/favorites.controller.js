const favoriteService = require('../services/favorites.services.js');

// Obtener todos los favoritos de un usuario
const getFavorites = async (req, res) => {
    try {
        // Toma el ID del usuario autenticado (si hay middleware) o del query/params como respaldo
        const users_id = req.user?.id || req.user?.users_id || req.query.users_id || req.params.users_id;

        if (!users_id) {
            return res.status(400).json({ error: 'Falta el identificador de usuario (users_id)' });
        }

        // Llama al servicio que consulta MongoDB y devuelve el array de favoritos cacheados
        const favorites = await favoriteService.getAllFavoritesByUser(users_id);

        res.status(200).json(favorites);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Guardar un nuevo cuerpo celeste en favoritos
const postFavorites = async (req, res) => {
    try {
        const users_id = req.user?.id || req.user?.users_id || req.body.users_id;
        const { body_key, name, body_type, image_url, metrics } = req.body;

        if (!users_id || !body_key || !name) {
            return res.status(400).json({
                error: 'Los campos users_id, body_key y name son obligatorios'
            });
        }

        // Construimos el objeto con los datos esperados por el modelo Favorite
        const favoriteData = {
            users_id,
            body_key,
            name,
            body_type,
            image_url,
            metrics
        };

        const createdFavorite = await favoriteService.addFavorite(favoriteData);

        res.status(201).json(createdFavorite);
    } catch (error) {
        // Código 11000 en MongoDB = clave duplicada por el índice único (users_id + body_key)
        if (error.code === 11000) {
            return res.status(409).json({
                error: 'Este cuerpo celeste ya está guardado en favoritos para este usuario'
            });
        }

        // Errores de validación de Mongoose
        if (error.name === 'ValidationError') {
            return res.status(400).json({ error: error.message });
        }

        res.status(500).json({ error: error.message });
    }
};

// Eliminar un cuerpo de los favoritos del usuario
const removeFavorites = async (req, res) => {
    try {
        const users_id = req.user?.id || req.user?.users_id || req.body.users_id || req.query.users_id;
        const body_key = req.params.body_key || req.body.body_key;

        if (!users_id || !body_key) {
            return res.status(400).json({
                error: 'Se requieren users_id y body_key para eliminar el favorito'
            });
        }

        const deletedFavorite = await favoriteService.removeFavorite(users_id, body_key);

        // Si devuelve null, es que no existía ese favorito para ese usuario
        if (!deletedFavorite) {
            return res.status(404).json({
                error: 'Favorito no encontrado para este usuario'
            });
        }

        res.status(200).json({
            message: 'Favorito eliminado correctamente',
            deleted: deletedFavorite
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getFavorites,
    postFavorites,
    removeFavorites
};