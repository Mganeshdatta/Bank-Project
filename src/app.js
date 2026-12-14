import express from "express"
import cookieParser from 'cookie-parser'

const app = express()

app.use(express.json())
app.use(express.urlencoded())
app.use(cookieParser())

import { userRouter } from "./config/routes/user.routes.js"

app.use('/api/user',userRouter);

export {app}
