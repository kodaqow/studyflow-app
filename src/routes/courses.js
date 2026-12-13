const express = require('express');
const router = express.Router();
const { verifyToken, requireTeacher } = require('../middleware/authMiddleware');
const courseController = require('../controllers/courseController');

router.get('/', courseController.getAllCourses);
// POZOR: '/my' musí zůstat před '/:id'
router.get('/my', verifyToken, courseController.getMyCourses);
router.get('/:id', courseController.getCourseById);
router.post('/', verifyToken, requireTeacher, courseController.createCourse);
router.post('/join', verifyToken, courseController.joinCourse);

module.exports = router;