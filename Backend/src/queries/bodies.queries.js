const queries = {
    // Consulta para insertar un cuerpo celeste asociado a un usuario.
    createBody: `
        INSERT INTO bodies (
            name,
            body_type,
            description,
            metrics,
            image_url,
            users_id
        )
        VALUES ($1, $2, $3, $4, $5, $6);
    `,

    // Consulta para buscar un cuerpo celeste por su ID.
    findBodyByName: `
        SELECT * FROM bodies WHERE name = $1;
    `,

    // Consulta para obtener todos los cuerpos celestes guardados.
    getAllBodies: `
        SELECT * FROM bodies
        ORDER BY created_at DESC;
    `,

    // Consulta para actualizar un cuerpo celeste existente.
    updateBody: `
        UPDATE bodies
        SET
            name = COALESCE($1, name),
            body_type = COALESCE($2, body_type),
            description = COALESCE($3, description),
            metrics = COALESCE($4, metrics),
            image_url = COALESCE($5, image_url),
            updated_at = NOW()
        WHERE bodies_id = $6;
    `,

    // Consulta para eliminar un cuerpo celeste por su ID.
    deleteBody: `
        DELETE FROM bodies
        WHERE bodies_id = $1;
    `
};

module.exports = queries;