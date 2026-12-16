import mongoose from "mongoose";
import { User } from './user.models.js'
import { Ledger } from "./ledger.models.js";

const accountSchema = new mongoose.Schema({
    user : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
        required: [true, "Account must be associated with a user"]
    },
    status: {
        type: String,
        enum: {
            values: ["ACTIVE","FROZEN","CLOSED"],
            message: "Status can be eith ACTIVE, FROZEN or CLOSED"
        },
        default: "ACTIVE"
    },
    currency: {
        type: String,
        required: [ true, "Currency is required for creating an account"],
        default: "INR"
    }
}, {timestamps: true});

accountSchema.index({user:1,status:1});

accountSchema.methods.getAccountBalance = async function() {

    const balanceData = await Ledger.aggregate([
        {$match: {account: this._id}},
        {
            $group: {
                _id:null,
                totalDebit: {
                    $sum:{
                        $cond:[
                            { $eq : ["$type", "DEBIT"]},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit: {
                    $sum:{
                        $cond:[
                            { $eq : ["$type", "CREDIT"]},
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project: {
                _id:0,
                balance: { $subtract : [ "$totalCredit", "$totalDebit"]}
            }
        }
    ])

    if(balanceData.length === 0){
        return 0
    }

    return balanceData[0].balance;

}

export const Account = mongoose.model("Account", accountSchema);