import {User} from '../models/user.models.js'
import jwt from "jsonwebtoken"
import { TokenBlackList } from '../models/tokenBlackList.model.js'

async function authMiddleware(req,res,next) {
    const token = req.cookies.userDetails || req.headers.authorization?.split(" ")[1]

    console.log(token)

    if(!token) {
        return res.status(401).json({
            message: "Unauthorized access, token is missing"
        })
    }

    const isBlackListed = await TokenBlackList.findOne({token:token.refreshToken})

    console.log(isBlackListed)

    if(isBlackListed){
        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        })
    }
    try{
        const decode = jwt.verify(token.refreshToken,process.env.REFRESH_SECRET_KEY)

        const user = await User.findOne({username: decode.username});

        req.user = user

        return next()
        
    }catch(err){
        return res.status(401).json({
            message : "Unauthorized access, token is invalid"
        })
    }
}

const authSystemUserMiddleware = async (req,res,next) => {
    const token = req.cookies.userDetails || req.headers.authorization?.split(" ")[1]

    if(!token) {
        return res.status(401).json({
            message: "Unauthorized access, token is missing"
        })
    }

    const isBlackListed = await TokenBlackList.findOne({token:token.refreshToken})


    if(isBlackListed){
        return res.status(401).json({
            message: "Unauthorized access, token is invalid"
        })
    }

    try {
        const decode = jwt.verify(token.refreshToken,process.env.REFRESH_SECRET_KEY)
        const user = await User.findOne({username: decode.username}).select("+systemUser");

        if(!user.systemUser){
            return res.status(403).json({
                message: "Not a system User"
            })
        }

        req.user = user

        return next()


    } catch (error) {
        return res.status(401).json({
            message : "Unauthorized access, token is invalid"
        })
    }
}

export { authMiddleware, authSystemUserMiddleware }