const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.get('/', checkPermission('roles', 'view'), roleController.getAll);
router.post('/', checkPermission('roles', 'create'), roleController.create);
router.get('/:id', checkPermission('roles', 'view'), roleController.getSingle);
router.patch('/:id', checkPermission('roles', 'edit'), roleController.update);
router.delete('/:id', checkPermission('roles', 'delete'), roleController.delete);

module.exports = router;
