import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js"
import { createAccount, getUserAccounts, getAccountBalance } from "../controllers/account.controllers.js";

const accountRouter = Router();

accountRouter.route('/create-account').post(
    authMiddleware,
    createAccount
)

accountRouter.route('/get-user-accounts').get(authMiddleware,getUserAccounts)

accountRouter.route('/get-balance').get(authMiddleware,getAccountBalance)

export { accountRouter }