import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    fullName:{
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true,
      unique: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["admin", "staff"],
      default: "staff"
    },
    phone: {
      type: String,
      required: true
    },
    avatarUrl: {
      type: String,
    },
    avatarPublicId: {
      type: String,
    },
    gender: {
      type: String,
      enum: ["male", "female"],
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  }, 
  {
    timestamps: true
  }

)
const User = mongoose.model('User', UserSchema);
export default User;