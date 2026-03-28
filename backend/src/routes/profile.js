const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const auth = require('../middleware/auth');

router.get('/:id', profileController.getProfile);
router.post('/platforms', auth, profileController.addPlatformAccount);

module.exports = router;
