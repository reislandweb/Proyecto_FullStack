const express = require('express');
const router = express.Router();
const loadPlanet = require('../services/externalAstronomy.service.js');

// GET /api/astronomy/:planet  (ej. /api/astronomy/mars o /api/astronomy/earth)
router.get('/:planet', async (req, res) => {
  try {
    const planetData = await loadPlanet(req.params.planet);
    if (!planetData) {
      return res.status(404).json({ error: 'No se pudo obtener información del cuerpo celeste' });
    }
    return res.status(200).json(planetData);
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Error al consultar astronomía' });
  }
});

module.exports = router;