import { Transaction } from "../models/transaction.model.js";
import { Account } from "../models/account.models.js";
import mongoose from "mongoose";
import { Ledger } from "../models/ledger.models.js";
import { sendTransactionEmail } from '../services/email.services.js'

const createTransaction = async (req,res) => {

    const {fromAccount, toAccount, amount, idempotencyKey } = req.body

    if(!fromAccount || !toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({
            message: "FromAccount, ToAccount, Amount and IdempotencyKey are required"
        })
    }

    const fromUserAccount = await Account.findOne({_id: fromAccount});

    const toUserAccount = await Account.findOne({_id: toAccount});

    if(!fromUserAccount || !toUserAccount){
        return res.status(404).json({
            message: "Invalid Fromaccount or Toaccount"
        })
    }

    const isTransactionAlreadyExist = await Transaction.findOne({
        idempotencyKey
    })

    if(isTransactionAlreadyExist){
        if(isTransactionAlreadyExist.status === "COMPLETED"){
            return res.status(200).json({
                message: "Transaction already processed",
                transaction: isTransactionAlreadyExist
            })
        }
        if(isTransactionAlreadyExist.status === "PENDING"){
            return res.status(200).json({
                message: "Transaction is still processed"
            })
        }
        if(isTransactionAlreadyExist.status === "FAILED"){
            return res.status(500).json({
                message: "Transaction processing failed,please retry"
            })
        }
        if(isTransactionAlreadyExist.status === "REVERSED"){
            return res.status(500).json({
                message: "Transaction was reversed,please retry"
            })
        }

    }


    if(fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status(400).json({
            message: "Both fromAccount and toAccount must be ACTIVE to process transaction"
        })
    }

    const balance = await fromUserAccount.getAccountBalance()

    if(balance < amount) {
        return res.status(400).json({
            message: `Insufficient balance. Current balance is ${balance} `
        })
    }
    let transaction;
    try{
    const session = await mongoose.startSession()
    session.startTransaction()

    transaction = (await Transaction.create([{
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    }], { session}))[0]

    const debitLedgerEntry = await Ledger.create([{
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], { session })

    await (()=>{
        return new Promise((resolve)=>{ setTimeout(resolve, 100*1000)})
    })

    const creditLedgerEntry = await Ledger.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], { session })

    await Transaction.findOneAndUpdate(
        { _id: transaction._id },
        { status : "COMPLETED" },
        {session}
    )

    await session.commitTransaction()
    session.endSession()
    }catch(error){
        return res.status(400).json({
            message: "Transaction is Pending due to some issue, please retry after some time"
        })
    }

    await sendTransactionEmail(req.user.email,req.user.name, amount, toAccount)

    return res.status(201).json({
        message: "Transaction completed successfully",
        transaction: transaction
    })
}

const createInitialFundsTransaction = async (req,res) => {
    const {toAccount, amount, idempotencyKey } = req.body

    if(!toAccount || !amount || !idempotencyKey){
        return res.status(400).json({
            message: "ToAccount, amount and IdempotencyKey are required"
        })
    }

    const toUserAccount = await Account.findOne({
        _id: toAccount
    })

    if(!toUserAccount){
        return res.status(404).json({
            message: "Invalid toAccount"
        })
    }

    const fromUserAccount = await Account.findOne({
        user: req.user._id
    })

    if(!fromUserAccount) {
        return res.status(404).json({
            message: "System user account not found"
        })
    }

    if(fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE"){
        return res.status.json({
            message: "Either accounts are INACTIVE"
        })
    }

    const session = await mongoose.startSession();
    session.startTransaction()

    console.log(fromUserAccount._id,toAccount);

    const transaction = await Transaction.create({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    })

    const debitLedgerEntry = await Ledger.create([{
        account: fromUserAccount._id,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], { session })

    const creditLedgerEntry = await Ledger.create([{
        account: toAccount,
        amount: amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], { session }) 

    transaction.status = "COMPLETED"
    await transaction.save({session})

    await session.commitTransaction()
    session.endSession()

    return res.status(201).json({
        message: "Initial funds transaction completed successfully",
        transaction: transaction
    })
}

export { createTransaction, createInitialFundsTransaction }