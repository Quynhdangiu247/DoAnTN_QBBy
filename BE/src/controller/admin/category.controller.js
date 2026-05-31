import Category from "../../model/category.model.js"
import { TryCatch } from "../../helpers/tryCatch.js"

export const getAllCategories = TryCatch(async ( req, res) => {
  const categories = await Category.find({}).sort({ createdAt: -1 });
  return res.json({
    message: "Lấy tất cả danh mục thành công",
    categories,
  })
})

export const createCategory = TryCatch(async (req, res) => {
  console.log("Dữ liệu nhận lên là", req.body)
  if(!req.body ){
    return res.json({
      message: "Không được để trống dữ liệu"
    })
  }
  const {
    name,
    description,
    isActive
  } = req.body;

  const newCategory = new Category({
    name,
    description,
    isActive
  })
  await newCategory.save();
  return res.json({
    message: "Tao đã tạo mới category",
    category: newCategory
  })


})

export const getCategoryById = TryCatch(async (req, res) => {
  const id = req.params.id;
  console.log("Đã lấy ra id", id);
  const category = await Category.findById(id);
  console.log("Đã lấy ra category theo id", category);
  return res.json({
    message: "Tao đã lấy ra category theo id",
    category
  })

})

export const deleteCategoryById = TryCatch(async (req, res) => {
  const id = req.params.id;
  await Category.findByIdAndDelete(id);
  console.log("Đã xóa category theo id", id);
  return res.json({
    message: "Tao đã xóa category theo id",
  })
})

export const updateCategoryById = TryCatch(async (req, res) => {
  const id = req.params.id;
  const {name, description, isActive} = req.body;
  const updateCategory = await Category.findByIdAndUpdate(id, {
    name, description, isActive
  }, {new: true})

  return res.json({
    message: "Cập nhật danh mục thành công"
  })

})

export const changeStatusCategory = TryCatch(async (req, res) => {
  const id = req.params.id;
  const category = await Category.findById(id);
  category.isActive = !category.isActive ? true : false;
  await category.save();
  return res.json({
    message: category.isActive ? "Danh mục đã kích hoạt" : "Danh mục đã ngừng hoạt động",
    category
  })
})