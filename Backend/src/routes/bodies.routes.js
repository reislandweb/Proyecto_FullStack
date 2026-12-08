const express = require('express');
const router = express.Router();
const controller = require('../controllers/bodies.controller');
const { validateId, validateCreate, validateUpdate } = require('../validation/bodies.validation.js');
const runValidation = require('../middlewares/runValidation.js');
const authMiddleware = require('../middlewares/auth.middleware.js');

router.use(authMiddleware);

router.get('/', controller.getAllUserBodies);
router.get('/:id', validateId, runValidation, controller.getBodyById);
router.post('/', validateCreate, runValidation, controller.postCreateBody);
router.put('/:id', validateId, validateUpdate, runValidation, controller.putUpdateBody);
router.delete('/:id', validateId, runValidation, controller.deleteBody);

module.exports = router;