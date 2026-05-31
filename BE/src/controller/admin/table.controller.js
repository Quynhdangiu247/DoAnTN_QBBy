import crypto from "crypto";
import { TryCatch } from "../../helpers/tryCatch.js";
import Table from "../../model/table.model.js";
import QRCode from "qrcode";
import { getIO } from "../../config/socket.js";

const generateQR = (slug) => {
  const menuUrl = `${process.env.CLIENT_URL}/menu/${slug}`;
  return QRCode.toDataURL(menuUrl, {
    width: 600,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#000000", light: "#FFFFFF" },
  });
};

// ─── GET ALL ─────────────────────────────────────────────────────────────────

export const getAllTables = TryCatch(async (req, res) => {
  const tables = await Table.find({}).sort({ tableNumber: 1 });
  return res.json({ message: "Lấy tất cả bàn thành công", tables });
});

// ─── GET BY ID ───────────────────────────────────────────────────────────────

export const getTableById = TryCatch(async (req, res) => {
  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });
  return res.json({ message: "Lấy bàn thành công", table });
});

// ─── CREATE TABLE + QR ───────────────────────────────────────────────────────

export const createTable = TryCatch(async (req, res) => {
  const { tableNumber, capacity } = req.body;

  if (!tableNumber?.trim()) {
    return res.status(400).json({ message: "Vui lòng nhập số bàn" });
  }

  const slug = tableNumber.toLowerCase().trim().replace(/\s+/g, "-");

  const existing = await Table.findOne({ slug });
  if (existing) {
    return res.status(400).json({ message: `Bàn "${tableNumber}" đã tồn tại` });
  }

  const qrCodeUrl = await generateQR(slug);

  const table = await Table.create({
    tableNumber: tableNumber.trim(),
    slug,
    capacity: capacity || 4,
    qrCodeUrl,
  });

  return res.status(201).json({ message: "Tạo bàn và QR thành công", table });
});

// ─── DELETE TABLE (xóa bàn = xóa luôn QR) ───────────────────────────────────

export const deleteTable = TryCatch(async (req, res) => {
  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });
  await table.deleteOne();
  return res.json({ message: "Xóa bàn thành công" });
});

// ─── CHANGE STATUS ────────────────────────────────────────────────────────────

export const changeTableStatus = TryCatch(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ["available", "occupied", "reserved"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: "Trạng thái không hợp lệ" });
  }

  const update = { status };
  if (status === "available") {
    update.currentSessionId = crypto.randomUUID();
  }

  const table = await Table.findByIdAndUpdate(id, update, { new: true });
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });

  if (status === "available") {
    const io = getIO();
    io.to(`table_${id}`).emit("table_reset", { tableId: id });
    io.to("kitchen").emit("table_reset", { tableId: id });
  }

  const msgMap = { available: "Trống", occupied: "Đang phục vụ", reserved: "Đã đặt trước" };
  return res.json({ message: `Bàn chuyển sang: ${msgMap[status]}`, table });
});

// ─── TOGGLE ACTIVE ────────────────────────────────────────────────────────────

export const toggleActiveTable = TryCatch(async (req, res) => {
  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });
  table.isActive = !table.isActive;
  await table.save();
  return res.json({
    message: table.isActive ? "Đã kích hoạt bàn" : "Đã vô hiệu hóa bàn",
    table,
  });
});

// ─── GET QR ĐỂ IN ────────────────────────────────────────────────────────────

export const getTableQR = TryCatch(async (req, res) => {
  const { id } = req.params;
  const table = await Table.findById(id);
  if (!table) return res.status(404).json({ message: "Bàn không tồn tại" });

  // Nếu bàn chưa có QR (dữ liệu cũ) → tạo và lưu lại
  if (!table.qrCodeUrl) {
    table.qrCodeUrl = await generateQR(table.slug);
    await table.save();
  }

  return res.json({
    message: "Lấy QR thành công",
    tableNumber: table.tableNumber,
    slug: table.slug,
    menuUrl: `${process.env.CLIENT_URL}/menu/${table.slug}`,
    qrCodeUrl: table.qrCodeUrl,
  });
});
