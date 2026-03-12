const express = require('express');
const router = express.Router();
const ideaController = require('../controllers/ideaController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/generate', ideaController.generateIdea);
router.get('/', ideaController.getIdeas);
router.get('/:id', ideaController.getIdea);
router.post('/:id/vote', ideaController.voteIdea); 

module.exports = router;