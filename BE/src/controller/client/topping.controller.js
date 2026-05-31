import { TryCatch } from "../../helpers/tryCatch.js";
import Topping from "../../model/topping.model.js";

export const getAllToppings = TryCatch(async (req, res) => {
  const toppings = await Topping.find({}).sort({ createdAt: -1 });
  return res.json({
    message: "Lấy tất cả topping thành công",
    toppings,
  });
});