const { body, param, query } = require('express-validator');

// Validación para crear usuario (POST /api/users o /api/auth/register)
const validateCreateUser = [
    body('username')
    .trim()
    .notEmpty()
    .withMessage('El nombre de usuario es obligatorio')
    .isLength({ min: 3, max: 30 })
    .withMessage('El nombre de usuario debe tener entre 3 y 30 caracteres')
    .matches(/^[a-zA-Z0-9._-]+$/)
    .withMessage('El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos'),
    body('email')
    .trim()
    .notEmpty()
    .withMessage('El correo electrónico es obligatorio')
    .isEmail()
    .withMessage('El correo electrónico no tiene un formato válido')
    .normalizeEmail(),
    body('password')
    .notEmpty()
    .withMessage('La contraseña es obligatoria')
    .isLength({ min: 8, max: 72 })
    .withMessage('La contraseña debe tener entre 8 y 72 caracteres')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('La contraseña debe incluir al menos una mayúscula, una minúscula y un número'),
    body('role')
        .not()
        .exists()
        .withMessage('No está permitido asignar el rol desde la petición')
];

// Validación para actualizar usuario (PUT / PATCH /api/users/:id)
const validateUpdateUser = [
    body('username')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('El nombre de usuario no puede estar vacío')
        .isLength({ min: 3, max: 30 })
        .withMessage('El nombre de usuario debe tener entre 3 y 30 caracteres')
        .matches(/^[a-zA-Z0-9._-]+$/)
        .withMessage('El nombre de usuario solo puede contener letras, números, puntos, guiones y guiones bajos'),
    body('email')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('El correo electrónico no puede estar vacío')
        .isEmail()
        .withMessage('El correo electrónico no tiene un formato válido')
        .normalizeEmail(),
    body('password')
        .optional()
        .isLength({ min: 8, max: 72 })
        .withMessage('La contraseña debe tener entre 8 y 72 caracteres')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('La contraseña debe incluir al menos una mayúscula, una minúscula y un número'),
    body('role')
        .not()
        .exists()
        .withMessage('No está permitido modificar el rol desde este endpoint')
];

// Validación opcional por query si buscas por email (GET /api/users/by-email?email=...)
const validateEmail = [
    body('email')
        .exists()
        .trim()
        .isEmail()
        .withMessage('El formato del correo electronico no es valido')
        .normalizeEmail(),
];

module.exports = {
    validateCreateUser,
    validateUpdateUser,
    validateEmail
};