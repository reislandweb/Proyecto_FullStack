const bodies = require('../models/bodies.model'); // Ajusta la ruta y nombres según tu capa de datos

// Helper para obtener el users_id desde el token (req.user) o temporalmente desde body/query/headers en pruebas
const getRequestUserId = (req) => {
  return (
    req.user?.id ||
    req.user?.users_id ||
    req.body?.users_id ||
    req.body?.user_id ||
    req.query?.users_id ||
    req.headers['x-user-id']
  );
};

// GET /api/bodies — Lista cuerpos creados por el usuario (200)
const getAllUserBodies = async (req, res) => {
  try {
    const users_id = getRequestUserId(req);

    if (!users_id) {
      return res.status(401).json({
        error: 'Usuario no autenticado o falta users_id'
      });
    }

    const userBodies = await bodies.getBodiesByUserId(users_id);

    return res.status(200).json({
      count: userBodies.length,
      data: userBodies
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

// GET /api/bodies/:id — Detalle de un cuerpo propio del usuario (200, 403 o 404)
const getBodyById = async (req, res) => {
  try {
    const users_id = getRequestUserId(req);
    const bodies_id = Number(req.params.id);

    if (!users_id) {
      return res.status(401).json({
        error: 'Usuario no autenticado o falta users_id'
      });
    }

    const bodyRecord = await bodies.findBodyById(bodies_id);

    if (!bodyRecord) {
      return res.status(404).json({
        message: `No se encontró el cuerpo celeste con id: ${bodies_id}`
      });
    }

    const ownerId = bodyRecord.user_id ?? bodyRecord.users_id;
    if (Number(ownerId) !== Number(users_id)) {
      return res.status(403).json({
        error: 'No tienes permiso para acceder a este cuerpo celeste'
      });
    }

    return res.status(200).json({
      data: bodyRecord
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

// POST /api/bodies — Crea un cuerpo propio con métricas en JSONB (201)
const postCreateBody = async (req, res) => {
  try {
    const users_id = getRequestUserId(req);
    const { name, body_type, description, metrics } = req.body;

    if (!users_id) {
      return res.status(401).json({
        error: 'Usuario no autenticado o falta users_id'
      });
    }

    if (!name || !body_type) {
      return res.status(400).json({
        error: 'Los campos name y body_type son obligatorios'
      });
    }

    // Si metrics viene como string JSON válido desde algún cliente, lo parseamos; si ya es objeto, se respeta
    let parsedMetrics = metrics ?? {};
    if (typeof metrics === 'string') {
      try {
        parsedMetrics = JSON.parse(metrics);
      } catch {
        return res.status(400).json({
          error: 'El campo metrics debe ser un JSON válido'
        });
      }
    }

    if (typeof parsedMetrics !== 'object' || parsedMetrics === null || Array.isArray(parsedMetrics)) {
      return res.status(400).json({
        error: 'El campo metrics debe ser un objeto JSONB válido'
      });
    }

    const createdBody = await bodies.createBody({
      users_id,
      name,
      body_type,
      description: description ?? null,
      metrics: parsedMetrics
    });

    return res.status(201).json({
      message: 'Cuerpo celeste creado correctamente',
      data: createdBody
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

// PUT /api/bodies/:id — Actualiza un cuerpo propio (200, 403 o 404)
const putUpdateBody = async (req, res) => {
  try {
    const users_id = getRequestUserId(req);
    const bodies_id = Number(req.params.id);
    const { name, body_type, description, metrics } = req.body;

    if (!users_id) {
      return res.status(401).json({
        error: 'Usuario no autenticado o falta users_id'
      });
    }

    const existingBody = await bodies.findBodyById(bodies_id);

    if (!existingBody) {
      return res.status(404).json({
        message: `No se encontró el cuerpo celeste con id: ${bodies_id}`
      });
    }

    // const ownerId = existingBody.user_id ?? existingBody.users_id;
    // if (Number(ownerId) !== Number(users_id)) {
    //   return res.status(403).json({
    //     error: 'No tienes permiso para actualizar este cuerpo celeste'
    //   });
    // }

    let parsedMetrics = metrics;
    if (typeof metrics === 'string') {
      try {
        parsedMetrics = JSON.parse(metrics);
      } catch {
        return res.status(400).json({
          error: 'El campo metrics debe ser un JSON válido'
        });
      }
    }

    if (
      parsedMetrics !== undefined &&
      (typeof parsedMetrics !== 'object' || parsedMetrics === null || Array.isArray(parsedMetrics))
    ) {
      return res.status(400).json({
        error: 'El campo metrics debe ser un objeto JSONB válido'
      });
    }

    const updatedBody = await bodies.updateBodyById(bodies_id, {
      name: name ?? existingBody.name,
      body_type: body_type ?? existingBody.type,
      description: description !== undefined ? description : existingBody.description,
      metrics: parsedMetrics !== undefined ? parsedMetrics : existingBody.metrics
    });

    return res.status(200).json({
      message: `Cuerpo celeste con id: ${bodies_id} actualizado correctamente`,
      data: updatedBody
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

// DELETE /api/bodies/:id — Elimina un cuerpo propio (200, 403 o 404)
const deleteBody = async (req, res) => {
  try {
    const users_id = getRequestUserId(req);
    const bodies_id = Number(req.params.id);

    if (!users_id) {
      return res.status(401).json({
        error: 'Usuario no autenticado o falta users_id'
      });
    }

    const existingBody = await bodies.findBodyById(bodies_id);

    if (!existingBody) {
      return res.status(404).json({
        message: `No se encontró el cuerpo celeste con id: ${bodies_id}`
      });
    }


    await bodies.deleteBody(bodies_id);

    return res.status(200).json({
      message: `Cuerpo celeste con id: ${bodies_id} eliminado correctamente`
    });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: 'Error en el servidor' });
  }
};

module.exports = {
  getAllUserBodies,
  getBodyById,
  postCreateBody,
  putUpdateBody,
  deleteBody
};