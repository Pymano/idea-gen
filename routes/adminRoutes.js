const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

router.use(authMiddleware, adminMiddleware);
router.delete('/users/:id', adminController.deleteUser);
router.delete('/ideas/:id', adminController.deleteIdea);
router.delete('/comments/:id', adminController.deleteComment);

module.exports = router;