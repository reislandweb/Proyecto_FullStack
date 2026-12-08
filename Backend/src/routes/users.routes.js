const express = require('express');
const router = express.Router();

const {
    postCreateUser,
    getFindUser,
    putUpdateUserProfile,
    deleteUser
} = require('../controllers/user.controller.js');

const runValidation = require('../middlewares/runValidation.js');

const {
    validateCreateUser,
    validateUpdateUser,
    validateEmail,
} = require('../validation/users.validation');

router.post('/', validateCreateUser, runValidation, postCreateUser);
router.get('/', runValidation, getFindUser);
router.put('/', validateUpdateUser, runValidation, putUpdateUserProfile);
router.delete('/', validateEmail, runValidation, deleteUser);

module.exports = router;