const { body, param } = require('express-validator');

const validateId = [
  param('id').isInt({ min: 1 }).withMessage('El id debe ser un número válido')
];

const validateCreate = [
  body('name').notEmpty().withMessage('El nombre es obligatorio'),
  body('body_type').notEmpty().withMessage('El tipo de cuerpo es obligatorio'),
  body('metrics')
    .optional()
    .isObject()
    .withMessage('metrics debe ser un objeto')
];

const validateUpdate = [
  body('name').optional().notEmpty().withMessage('El nombre no puede estar vacío'),
  body('body_type').optional().notEmpty().withMessage('El tipo no puede estar vacío'),
  body('metrics')
    .optional()
    .isObject()
    .withMessage('metrics debe ser un objeto')
];

module.exports = {
  validateId,
  validateCreate,
  validateUpdate
};