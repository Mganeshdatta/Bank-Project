import dotenv from "dotenv"

dotenv.config({
    path: "./.env"
})

import dns from "dns";

dns.setServers(['8.8.8.8','8.8.4.4']);

import { app } from "./src/app.js";
import { connectDB } from "./src/config/db/connectDB.js";


connectDB().
then((res)=>{
    app.listen(process.env.PORT,()=>{
    console.log("Server started");
})
})
.catch((err)=>{
    console.log("Server not started");
    throw err;
})