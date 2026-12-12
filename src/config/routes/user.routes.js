import { Router } from "express";
import { userCreation } from '../controllers/user.controllers.js'

const userRouter = Router();

userRouter.route('/create-account').post(userCreation);

export {userRouter}