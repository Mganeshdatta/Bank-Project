import { User } from '../models/user.models.js';

const userCreation = async (req,res) => {
    const {username,email,password,phonenumber,fullname} = req.body;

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

}

const userLogin = async (req,res) => {

}

export { userCreation }