const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.get('/categories', expenseController.getCategories);
router.post('/', upload.single('receipt'), expenseController.submit);
router.get('/my', expenseController.getMyExpenses);
router.get('/pending', checkPermission('expenses', 'approve_dept'), expenseController.getPending);
router.get('/all', checkPermission('expenses', 'approve_all'), expenseController.getAll);
router.get('/summary', expenseController.getSummary);
router.get('/:id', expenseController.getSingle);

router.patch('/:id/submit', expenseController.submitDraft);
router.patch('/:id/approve', checkPermission('expenses', 'approve_dept'), expenseController.approve);
router.patch('/:id/reject', checkPermission('expenses', 'approve_dept'), expenseController.reject);
router.patch('/:id/reimburse', checkPermission('expenses', 'reimburse'), expenseController.reimburse);

module.exports = router;
