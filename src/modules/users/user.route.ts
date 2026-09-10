import { Router } from 'express';
import { userController } from './user.controller';
import { validate } from '../../middlewares/validation.middleware';
import { createUserSchema, updateUserSchema, userIdSchema } from './user.validation';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/authorization.middleware';
import { APP_CONSTANTS } from '../../shared/constants';

const router = Router();

// Protect all user routes
router.use(authenticate);
router.use(authorize([APP_CONSTANTS.ROLES.SUPER_ADMIN, APP_CONSTANTS.ROLES.ADMIN, APP_CONSTANTS.ROLES.MANAGER]));

router.get('/', userController.getUsers);
router.get('/:id', validate({ params: userIdSchema }), userController.getUserById);

router.post('/', validate({ body: createUserSchema }), userController.createUser);
router.patch('/:id', validate({ params: userIdSchema, body: updateUserSchema }), userController.updateUser);
router.delete('/:id', validate({ params: userIdSchema }), userController.deleteUser);

export const userRoutes = router;
