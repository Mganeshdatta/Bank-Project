import { User } from '../models/user.models.js';
import  cookieParser  from 'cookie-parser';
import { sendRegistrationEmail } from '../services/email.services.js'
import { TokenBlackList } from '../models/tokenBlackList.model.js';
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"

const userCreation = async (req,res) => {
    const {username,email,password,phonenumber,fullname} = req.body;
    const user = await User.findOne({
        $or : [
            {username},
            {email},
            {phonenumber}
        ]
    });

    if(user){
        return res.json({
            "message": "User already exist with username or email or phonenumber"
        })
    }
    await User.create({
        username,
        email,
        password,
        phonenumber,
        fullname
    })

    res.status(201)
    .json({
        "message" : "User created Successfully"
    });

    await sendRegistrationEmail(email,username);

}

const userLogin = async (req,res) => {

    const userDetails = req.body;
    const user = await User.findOne({
        $or : [
            {username: userDetails.username},
            {email : userDetails.email}
        ]
    });
    if(!user){
        return res.json({
            "message": "User Not Found"
        })
    }
    const cookieDetails = req.cookies.userDetails;

    if(cookieDetails){
    if(userDetails.username === cookieDetails.username){
        return res.json({
            "message": "You are logged in"
        })
    }
    }

    const check = await bcrypt.compare(userDetails.password,user.password)


    if(!check){
        return res.json({
            "message": "Incorrect Password"
        })
    }

    const accessToken = user.createAccessToken();
    const refreshToken = user.createRefreshToken();

    user.refreshToken= refreshToken;
    await user.save();

    res.cookie("userDetails",{
        id: user._id,
        username:user.username,
        accessToken,
        refreshToken
    })

    return res.status(201).json({
        "message": "User logged in successfully"
    })  

}

const userLogout = async (req,res)=> {
    const cookieDetails = req.cookies.userDetails || req.headers.authorization?.split(" ")[1];
    if(!cookieDetails){
        return res.json({
            "message": "You are not logged in"
        })
    } 

    const token = cookieDetails.refreshToken;
    
    const checkToken = await jwt.verify(token,process.env.REFRESH_SECRET_KEY);

    if(!checkToken){
        return res.json({
            "message": "Invalid refresh token"
        })
    }

    res.clearCookie("userDetails")

    await TokenBlackList.create({
        token: token
    })
    return res
    .status(200)
    .json({
        "message": "User logged out Successfully"
    })
}

const changePassword = async (req,res) => {
    const cookieDetails = req.cookies.userDetails;
    if(!cookieDetails){
        return res.status(404).json({
            "message": "You are not logged in,Log in to change password"
        })
    } 
    const user = await User.findOne({username: cookieDetails.username});

    const checkToken = user.checkToken(cookieDetails.refreshToken);

    if(!checkToken){
        return res.json({
            "message": "Please re-login into your account"
        })
    }


    const passwordDetails = req.body;

    
    const passwordCheck = await user.isPasswordCorrect(passwordDetails.oldPassword,user.password);

    if(!passwordCheck){
        return res.json({
            "message" : "Enter the current password correctly"
        })
    }

    if(passwordDetails.newPassword===passwordDetails.oldPassword){
        return res.json({
            "message" : "Enter the different password"
        })
    }

    if(passwordDetails.newPassword!==passwordDetails.confirmPassword){
        return res.json({
            "message" : "Enter the new password and confirm password as same"
        })
    }

    user.password = passwordDetails.newPassword;
    await user.save();

    return res.status(210)
    .json({
        "message" : "Password changed successfully"
    })

}

const generateToken = async (req,res) => {
    const cookieDetails = req.cookies.userDetails;
    if(!cookieDetails){
        return res.json({
            "message": "You are not logged in"
        })
    } 

    const token = cookieDetails.refreshToken;

    try {
        const checkToken = await jwt.verify(token,process.env.REFRESH_SECRET_KEY);
    
        if(!checkToken){
            return res.json({
                "message": "Invalid refresh token"
            })
        }
        
        const user = await User.findOne({username: checkToken.username});
        const accessToken = await user.createAccessToken()

        res.cookie("userDetails",{
            _id:cookieDetails._id,
            username: cookieDetails.username,
            accessToken,
            refreshToken: cookieDetails.refreshToken
        });

        return res.status(201).json({
            message: "Your tokens are refreshed"
        })

    } catch (error) {
        return res.status(404).json({
            message: "Please re-login"
        })
    }

    return;

}

export { userCreation, userLogin, userLogout, changePassword, generateToken }