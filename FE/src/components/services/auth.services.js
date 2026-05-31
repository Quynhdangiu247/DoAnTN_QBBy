import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

// Dùng axios thuần (không có interceptor) để tránh vòng lặp khi refresh token
export const loginService = async (email, password) => {
  const response = await axios.post(
    `${BASE_URL}/auth/login`,
    { email, password },
    { withCredentials: true }
  );
  return response.data;
};

export const logoutService = async () => {
  const response = await axios.get(`${BASE_URL}/auth/logout`, {
    withCredentials: true,
  });
  return response.data;
};

export const refreshTokenService = async () => {
  const response = await axios.post(
    `${BASE_URL}/auth/refresh-token`,
    {},
    { withCredentials: true }
  );
  return response.data;
};