import { TryCatch } from "../../helpers/tryCatch.js";
import { deleteImage, uploadImage } from "../../helpers/cloudinary.js";
import Topping from "../../model/topping.model.js";

export const getAllToppings = TryCatch(async (req, res) => {
  const topping = await Topping.find({}).sort({ createdAt: -1 });
  return res.json({
    message: "Lấy tất cả topping thành công",
    topping,
  });
});

export const getToppingById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const topping = await Topping.findById(id);
  return res.json({
    message: "Lấy topping thành công",
    topping,
  });
});

export const createTopping = TryCatch(async (req, res) => {
  const { name, price } = req.body;

  if (!name?.trim() || !price) {
    return res.status(400).json({
      message: "Vui lòng gửi đầy đủ thông tin"
    });
  }

  if (!req.file?.buffer) {
    return res.status(400).json({
      message: "Vui lòng gửi ảnh (multipart field: image)"
    });
  }

  const { url, public_id } = await uploadImage(req.file.buffer, "toppings");

  const topping = await Topping.create({
    name: name.trim(),
    price: Number(price),
    imageUrl: url,
    imagePublicId: public_id,
  });

  return res.status(201).json({
    message: "Tạo topping thành công",
    topping,
  });
});

export const updateToppingById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { name, price } = req.body;
  const topping = await Topping.findById(id);
  if(!topping){
    return res.status(404).json({
      message: "Topping không tồn tại"
    });
  }
  if(req.file?.buffer){
    const { url, public_id } = await uploadImage(req.file.buffer, "toppings");
    await deleteImage(topping.imagePublicId);
    topping.imageUrl = url;
    topping.imagePublicId = public_id;
  }
  topping.name = name.trim();
  topping.price = Number(price);
  await topping.save();
  return res.json({
    message: "Cập nhật topping thành công",
    topping,
  });
});

export const deleteToppingById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const topping = await Topping.findById(id);
  if(!topping){
    return res.status(404).json({
      message: "Topping không tồn tại"
    });
  }
  await deleteImage(topping.imagePublicId);
  await topping.deleteOne();
  return res.json({
    message: "Xóa topping thành công", 
  });
});

export const updateToppingIsOutOfStock = TryCatch(async (req, res) => {
  const { id } = req.params;
  const topping = await Topping.findById(id);
  if(!topping){
    return res.status(404).json({
      message: "Topping không tồn tại"
    });
  }
  topping.isOutofStock = !topping.isOutofStock ? true : false;
  await topping.save();
  return res.json({
    message: topping.isOutofStock ? "Topping đã hết hàng" : "Topping đã có sẵn",
    topping,
  });
});

