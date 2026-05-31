import {
  TryCatch
} from "../../helpers/tryCatch.js";
import Table from "../../model/table.model.js";

export const getTableBySlug = TryCatch(async (req, res) => {
  const slug = req.params.slug;
  const table = await Table.findOne({
    slug,
    isActive: true
  });
  if (!table) return res.status(404).json({
    message: "Bàn không tồn tại"
  });
  return res.json({
    message: "Lấy bàn thành công",
    table
  });
})