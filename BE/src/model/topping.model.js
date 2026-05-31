import mongoose from "mongoose";

const toppingSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    imageUrl: {
      type: String,
    },
    imagePublicId: {
      type: String,
    },
    isOutofStock: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Topping = mongoose.model("Topping", toppingSchema);
export default Topping;
