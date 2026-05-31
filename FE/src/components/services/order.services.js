import axiosInstance from "../../lib/axiosInstance";

export const getAllOrders = async () => {
  const res = await axiosInstance.get("/order");
  return res.data;
};

export const updateOrderStatus = async (orderId, orderStatus) => {
  const res = await axiosInstance.patch(`/order/${orderId}/order-status`, {
    orderStatus,
  });
  return res.data;
};

export const updatePaymentStatus = async (orderId, paymentStatus, paymentMethod) => {
  const body = { paymentStatus };
  if (paymentMethod) body.paymentMethod = paymentMethod;
  const res = await axiosInstance.patch(`/order/${orderId}/payment-status`, body);
  return res.data;
};
