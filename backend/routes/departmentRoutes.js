const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.get('/', departmentController.getAll); // anyone might need to view
router.post('/', checkPermission('departments', 'create'), departmentController.create);
router.get('/:id', departmentController.getSingle);
router.patch('/:id', checkPermission('departments', 'edit'), departmentController.update);
router.delete('/:id', checkPermission('departments', 'delete'), departmentController.delete);

module.exports = router;
