import { Router } from 'express';
import {
  getDashboardStats,
  createUser,
  listUsers,
  getUserDetail,
  deleteUser,
  listAvailableStoreOwners,
  createStore,
  listStoresAdmin,
  deleteStore,
} from '../controllers/adminController.js';
import { authenticateToken, authorizeRoles } from '../middleware/authMiddleware.js';
import {
  validateAdminCreateUser,
  validateCreateStore,
  validateSortQuery,
} from '../middleware/validateInput.js';

const router = Router();

// Every admin route requires a valid token AND the ADMIN role
router.use(authenticateToken, authorizeRoles('ADMIN'));

router.get('/dashboard-stats', getDashboardStats);

router.get('/users', validateSortQuery(['name', 'email', 'address', 'role', 'createdAt']), listUsers);
router.post('/users', validateAdminCreateUser, createUser);
router.get('/users/:id', getUserDetail);
router.delete('/users/:id', deleteUser);

router.get('/store-owners/available', listAvailableStoreOwners);

router.get('/stores', validateSortQuery(['name', 'email', 'address', 'rating', 'createdAt']), listStoresAdmin);
router.post('/stores', validateCreateStore, createStore);
router.delete('/stores/:id', deleteStore);

export default router;
