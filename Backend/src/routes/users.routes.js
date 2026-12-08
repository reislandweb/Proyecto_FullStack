const express = require('express');
const router = express.Router();

const {
  postCreateUser,
  getFindUser,
  putUpdateUserProfile,
  deleteUser
} = require('../controllers/user.controller.js');

const runValidation = require('../middlewares/runValidation.js');
const authMiddleware = require('../middlewares/auth.middleware.js');
// [BACKEND] Ajusta la ruta/nombre si tu middleware de rol se llama distinto
const isAdmin = require('../middlewares/isAdmin.middleware.js')

const {
  validateCreateUser,
  validateUpdateUser,
  validateEmail,
} = require('../validation/users.validation');

// Registro público (y creación desde AdminPage)
router.post('/', validateCreateUser, runValidation, postCreateUser);

// Rutas exclusivas de administración
router.get('/', authMiddleware, isAdmin, runValidation, getFindUser);
router.put('/', authMiddleware, isAdmin, validateUpdateUser, runValidation, putUpdateUserProfile);
router.delete('/', authMiddleware, isAdmin, validateEmail, runValidation, deleteUser);

module.exports = router;