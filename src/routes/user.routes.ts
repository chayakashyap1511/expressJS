import express, { Router } from 'express';
const router: Router = express.Router();
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    updateProfile,
    toggleUserStatus,
    updateProfilePic,
} from '../controllers/user.controller';
import authMiddleware from '../middlewares/auth.middleware';
import validate from '../middlewares/validation.middleware';
import userValidation from '../validators/user.validation';
import { uploadProfilePicture } from '../middlewares/upload.middleware';

router.get('/', authMiddleware('ADMIN'), getAllUsers);
router.get('/users/:id', authMiddleware(), getUserById);
router.post('/users', authMiddleware('ADMIN'), validate(userValidation.createUserValidation), createUser);
router.put('/users/me', authMiddleware(), validate(userValidation.updateMyProfileValidation), updateProfile);
router.put('/users/:id', authMiddleware('ADMIN'), validate(userValidation.updateUserValidation), updateUser);
router.delete('/users/:id', authMiddleware(), deleteUser);
router.put('/users/status/:id', authMiddleware('ADMIN'), toggleUserStatus);

router.patch('/profile-picture', authMiddleware(), uploadProfilePicture, updateProfilePic);

export default router;