const express = require('express');
const router = express.Router();
const { verifyToken, requireTeacher } = require('../middleware/authMiddleware');
const studyController = require('../controllers/studyController');

router.get('/flashcard-sets/:id', studyController.getFlashcardSetById);
router.post('/courses/:courseId/flashcard-sets', verifyToken, requireTeacher, studyController.createFlashcardSet);

router.get('/quizzes/:id', studyController.getQuizById);
router.post('/courses/:courseId/quizzes', verifyToken, requireTeacher, studyController.createQuiz);

router.post('/quizzes/:id/results', verifyToken, studyController.submitQuizResult);
router.get('/my-results', verifyToken, studyController.getMyResults);

module.exports = router;