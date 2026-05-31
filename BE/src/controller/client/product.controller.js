import { TryCatch } from "../../helpers/tryCatch.js";
import Product from "../../model/product.model.js";

export const getFeaturedProducts = TryCatch(async (req, res) => {
  const products = await Product.find({
    isFeatured: true,
    isDeleted: false,
    status: "active",
  })
    .populate("categoryId")
    .sort({ createdAt: -1 })
    .limit(10);

  return res.json({
    message: "Lấy sản phẩm nổi bật thành công",
    products,
  });
});

export const getActiveProducts = TryCatch(async (req, res) => {
  const categoryId = req.query.categoryId;

  const filter = {
    isDeleted: false,
    status: { $in: ["active", "out_of_stock"] },
  }
  if(categoryId){
    filter.categoryId = categoryId;
  }
  const products = await Product.find(filter)
    .populate("categoryId")
    .sort({ createdAt: -1 });

  return res.json({
    message: "Lấy sản phẩm thành công",
    products,
  });
});

export const getProductById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id).populate("categoryId");
  return res.json({
    message: "Lấy sản phẩm thành công",
    product,
  });
});