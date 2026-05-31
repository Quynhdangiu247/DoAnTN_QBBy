import axiosInstance from "../../lib/axiosInstance";

export const getAllTables = async () => {
  const response = await axiosInstance.get("/table");
  return response.data;
};

export const createTable = async (data) => {
  const response = await axiosInstance.post("/table/create", data);
  return response.data;
};

export const deleteTable = async (id) => {
  const response = await axiosInstance.delete(`/table/${id}`);
  return response.data;
};

export const changeTableStatus = async (id, status) => {
  const response = await axiosInstance.patch(`/table/${id}/change-status`, { status });
  return response.data;
};

export const toggleActiveTable = async (id) => {
  const response = await axiosInstance.patch(`/table/${id}/toggle-active`);
  return response.data;
};

export const getTableQR = async (id) => {
  const response = await axiosInstance.get(`/table/${id}/qr`);
  return response.data;
};
