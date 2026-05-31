import { App } from "antd";

/**
 * Hook toast tái sử dụng, hiển thị notification góc phải màn hình.
 * Yêu cầu component cha phải được bọc trong <AntdAppProvider> (antd App).
 *
 * @example
 * const toast = useToast();
 * toast.success("Thành công!", "Mô tả thêm...");
 * toast.error("Lỗi rồi!");
 */
export function useToast() {
  const { notification } = App.useApp();

  return {
    success: (title, description) =>
      notification.success({
        title,
        description,
        placement: "topRight",
        duration: 3,
      }),

    error: (title, description) =>
      notification.error({
        title,
        description,
        placement: "topRight",
        duration: 4,
      }),

    warning: (title, description) =>
      notification.warning({
        title,
        description,
        placement: "topRight",
        duration: 3,
      }),

    info: (title, description) =>
      notification.info({
        title,
        description,
        placement: "topRight",
        duration: 3,
      }),
  };
}
