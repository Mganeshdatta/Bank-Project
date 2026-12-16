import { User } from '../models/user.models.js';
import  cookieParser  from 'cookie-parser';
import { sendRegistrationEmail } from '../services/email.services.js'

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

    const check = await user.isPasswordCorrect(userDetails.password,user.password);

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
    const cookieDetails = req.cookies.userDetails;
    if(!cookieDetails){
        return res.json({
            "message": "You are not logged in"
        })
    } 
    const user = await User.findOne({username:cookieDetails.username});
    if(!user){
        return res.json({
            "message": "User not found"
        })
    }
    const checkToken = user.checkToken(cookieDetails.refreshToken);

    if(!checkToken){
        return res.json({
            "message": "Invalid refresh token"
        })
    }

    return res
    .clearCookie("userDetails")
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

export { userCreation, userLogin, userLogout, changePassword }