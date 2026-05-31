import crypto from "crypto";
import axios from "axios";
import Order from "../../model/order.model.js";
import { TryCatch } from "../../helpers/tryCatch.js";
import { getIO } from "../../config/socket.js";

export const createMoMoPayment = TryCatch(async (req, res) => {
  const { orderId, tableSlug } = req.body;

  const order = await Order.findById(orderId).populate("tableId", "tableNumber slug");
  if (!order) return res.status(404).json({ message: "Đơn hàng không tồn tại" });
  if (order.paymentStatus === "paid") {
    return res.status(400).json({ message: "Đơn hàng đã thanh toán" });
  }

  const unpaidOrders = await Order.find({
    tableId: order.tableId._id,
    sessionId: order.sessionId,
    paymentStatus: { $ne: "paid" },
  });

  if (unpaidOrders.length === 0) {
    return res.status(400).json({ message: "Không có đơn hàng cần thanh toán" });
  }

  const totalAmount = unpaidOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  const partnerCode = process.env.MOMO_PARTNER_CODE;
  const accessKey = process.env.MOMO_ACCESS_KEY;
  const secretKey = process.env.MOMO_SECRET_KEY;
  const redirectUrl = process.env.MOMO_REDIRECT_URL;
  const ipnUrl = process.env.MOMO_IPN_URL;
  const requestId = `${orderId}_${Date.now()}`;
  const orderInfo = `Thanh toan ban ${order.tableId?.tableNumber || "?"}`;
  const amount = totalAmount;
  const slug = tableSlug || order.tableId?.slug || "";
  const extraData = Buffer.from(JSON.stringify({ slug })).toString("base64");

  const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${requestId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=payWithMethod`;

  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(rawSignature)
    .digest("hex");

  const momoPayload = {
    partnerCode,
    requestId,
    amount,
    orderId: requestId,
    orderInfo,
    redirectUrl,
    ipnUrl,
    requestType: "payWithMethod",
    extraData,
    lang: "vi",
    signature,
  };

  const momoRes = await axios.post(
    process.env.MOMO_API_ENDPOINT,
    momoPayload
  );

  if (momoRes.data.resultCode !== 0) {
    return res.status(400).json({
      message: "Tạo thanh toán MoMo thất bại",
      detail: momoRes.data.message,
    });
  }

  order.momoRequestId = requestId;
  await order.save();

  return res.json({
    message: "Tạo thanh toán thành công",
    payUrl: momoRes.data.payUrl,
    qrCodeUrl: momoRes.data.qrCodeUrl,
  });
});

export const momoReturn = TryCatch(async (req, res) => {
  const { orderId, resultCode } = req.body;

  if (!orderId) {
    return res.status(400).json({ message: "Thiếu orderId" });
  }

  const order = await Order.findOne({ momoRequestId: orderId })
    .populate("tableId", "slug tableNumber");

  if (!order) {
    return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
  }

  const tableSlug = order.tableId?.slug || "";

  if (order.paymentStatus === "paid") {
    return res.json({ success: true, paymentStatus: "paid", tableSlug });
  }

  if (Number(resultCode) === 0) {
    order.paymentStatus = "paid";
    order.paymentMethod = "momo";
    if (req.body.transId) order.momoTransId = String(req.body.transId);
    await order.save();

    if (order.sessionId) {
      await Order.updateMany(
        { tableId: order.tableId._id, sessionId: order.sessionId, paymentStatus: { $ne: "paid" } },
        { paymentStatus: "paid", paymentMethod: "momo" }
      );
    }

    const io = getIO();
    io.to(`table_${order.tableId._id}`).emit("payment_status_update", {
      orderId: order._id,
      paymentStatus: "paid",
    });
    io.to("kitchen").emit("session_paid", { tableId: order.tableId._id });

    return res.json({ success: true, paymentStatus: "paid", tableSlug });
  }

  if (order.paymentStatus !== "failed") {
    order.paymentStatus = "failed";
    await order.save();
  }

  return res.json({ success: false, paymentStatus: "failed", tableSlug });
});

export const momoIPN = TryCatch(async (req, res) => {
  const { resultCode, orderId, signature, amount } = req.body;

  // Verify chữ ký từ MoMo
  const accessKey = process.env.MOMO_ACCESS_KEY;
  const secretKey = process.env.MOMO_SECRET_KEY;

  const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${req.body.extraData}&message=${req.body.message}&orderId=${orderId}&orderInfo=${req.body.orderInfo}&orderType=${req.body.orderType}&partnerCode=${req.body.partnerCode}&payType=${req.body.payType}&requestId=${req.body.requestId}&responseTime=${req.body.responseTime}&resultCode=${resultCode}&transId=${req.body.transId}`;

  const checkSignature = crypto
    .createHmac("sha256", secretKey)
    .update(rawSignature)
    .digest("hex");

  if (checkSignature !== signature) {
    return res.status(400).json({ message: "Chữ ký không hợp lệ" });
  }

  // Tìm order theo momoRequestId
  const order = await Order.findOne({ momoRequestId: orderId });
  if (!order) return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

  if (resultCode === 0) {
    order.paymentStatus = "paid";
    order.paymentMethod = "momo";
    order.momoTransId = String(req.body.transId);
    await order.save();

    if (order.sessionId) {
      await Order.updateMany(
        { tableId: order.tableId, sessionId: order.sessionId, paymentStatus: { $ne: "paid" } },
        { paymentStatus: "paid", paymentMethod: "momo" }
      );
    }
  } else {
    order.paymentStatus = "failed";
    await order.save();
  }

  const io = getIO();
  io.to(`table_${order.tableId}`).emit("payment_status_update", {
    orderId: order._id,
    paymentStatus: order.paymentStatus,
  });
  if (order.paymentStatus === "paid") {
    io.to("kitchen").emit("session_paid", { tableId: order.tableId });
  }

  return res.status(200).json({ message: "OK" });
});