import { TryCatch } from "../../helpers/tryCatch.js";
import Order from "../../model/order.model.js";
import Product from "../../model/product.model.js";
import Topping from "../../model/topping.model.js";
import Table from "../../model/table.model.js";
import { getIO } from "../../config/socket.js";


export const getAllOrders = TryCatch(async (req, res) => {
  const orders = await Order.find({})
    .populate("tableId", "tableNumber slug status")
    .sort({ createdAt: 1 });
  return res.json({ message: "Lấy tất cả đơn hàng thành công", orders });
});


export const getOrderById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id)
    .populate("tableId", "tableNumber slug status");
  if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });
  return res.json({ message: "Lấy đơn hàng thành công", order });
});



export const createOrder = TryCatch(async (req, res) => {
  const { tableId, items, paymentMethod, note } = req.body;

  if (!tableId) {
    return res.status(400).json({ message: "Vui lòng chọn bàn" });
  }
  if (!items?.length) {
    return res.status(400).json({ message: "Đơn hàng phải có ít nhất 1 sản phẩm" });
  }

  const table = await Table.findById(tableId);
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });
  if (!table.isActive) return res.status(400).json({ message: "Bàn đã bị vô hiệu hóa" });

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
    sessionId: table.currentSessionId,
    tableId,
    items: resolvedItems,
    totalAmount,
    paymentMethod: paymentMethod ?? "cash",
    note: note ?? "",
  });

  // Cập nhật bàn → occupied
  await Table.findByIdAndUpdate(tableId, { status: "occupied" });

  const populated = await order.populate("tableId", "tableNumber slug");
  return res.status(201).json({ message: "Tạo đơn hàng thành công", order: populated });
});


export const updateOrderStatus = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { orderStatus } = req.body;

  const validStatuses = ["pending", "confirmed", "preparing", "completed", "cancelled"];
  if (!validStatuses.includes(orderStatus)) {
    return res.status(400).json({ message: "Trạng thái đơn hàng không hợp lệ" });
  }

  const order = await Order.findById(id);
  if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });

  if (order.orderStatus === "completed" || order.orderStatus === "cancelled") {
    return res.status(400).json({ message: "Không thể thay đổi đơn hàng đã hoàn thành hoặc đã hủy" });
  }

  // ✅ update status
  order.orderStatus = orderStatus;

  // ✅ update soldQuantity
  if (orderStatus === "completed") {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { soldQuantity: item.quantity },
      });
    }
  }

  await order.save();

  const io = getIO();

  io.to("kitchen").emit("order_updated", order);

  // gửi cho bàn
  io.to(`table_${order.tableId}`).emit("order_status_update", {
    orderId: order._id,
    orderStatus: order.orderStatus,
  });

  return res.json({
    message: "Cập nhật trạng thái thành công",
    order
  });
});


export const updatePaymentStatus = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { paymentStatus, paymentMethod } = req.body;

  const validStatuses = ["unpaid", "paid", "failed"];
  if (!validStatuses.includes(paymentStatus)) {
    return res.status(400).json({ message: "Trạng thái thanh toán không hợp lệ" });
  }

  const order = await Order.findById(id);
  if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });

  order.paymentStatus = paymentStatus;
  if (paymentMethod) order.paymentMethod = paymentMethod;
  await order.save();

  if (paymentStatus === "paid" && order.sessionId) {
    await Order.updateMany(
      { tableId: order.tableId, sessionId: order.sessionId, paymentStatus: { $ne: "paid" } },
      { paymentStatus: "paid", paymentMethod: paymentMethod || order.paymentMethod }
    );
  }

  const io = getIO();
  io.to(`table_${order.tableId}`).emit("payment_status_update", {
    orderId: order._id,
    paymentStatus: order.paymentStatus,
  });
  io.to("kitchen").emit("session_paid", { tableId: order.tableId });

  const populated = await order.populate("tableId", "tableNumber slug");
  return res.json({ message: "Cập nhật thanh toán thành công", order: populated });
});



export const deleteOrder = TryCatch(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id);
  if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });

  if (!["pending", "cancelled"].includes(order.orderStatus)) {
    return res.status(400).json({
      message: "Chỉ có thể xóa đơn hàng đang chờ hoặc đã hủy",
    });
  }

  await order.deleteOne();
  return res.json({ message: "Xóa đơn hàng thành công" });
});