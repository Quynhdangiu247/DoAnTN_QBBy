import crypto from "crypto";
import { TryCatch } from "../../helpers/tryCatch.js";
import Order from "../../model/order.model.js";
import Product from "../../model/product.model.js";
import Topping from "../../model/topping.model.js";
import Table from "../../model/table.model.js";
import { getIO } from "../../config/socket.js";
export const createOrder = TryCatch(async (req, res) => {
  const { tableId, items, paymentMethod, note } = req.body;

  if (!tableId) {
    return res.status(400).json({ message: "Vui lòng chọn bàn" });
  }
  if (!items?.length) {
    return res.status(400).json({ message: "Đơn hàng phải có ít nhất 1 sản phẩm" });
  }

  const table = await Table.findById(tableId).lean();
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });
  if (!table.isActive) return res.status(400).json({ message: "Bàn đã bị vô hiệu hóa" });

  let sessionId = table.currentSessionId;
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    await Table.findByIdAndUpdate(tableId, { currentSessionId: sessionId });
  }

  const resolvedItems = [];
  let totalAmount = 0;

  for (const item of items) {
    const { productId, size, quantity = 1, toppingIds = [], customization } = item;

    const product = await Product.findById(productId);
    if (!product || product.isDeleted) {
      return res.status(404).json({ message: `Sản phẩm không tồn tại: ${productId}` });
    }
    if (product.status !== "active") {
      return res.status(400).json({ message: `Sản phẩm "${product.name}" hiện không kinh doanh` });
    }

    const variant = product.variants.find((v) => v.size === size);
    if (!variant) {
      return res.status(400).json({ message: `Sản phẩm "${product.name}" không có size ${size}` });
    }
    if (!variant.isAvailable) {
      return res.status(400).json({ message: `Size ${size} của "${product.name}" tạm ngừng kinh doanh` });
    }

    // Tra giá topping
    const resolvedToppings = [];
    for (const toppingId of toppingIds) {
      const topping = await Topping.findById(toppingId);
      if (!topping) {
        return res.status(404).json({ message: `Topping không tồn tại: ${toppingId}` });
      }
      if (topping.isOutofStock) {
        return res.status(400).json({ message: `Topping "${topping.name}" đã hết hàng` });
      }
      resolvedToppings.push({
        toppingId: topping._id,
        name: topping.name,
        price: topping.price,
      });
    }

    const toppingTotal = resolvedToppings.reduce((sum, t) => sum + t.price, 0);
    const itemTotalPrice = (product.basePrice + variant.priceAdjustment + toppingTotal) * quantity;

    resolvedItems.push({
      productId: product._id,
      name: product.name,
      image: product.images?.imageUrl ?? "",
      size,
      basePrice: product.basePrice,
      priceAdjustment: variant.priceAdjustment,
      toppings: resolvedToppings,
      quantity,
      customization: customization ?? {},
      totalPrice: itemTotalPrice,
    });

    totalAmount += itemTotalPrice;
  }

  const order = await Order.create({
    tableId,
    sessionId,
    items: resolvedItems,
    totalAmount,
    paymentMethod: paymentMethod ?? "cash",
    note: note ?? "",
  });
  
  
  // update table
  await Table.findByIdAndUpdate(tableId, { status: "occupied" });
  
  const populated = await order.populate("tableId", "tableNumber slug");

  const io = getIO();
  io.to("kitchen").emit("new_order", populated);
  
  return res.status(201).json({
    message: "Tạo đơn hàng thành công",
    order: populated
  });
});

export const getOrdersByTableId = TryCatch(async (req, res) => {
  const { tableId } = req.params;

  const raw = await Table.findById(tableId).lean();
  if (!raw) return res.status(404).json({ message: "Bàn không tồn tại" });

  let sessionId = raw.currentSessionId;

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    await Table.findByIdAndUpdate(tableId, { currentSessionId: sessionId });
  }

  const orders = await Order.find({ tableId, sessionId })
    .populate("tableId", "tableNumber slug")
    .sort({ createdAt: -1 });

  return res.status(200).json({ message: "Lấy đơn hàng thành công", orders });
});