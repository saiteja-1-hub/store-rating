import { Router } from 'express';
import { signup, login, getMe, updatePassword } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validateSignup, validateLogin, validatePasswordUpdate } from '../middleware/validateInput.js';

const router = Router();

router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);
router.get('/me', authenticateToken, getMe);
router.patch('/update-password', authenticateToken, validatePasswordUpdate, updatePassword);

export default router;
