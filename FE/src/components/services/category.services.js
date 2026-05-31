import axiosInstance from "../../lib/axiosInstance";

export const getAllCategories = async () => {
  const response = await axiosInstance.get("/category");
  return response.data;
};

export const changeStatusCategory = async (id) => {
  const response = await axiosInstance.patch(`/category/${id}/change-status`);
  return response.data;
};

export const createCategory = async (category) => {
  const response = await axiosInstance.post("/category/create", category);
  return response.data;
}

export const updateCategory = async (id, category) => {
  const response = await axiosInstance.patch(`/category/${id}`, category);
  return response.data;
}
export const deleteCategory = async (id) => {
  const response = await axiosInstance.delete(`/category/${id}`);
  return response.data;
}
export const getCategoryById = async (id) => {
  const response = await axiosInstance.get(`/category/${id}`);
  return response.data;
}
