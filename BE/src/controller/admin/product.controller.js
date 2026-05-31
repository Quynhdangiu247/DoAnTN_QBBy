import { TryCatch } from "../../helpers/tryCatch.js";
import { uploadImage, deleteImage } from "../../helpers/cloudinary.js";
import Product from "../../model/product.model.js";

export const getAllProducts = TryCatch(async (req, res) => {
  const products = await Product.find().populate("categoryId").populate("allowedToppingIds").sort({ createdAt: -1 });
  return res.json({
    message: "Lấy tất cả sản phẩm thành công",
    products,
  });
});

export const getProductById = TryCatch(async (req, res) => {
  const {
    id
  } = req.params;
  const product = await Product.findById(id).populate("categoryId").populate("allowedToppingIds");
  if (!product) {
    return res.json({
      message: "Sản phẩm không tồn tại"
    });
  }
  return res.json({
    message: "Lấy sản phẩm thành công",
    product,
  });
});

export const createProduct = TryCatch(async (req, res) => {
  const { name, description, basePrice, categoryId, status, isFeatured } = req.body;

  // Các field phức tạp được gửi dưới dạng JSON string (do multipart/form-data)
  const variants = req.body.variants ? JSON.parse(req.body.variants) : [];
  const customizationFlags = req.body.customizationFlags ? JSON.parse(req.body.customizationFlags) : {};
  const allowedToppingIds = req.body.allowedToppingIds ? JSON.parse(req.body.allowedToppingIds) : [];

  if (!name?.trim() || !basePrice || !categoryId) {
    return res.status(400).json({
      message: "Thiếu thông tin bắt buộc",
    });
  }
  if(!req.file?.buffer){
    return res.status(400).json({
      message: "Vui lòng gửi ảnh (multipart field: image)",
    });
  }
  const { url, public_id } = await uploadImage(req.file.buffer, "products");
  const product = await Product.create({
    name,
    description,
    basePrice,
    categoryId,
    variants,
    images: {
      imageUrl: url,
      imagePublicId: public_id,
    },
    customizationFlags,
    allowedToppingIds,
    status,
    isFeatured,
  });
  return res.status(201).json({
    message: "Tạo sản phẩm thành công",
    product,
  });
});

export const updateProductById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { name, description, basePrice, categoryId, status, isFeatured } = req.body;
  const variants = req.body.variants ? JSON.parse(req.body.variants) : undefined;
  const customizationFlags = req.body.customizationFlags ? JSON.parse(req.body.customizationFlags) : undefined;
  const allowedToppingIds = req.body.allowedToppingIds ? JSON.parse(req.body.allowedToppingIds) : undefined;
  const product = await Product.findById(id);
  if(!product){
    return res.status(404).json({
      message: "Sản phẩm không tồn tại"
    });
  }
  if(req.file?.buffer){
    const { url, public_id } = await uploadImage(req.file.buffer, "products");
    await deleteImage(product.images.imagePublicId);
    product.images.imageUrl = url;
    product.images.imagePublicId = public_id;
  }
  product.name = name.trim();
  if (description !== undefined) product.description = description;
  if (basePrice !== undefined) product.basePrice = basePrice;
  if (categoryId !== undefined) product.categoryId = categoryId;
  if (variants !== undefined) product.variants = variants;
  if (customizationFlags !== undefined) product.customizationFlags = customizationFlags;
  if (allowedToppingIds !== undefined) product.allowedToppingIds = allowedToppingIds;
  if (status !== undefined) product.status = status;
  if (isFeatured !== undefined) product.isFeatured = isFeatured;
  await product.save();
  return res.json({
    message: "Cập nhật sản phẩm thành công",
    product,
  });
});

export const deleteProductById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findByIdAndDelete(id);
  if(!product){
    return res.status(404).json({
      message: "Sản phẩm không tồn tại"
    });
  }
  await deleteImage(product.images.imagePublicId);
  return res.json({
    message: "Xóa sản phẩm thành công",
  });
});

export const updateProductStatus = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const product = await Product.findById(id);
  if (!product) {
    return res.status(404).json({
      message: "Sản phẩm không tồn tại",
    });
  }
  const validStatus = ["active", "out_of_stock", "hidden"];
  if (!validStatus.includes(status)) {
    return res.status(400).json({
      message: "Trạng thái không hợp lệ",
    });
  }
  product.status = status;
  await product.save();
  const messageMap = {
    active: "Sản phẩm đã kích hoạt",
    out_of_stock: "Sản phẩm đã hết hàng",
    hidden: "Sản phẩm đã bị ẩn",
  };
  return res.json({
    message: messageMap[status],
    product,
  });
});

export const updateProductFeatured = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { isFeatured } = req.body;
  const product = await Product.findById(id);
  if(!product){
    return res.status(404).json({
      message: "Sản phẩm không tồn tại"
    });
  }
  product.isFeatured = isFeatured;
  await product.save();
  return res.json({
    message: isFeatured ? "Sản phẩm đã được đặt làm nổi bật" : "Sản phẩm đã bị bỏ khỏi nổi bật",
    product,
  });
});