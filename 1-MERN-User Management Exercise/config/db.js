const mongoose=require("mongoose");
const connectDB=async()=>{
    if (!process.env.MONGO_URI){
    throw new error("MONGO URI isnt defined")
}
await mongoose.connect(process.env.MONGO_URI)
console.log ("MONGO is connected");
}

module.exports=connectDB

