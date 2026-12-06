const { body, param, query, validationResult } = require('express-validator');

// Reglas para POST /favorites (guardar un cuerpo celeste como favorito)
const validateAddFavorite = [
    body('users_id')
        .optional()
        .isInt({ min: 1 })
        .withMessage('users_id debe ser un número entero positivo'),
    body('body_key')
        .trim()
        .notEmpty()
        .withMessage('body_key es obligatorio')
        .isString()
        .withMessage('body_key debe ser un texto')
        .isLength({ max: 120 })
        .withMessage('body_key no puede superar los 120 caracteres'),
    body('name')
        .trim()
        .notEmpty()
        .withMessage('name es obligatorio')
        .isString()
        .withMessage('name debe ser un texto')
        .isLength({ max: 150 })
        .withMessage('name no puede superar los 150 caracteres'),
    body('body_type')
        .optional({ nullable: true })
        .trim()
        .isString()
        .withMessage('body_type debe ser un texto')
        .isLength({ max: 80 })
        .withMessage('body_type no puede superar los 80 caracteres'),
    body('image_url')
        .optional({ nullable: true, checkFalsy: true })
        .trim()
        .isURL({ protocols: ['http', 'https'], require_protocol: true })
        .withMessage('image_url debe ser una URL válida (http o https)'),
    body('metrics')
        .optional({ nullable: true })
        .isObject()
        .withMessage('metrics debe ser un objeto')
];

// Reglas para DELETE /favorites/:body_key (eliminar un favorito)
const validateRemoveFavorite = [
    param('body_key')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('body_key no puede estar vacío')
        .isString()
        .withMessage('body_key debe ser un texto')
        .isLength({ max: 120 })
        .withMessage('body_key no puede superar los 120 caracteres'),
    body('body_key')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('body_key no puede estar vacío')
        .isString()
        .withMessage('body_key debe ser un texto')
        .isLength({ max: 120 })
        .withMessage('body_key no puede superar los 120 caracteres'),
    query('users_id')
        .optional()
        .isInt({ min: 1 })
        .withMessage('users_id debe ser un número entero positivo'),
    body('users_id')
        .optional()
        .isInt({ min: 1 })
        .withMessage('users_id debe ser un número entero positivo')
];


module.exports = {
    validateAddFavorite,
    validateRemoveFavorite
};