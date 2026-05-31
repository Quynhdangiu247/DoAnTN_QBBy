import { Form, Input, Button, Alert } from "antd";
import { Coffee, User, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../stores/useAuthStore";
import "./login.css";

function Login() {
  const navigate = useNavigate();
  const { loginAction, loading, error } = useAuthStore();

  const onFinish = async (values) => {
    const result = await loginAction(values.email, values.password);
    if (result.success) {
      const role = useAuthStore.getState().user?.role;
      navigate(role === "staff" ? "/kiosk" : "/");
    }
  };

  return (
    <>
      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-icon">
              <Coffee size={32} strokeWidth={2.2} />
            </div>
            <h1 className="login-title">Trà sữa Quỳnh CMS</h1>
            <p className="login-subtitle">Hệ thống quản lý quán trà sữa</p>
          </div>

          <div className="login-body">
            {error && (
              <Alert
                title={error}
                type="error"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}

            <Form layout="vertical" size="large" onFinish={onFinish}>
              <Form.Item
                name="email"
                rules={[{ required: true, message: "Vui lòng nhập email" }]}
              >
                <Input
                  prefix={<User size={18} className="input-icon" />}
                  placeholder="Email"
                  className="input"
                />
              </Form.Item>

              <Form.Item
                name="password"
                rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
              >
                <Input.Password
                  prefix={<Lock size={18} className="input-icon" />}
                  placeholder="Mật khẩu"
                  className="input"
                />
              </Form.Item>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  className="login-button"
                  loading={loading}
                >
                  Đăng nhập
                </Button>
              </Form.Item>
            </Form>
          </div>
          <div className="login-footer">
            &copy; 2026 Trà sữa Quỳnh. All rights reserved.
          </div>
        </div>
      </div>
    </>
  );
}
export default Login;
