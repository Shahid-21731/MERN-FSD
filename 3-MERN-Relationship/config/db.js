const mongoose=require("mongoose");

const connectDB= async () =>{
    if(!process.env.MONGO_URI){
        throw new Error("MONGO URI is not defined")
    }
        await mongoose.connect(process.env.MONGO_URI)

    console.log("MONGODB is Connected");
}


module.exports = connectDB
