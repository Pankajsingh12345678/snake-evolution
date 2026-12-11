const express = require('express');
const controller = require('../controllers/progressionController');

const router = express.Router();

router.get('/:playerId', controller.getProgression);
router.post('/skins/unlock', controller.unlockSkin);
router.post('/maps/unlock', controller.unlockMap);
router.post('/match-result', controller.recordMatch);

module.exports = router;
