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
    findBodyById: `
        SELECT
            bodies_id,
            name,
            body_type,
            description,
            metrics,
            image_url,
            users_id,
            created_at,
            updated_at
        FROM bodies
        WHERE bodies_id = $1;
    `,

    // Consulta para buscar un cuerpo celeste por nombre.
    findBodyByName: `
        SELECT
            bodies_id,
            name,
            body_type,
            description,
            metrics,
            image_url,
            users_id,
            created_at,
            updated_at
        FROM bodies
        WHERE name = $1;
    `,

    // Consulta para obtener todos los cuerpos celestes guardados.
    getAllBodies: `
        SELECT
            bodies_id,
            name,
            body_type,
            description,
            metrics,
            image_url,
            users_id,
            created_at,
            updated_at
        FROM bodies
        ORDER BY created_at DESC;
    `,

    // Consulta para actualizar un cuerpo celeste existente.
    updateBody: `
        UPDATE bodies
        SET
            name = $1,
            body_type = $2,
            description = $3,
            metrics = $4,
            image_url = $5,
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