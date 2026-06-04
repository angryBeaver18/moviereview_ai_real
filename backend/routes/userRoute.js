import express from 'express';
import {
  signupUser,
  signinUser,
  getUserProfile,
  deleteUserAccount,
  getAllUsers,
  searchUsers,
  deleteUserById,
  updateUserRole
} from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

// Роутер для публічних маршрутів
const publicRouter = express.Router();

publicRouter.use((req, res, next) => {
  console.log('\n=== Incoming Request To User Route ===');
  console.log(`${req.method} ${req.url}`);
  console.log('=====================\n');
  next();
});

publicRouter.post('/signup', signupUser);
publicRouter.post('/signin', signinUser);
publicRouter.get('/search', searchUsers);
publicRouter.get('/:user_id', getUserProfile);


// Роутер для захищених маршрутів
const protectedRouter = express.Router();
protectedRouter.use(authMiddleware);

// Маршрути для авторизованих користувачів
protectedRouter.delete('/:user_id', deleteUserAccount);

// Роутер для захищених маршрутів
const adminRouter = express.Router();
adminRouter.use(authMiddleware, adminMiddleware);

// Адміністративні маршрути
adminRouter.get('/search', getAllUsers);
adminRouter.delete('/:user_id', deleteUserById);
adminRouter.post('/:user_id/role', updateUserRole);

export { publicRouter, protectedRouter, adminRouter };