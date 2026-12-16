import { Account } from '../models/account.models.js'

const createAccount = async (req,res) => {

    const user = req.user;

    const account = await Account.create({
        user : user._id
    })

    res.status(201).json({
        account
    })
}

const getUserAccounts = async (req,res) => {
    
    const accounts = await Account.find({user : req.user._id})

    res.status(200).json({
        accounts
    })
}

const getAccountBalance = async (req,res) => {
    const { accountId } = req.body;

    const account = await Account.findOne({
        _id : accountId,
        user: req.user._id
    })

    if(!account){
        return res.status(400).json({
            message: "Account not Found"
        })
    }

    const balance = await account.getAccountBalance();

    return res.status(400).json({
        accountId : account._id,
        message : `Your available balance : ${balance}`
    })
}

export { createAccount, getUserAccounts, getAccountBalance }