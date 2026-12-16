import { Router } from "express";
import { userCreation, userLogin, userLogout, changePassword } from '../controllers/user.controllers.js'

const userRouter = Router();

userRouter.route('/create-account').post(userCreation);
userRouter.route('/login').post(userLogin);
userRouter.route('/logout').post(userLogout);
userRouter.route('/change-password').post(changePassword);

export {userRouter}