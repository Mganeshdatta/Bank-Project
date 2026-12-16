import { Router } from "express";
import { authMiddleware, authSystemUserMiddleware } from "../middlewares/auth.middleware.js";
import { createTransaction, createInitialFundsTransaction } from "../controllers/transaction.controllers.js";

const transactionRouter = Router();

transactionRouter.route('/').post(authMiddleware,createTransaction)
transactionRouter.route('/system/initial-funds').post(authSystemUserMiddleware,createInitialFundsTransaction)

export { transactionRouter }