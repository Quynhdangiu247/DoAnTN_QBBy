import axiosInstance from "../../lib/axiosInstance";

export const getAllProducts = async () => {
  const response = await axiosInstance.get("/product");
  return response.data;
};

export const getProductById = async (id) => {
  const response = await axiosInstance.get(`/product/${id}`);
  return response.data;
};

export const createProduct = async (data) => {
  const response = await axiosInstance.post("/product/create", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export const updateProduct = async (id, data) => {
  const response = await axiosInstance.patch(`/product/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}

export const deleteProduct = async (id) => {
  const response = await axiosInstance.delete(`/product/${id}`);
  return response.data;
}

export const changeProductStatus = async (id, status) => {
  const response = await axiosInstance.patch(`/product/${id}/changeStatus`, { status });
  return response.data;
}

export const changeProductFeatured = async (id, isFeatured) => {
  const response = await axiosInstance.patch(`/product/${id}/changeFeatured`, { isFeatured });
  return response.data;
}