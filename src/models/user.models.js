import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { timeStamp } from "console";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Enter the Username"],
        lowercase:true,
        unique: true,
        trim:true
    },
    email: {
        type: String,
        require: [true, "Enter the Email"],
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: [true, "Enter the Password"]
    },
    phonenumber : {
        type: Number,
        unique: true,
        require: [true, "Enter the Phone Number"],
        trim: true
    },
    fullname: {
        type: String,
        require: [true, "Enter the FullName"],
        trim: true
    },
    refreshToken : {
        type: String
    },
     systemUser: {
        type: Boolean,
        default:false,
        immutable: true,
        select: false
     }
},
{
    timestamps: true
}
)

userSchema.pre("save",async function(){
    if(!this.isModified("password")){
        return
    }
    this.password = await bcrypt.hash(this.password,10);
})

userSchema.methods.isPasswordCorrect = async function(user_password,store_passsword){
    return await bcrypt.compare(user_password,store_passsword);
}

userSchema.methods.createAccessToken = function(){
    return jwt.sign({
        "username": this.username,
        "email": this.email
    },process.env.ACCESS_SECRET_KEY,
    {
        expiresIn: process.env.ACCESS_EXPIRY_TIME
    })
}

userSchema.methods.createRefreshToken = function(){
    return jwt.sign({
        "username": this.username,
        "email": this.email
    },process.env.REFRESH_SECRET_KEY,
    {
        expiresIn: process.env.REFRESH_EXPIRY_TIME
    })
}

userSchema.methods.checkToken = async function(token){
    return await jwt.verify(token,process.env.REFRESH_SECRET_KEY)
}


export const User = mongoose.model("User",userSchema);