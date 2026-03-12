const express = require('express');
const router = express.Router({ mergeParams: true }); 
const commentController = require('../controllers/commentController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);
router.post('/', commentController.createComment);


module.exports = router;