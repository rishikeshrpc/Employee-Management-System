const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const authMiddleware = require('../middleware/authMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.get('/types', leaveController.getTypes);
router.get('/balance', leaveController.getBalance);
router.post('/apply', leaveController.apply);
router.get('/my', leaveController.getMyLeaves);
router.get('/pending', checkPermission('leaves', 'approve_dept'), leaveController.getPending);
router.patch('/:id/approve', checkPermission('leaves', 'approve_dept'), leaveController.approve);
router.patch('/:id/reject', checkPermission('leaves', 'approve_dept'), leaveController.reject);
router.delete('/:id', leaveController.cancel);
router.get('/team', leaveController.getTeam);

module.exports = router;
