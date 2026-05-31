import mongoose from "mongoose";

export const connectDB = async () => {
  try{
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connect successful");
  }
  catch(error){
    console.log("connect error",error)
  }
}