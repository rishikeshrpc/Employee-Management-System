const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.get('/', checkPermission('users', 'view_all'), userController.getAll);
router.post('/', checkPermission('users', 'create'), userController.create);
router.get('/:id', checkPermission('users', 'view_all'), userController.getSingle);
router.patch('/:id', checkPermission('users', 'edit'), userController.update);
router.delete('/:id', checkPermission('users', 'delete'), userController.delete);

module.exports = router;
