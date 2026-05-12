const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { checkPermission } = require('../middleware/rbacMiddleware');

router.use(authMiddleware);

router.post('/check-in', upload.single('selfie'), attendanceController.checkIn);
router.post('/check-out', upload.single('selfie'), attendanceController.checkOut);
router.get('/my', attendanceController.getMyAttendance);
router.get('/today', attendanceController.getTodayStatus);
router.get('/summary', attendanceController.getSummary);
router.get('/report', checkPermission('attendance', 'view_dept'), attendanceController.getReport);

module.exports = router;
