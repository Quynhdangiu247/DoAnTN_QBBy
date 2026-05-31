import axiosInstance from "../../lib/axiosInstance";

export const getAllToppings = async () => {
  const response = await axiosInstance.get("/topping");
  return response.data;
};

export const getToppingById = async (id) => {
  const response = await axiosInstance.get(`/topping/${id}`);
  return response.data;
};

// name, price bắt buộc; image (File) bắt buộc khi tạo mới
export const createTopping = async (formData) => {
  const response = await axiosInstance.post("/topping/create", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// image (File) không bắt buộc khi cập nhật
export const updateTopping = async (id, formData) => {
  const response = await axiosInstance.patch(`/topping/${id}`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const deleteTopping = async (id) => {
  const response = await axiosInstance.delete(`/topping/${id}`);
  return response.data;
};

export const changeStockTopping = async (id) => {
  const response = await axiosInstance.patch(`/topping/${id}/out-of-stock`);
  return response.data;
};
