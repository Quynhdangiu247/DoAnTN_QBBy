import { create } from "zustand";
import { persist } from "zustand/middleware";
import { loginService, logoutService } from "../components/services/auth.services";

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      loginAction: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const data = await loginService(email, password);
          set({
            user: data.user,
            accessToken: data.accessToken,
            isAuthenticated: true,
            loading: false,
          });
          return { success: true };
        } catch (error) {
          const message =
            error.response?.data?.message || "Đăng nhập thất bại";
          set({ loading: false, error: message });
          return { success: false, message };
        }
      },

      logoutAction: async () => {
        try {
          await logoutService();
        } catch {
          // Dù API lỗi vẫn xoá state
        } finally {
          set({ user: null, accessToken: null, isAuthenticated: false, error: null });
        }
      },

      setAccessToken: (token) => set({ accessToken: token }),

      getAccessToken: () => get().accessToken,
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
