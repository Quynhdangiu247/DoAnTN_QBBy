import React, { useState } from "react";
import {
  UserOutlined,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  LogoutOutlined,
  ShoppingCartOutlined,
  AppstoreOutlined,
  PlusCircleOutlined,
  TableOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import { Layout, Menu, Button, Modal } from "antd";
import { Link, Outlet, useNavigate } from "react-router-dom";
import useAuthStore from "../stores/useAuthStore";

const { Header, Content, Footer, Sider } = Layout;

function LayoutDefault() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const { user, logoutAction } = useAuthStore();

  const handleLogout = () => {
    Modal.confirm({
      title: "Xác nhận đăng xuất",
      content: "Bạn có chắc chắn muốn đăng xuất không?",
      okText: "Đăng xuất",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        await logoutAction();
        navigate("/login");
      },
    });
  };

  return (
    <>
      {/* Khối CSS Thuần giúp dễ dàng tuỳ chỉnh và đồng bộ giao diện */}
      <style>{`
      .admin-layout {
  background: #f5f7fa;
}

        .admin-sider {
          box-shadow: 2px 0 8px 0 rgba(29, 35, 41, 0.05);
          z-index: 10;
        }

        /* Logo góc trên cùng Sider */
        .admin-logo-box {
          height: 32px;
          margin: 16px;
          background: #f5f5f5;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #333;
          font-weight: bold;
          overflow: hidden;
          transition: all 0.3s;
        }

        .admin-inner-layout {
          background: transparent; /* Để lộ ảnh nền của admin-layout */
        }

        .admin-header {
          padding: 0 24px 0 0;
          background: #ffffff;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
          z-index: 9;
        }

        /* Nút Trigger thu phóng Sidebar */
        .header-trigger {
          font-size: 18px;
          width: 64px;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .header-trigger:hover {
          color: #1677ff;
          background: rgba(0, 0, 0, 0.025);
        }

        .admin-content {
          margin: 24px 16px;
          padding: 24px;
          min-height: 90vh;
          background: #ffffff;
          border-radius: 8px;
          box-shadow: 0 1px 2px -2px rgba(0, 0, 0, 0.16), 0 3px 6px 0 rgba(0, 0, 0, 0.12);
          overflow: auto;
        }

        .admin-footer {
          text-align: center;
          color: rgba(0, 0, 0, 0.65);
          font-weight: 500;
        }
          .ant-menu-light .ant-menu-item-selected {
  background-color: #e6f4ff !important;
}
      `}</style>

      <Layout className="admin-layout">
        <Sider
          trigger={null}
          collapsible
          collapsed={collapsed}
          className="admin-sider"
          style={{ background: "#fff" }}
        >
          {/* Logo Box (Tuỳ chọn) */}
          <div className="admin-logo-box">
            {collapsed ? "^-^" : "Quỳnh Xinh"}
          </div>

          <Menu
            theme="light"
            mode="inline"
            defaultSelectedKeys={["products"]}
            items={[
              {
                key: "products",
                icon: <ShoppingCartOutlined />,
                label: <Link to="/products">Sản phẩm</Link>,
              },
              {
                key: "categories",
                icon: <AppstoreOutlined />,
                label: <Link to="/categories">Danh mục</Link>,
              },
              {
                key: "toppings",
                icon: <PlusCircleOutlined />,
                label: <Link to="/toppings">Topping</Link>,
              },
              {
                key: "tables",
                icon: <TableOutlined />,
                label: <Link to="/tables">Bàn</Link>,
              },
              {
                key: "news",
                icon: <FileTextOutlined />,
                label: <Link to="/news">Tin tức</Link>,
              },
            ]}
          />
        </Sider>

        <Layout className="admin-inner-layout">
          <Header className="admin-header">
            {/* Nút Toggle Sidebar */}
            <div
              className="header-trigger"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </div>

            {/* Thông tin user + Đăng xuất */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {user && (
                <span style={{ fontSize: 14, color: "#555" }}>
                  <UserOutlined style={{ marginRight: 6 }} />
                  {user.fullName || user.email}
                </span>
              )}
              <Button
                type="text"
                danger
                icon={<LogoutOutlined />}
                style={{ fontWeight: 500 }}
                onClick={handleLogout}
              >
                Đăng xuất
              </Button>
            </div>
          </Header>

          <Content className="admin-content">
            <Outlet />
          </Content>

          <Footer className="admin-footer">
            CMS Quỳnh ©{new Date().getFullYear()} Created by Quỳnh Xinh
          </Footer>
        </Layout>
      </Layout>
    </>
  );
}

export default LayoutDefault;
