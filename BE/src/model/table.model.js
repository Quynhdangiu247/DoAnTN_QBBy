import mongoose from "mongoose";
import crypto from "crypto";

const TableSchema = new mongoose.Schema(
  {
    tableNumber: {
      type: String,
      required: true,
      unique: true, // Ví dụ: "B01", "B02"
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["available", "occupied", "reserved"],
      default: "available",
    },

    capacity: {
      type: Number,
      default: 4,
    },

    // URL dẫn đến trang Menu của bàn này
    qrCodeUrl: {
      type: String,
    },
    currentSessionId: {
      type: String,
      default: () => crypto.randomUUID(),
    },

    isActive: {
      type: Boolean,
      default: true,
    }
  },
  {
    timestamps: true,
  }
);

const Table = mongoose.model("Table", TableSchema);
export default Table;