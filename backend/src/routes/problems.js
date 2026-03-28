const express = require('express');
const router = express.Router();
const problemController = require('../controllers/problemController');
const auth = require('../middleware/auth');

router.post('/log', auth, problemController.logProblem);
router.get('/', auth, problemController.getProblems);
router.get('/concepts', auth, problemController.getConceptBreakdown);

module.exports = router;
