import Category from "../../model/category.model.js";
import { TryCatch } from "../../helpers/tryCatch.js";

export const getAllCategories = TryCatch(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ createdAt: -1 });
  return res.json({
    message: "Lấy tất cả danh mục thành công",
    categories,
  });
});