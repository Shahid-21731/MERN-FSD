const dotenv=require("dotenv");
const connectDB=require("./config/db");
dotenv.config();

const PORT=process.env.PORT || 3000
const initiate=async()=>{
    try{
        await connectDB();
        const app=require("./app")
        return app.listen(PORT,() =>{
            console.log(`Server is started to run on the PORT ${PORT}`)
            console.log(`http://localhost:${PORT}`)
            
    })
    } catch (err){
        console.log(`Error message: ${err.message}`)


    }
}
initiate();

