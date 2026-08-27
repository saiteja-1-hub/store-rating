import { Router } from 'express';
import { getStoresForUser, submitRating, deleteRating } from '../controllers/storeController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import { validateRating, validateSortQuery } from '../middleware/validateInput.js';

const router = Router();

// Any authenticated normal user can browse and rate stores
router.use(authenticateToken, authorizeRoles('NORMAL_USER'));

router.get('/', validateSortQuery(['name', 'address', 'overallRating', 'createdAt']), getStoresForUser);
router.post('/:storeId/rate', validateRating, submitRating);
router.delete('/:storeId/rate', deleteRating);

export default router;
