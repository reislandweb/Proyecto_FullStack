const mongoose = require('mongoose');
require('../config/db_mongo.js');

const favoriteSchema = new mongoose.Schema(
  {
    // "Equivalente a FK": enlaza el favorito con el usuario
    users_id: {
      type: Number,
      required: true,
    },
    // Identificador del cuerpo para saber cuál es y evitar duplicados
    body_key: {
      type: String,
      required: true,
      trim: true,
    },
    // Datos guardados para no volver a pedirlos a la API externa
    name: {
      type: String,
      required: true,
    },
    body_type: {
      type: String,
    },
    image_url: {
      type: String,
      default: null,
    },
    metrics: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true, // Crea automáticamente createdAt y updatedAt
  }
);

// Evita que un mismo usuario guarde dos veces el mismo cuerpo
favoriteSchema.index({ users_id: 1, body_key: 1 }, { unique: true });

const Favorite = mongoose.model('Favorite', favoriteSchema);

module.exports = Favorite;