import express from "express"
import cookieParser from 'cookie-parser'

const app = express()

app.use(express.json())
app.use(express.urlencoded())
app.use(cookieParser())

import { userRouter } from "./routes/user.routes.js"
import { accountRouter } from "./routes/account.routes.js"
import { transactionRouter } from "./routes/transaction.routes.js"

app.use('/api/user',userRouter);
app.use('/api/account', accountRouter);
app.use('/api/transaction',transactionRouter);


export {app}
