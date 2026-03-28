const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const auth = require('../middleware/auth');

router.get('/settings', auth, reminderController.getSettings);
router.put('/settings', auth, reminderController.updateSettings);
router.post('/test', auth, reminderController.sendTest);

module.exports = router;
