import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    username: {
        type: String,
        require: true,
        lowercase:true,
        unique: true,
        trim:true
    },
    email: {
        type: String,
        require: true,
        unique: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    phonenumber : {
        type: Number,
        unique: true,
        require: true,
        trim: true
    },
    fullname: {
        type: String,
        unique: true,
        require: true,
        trim: true
    },
    refreshtoken : {
        type: String
    }
})

export const User = mongoose.model("User",userSchema);