import { useEffect, useState, useCallback, useRef } from "react";
import {
  Layout,
  Card,
  Row,
  Col,
  Tag,
  Badge,
  Typography,
  Space,
  Button,
  Modal,
  Divider,
  Empty,
  Spin,
  App,
  Popconfirm,
} from "antd";
import {
  ReloadOutlined,
  CoffeeOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  DollarOutlined,
  LogoutOutlined,
  SyncOutlined,
  WalletOutlined,
} from "@ant-design/icons";
import { io as socketIO } from "socket.io-client";
import { useNavigate } from "react-router-dom";
import { getAllTables, changeTableStatus } from "../../components/services/table.services";
import {
  getAllOrders,
  updatePaymentStatus,
} from "../../components/services/order.services";
import useAuthStore from "../../stores/useAuthStore";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000";

const TABLE_STATUS = {
  available: { color: "#52c41a", label: "Trống", bg: "#f6ffed" },
  occupied: { color: "#1677ff", label: "Đang phục vụ", bg: "#e6f4ff" },
  reserved: { color: "#faad14", label: "Đã đặt trước", bg: "#fffbe6" },
};

const ORDER_STATUS_TAG = {
  pending: { color: "orange", label: "Chờ xác nhận" },
  confirmed: { color: "cyan", label: "Đã xác nhận" },
  preparing: { color: "blue", label: "Đang chế biến" },
  completed: { color: "green", label: "Hoàn thành" },
  cancelled: { color: "red", label: "Đã hủy" },
};

const PAYMENT_TAG = {
  unpaid: { color: "orange", label: "Chưa thanh toán" },
  paid: { color: "green", label: "Đã thanh toán" },
  failed: { color: "red", label: "Thất bại" },
};

const PAYMENT_METHOD_TAG = {
  cash: { color: "#52c41a", label: "Tiền mặt", icon: <DollarOutlined /> },
  momo: { color: "#a50064", label: "MoMo", icon: <WalletOutlined /> },
  vnpay: { color: "#0066b3", label: "VNPay", icon: <WalletOutlined /> },
};

function Kiosk() {
  const { notification } = App.useApp();
  const navigate = useNavigate();
  const logoutAction = useAuthStore((s) => s.logoutAction);

  const [tables, setTables] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTable, setSelectedTable] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const socketRef = useRef(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tablesRes, ordersRes] = await Promise.all([
        getAllTables(),
        getAllOrders(),
      ]);
      setTables(tablesRes.tables || []);
      setOrders(ordersRes.orders || []);
    } catch {
      notification.error({ message: "Lỗi tải dữ liệu" });
    } finally {
      setLoading(false);
    }
  }, [notification]);

  useEffect(() => {
    fetchData();

    const socket = socketIO(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_kitchen");
    });

    socket.on("new_order", (order) => {
      setOrders((prev) => [order, ...prev]);
      setTables((prev) =>
        prev.map((t) => {
          const tid = order.tableId?._id || order.tableId;
          return t._id === tid ? { ...t, status: "occupied" } : t;
        })
      );
      notification.info({
        message: `Đơn mới — Bàn ${order.tableId?.tableNumber ?? "?"}`,
        description: `${order.items?.length ?? 0} món · ${order.totalAmount?.toLocaleString("vi-VN")}đ`,
        placement: "topRight",
        duration: 4,
      });
    });

    socket.on("order_updated", (updated) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
    });

    socket.on("session_paid", () => {
      fetchData();
    });

    socket.on("table_reset", ({ tableId }) => {
      setTables((prev) =>
        prev.map((t) => (t._id === tableId ? { ...t, status: "available" } : t))
      );
    });

    socket.on("payment_status_update", ({ orderId, paymentStatus }) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, paymentStatus } : o))
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchData, notification]);

  const getTableOrders = useCallback(
    (tableId) =>
      orders
        .filter((o) => {
          const tid = o.tableId?._id || o.tableId;
          return tid === tableId;
        })
        .filter((o) => o.orderStatus !== "cancelled")
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [orders]
  );

  const handleOpenTable = (table) => {
    setSelectedTable(table);
    setModalOpen(true);
  };

  const handlePayment = async (orderId, method) => {
    setActionLoading(true);
    try {
      await updatePaymentStatus(orderId, "paid", method);
      await fetchData();
      notification.success({ message: "Thanh toán thành công" });
    } catch (err) {
      notification.error({
        message: err.response?.data?.message || "Thanh toán thất bại",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleResetTable = async (tableId) => {
    setActionLoading(true);
    try {
      await changeTableStatus(tableId, "available");
      await fetchData();
      setModalOpen(false);
      setSelectedTable(null);
      notification.success({ message: "Đã reset bàn — sẵn sàng khách mới" });
    } catch {
      notification.error({ message: "Reset thất bại" });
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutAction();
    navigate("/login");
  };

  const tableOrders = selectedTable ? getTableOrders(selectedTable._id) : [];
  const tableUnpaidTotal = tableOrders
    .filter((o) => o.paymentStatus !== "paid")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const allPaid = tableOrders.length > 0 && tableUnpaidTotal === 0;

  if (loading && tables.length === 0) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Layout style={{ minHeight: "100vh", backgroundColor: "#f0f2f5" }}>
      <Header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#fff",
          padding: "0 24px",
          boxShadow: "0 1px 4px rgba(0,21,41,0.08)",
          height: 56,
        }}
      >
        <Space>
          <CoffeeOutlined style={{ fontSize: 22, color: "#1677ff" }} />
          <Title level={4} style={{ margin: 0 }}>
            THU NGÂN — QUẢN LÝ BÀN
          </Title>
        </Space>
        <Space>
          <Badge
            status={socketRef.current?.connected ? "success" : "error"}
            text={
              <Text type="secondary" style={{ fontSize: 13 }}>
                {socketRef.current?.connected ? "Realtime" : "Mất kết nối"}
              </Text>
            }
          />
          <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
            Tải lại
          </Button>
          <Button
            icon={<SyncOutlined />}
            onClick={() => navigate("/kiosk/process-order")}
          >
            Bếp
          </Button>
          <Button icon={<LogoutOutlined />} danger onClick={handleLogout}>
            Đăng xuất
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: 24 }}>
        <div style={{ marginBottom: 16 }}>
          <Space size="large">
            {Object.entries(TABLE_STATUS).map(([key, val]) => (
              <Badge key={key} color={val.color} text={val.label} />
            ))}
            <Text type="secondary">
              Tổng: {tables.length} bàn •{" "}
              {tables.filter((t) => t.status === "occupied").length} đang phục vụ
            </Text>
          </Space>
        </div>

        <Row gutter={[16, 16]}>
          {tables
            .filter((t) => t.isActive)
            .map((table) => {
              const cfg = TABLE_STATUS[table.status] || TABLE_STATUS.available;
              const tOrders = getTableOrders(table._id);
              const activeCount = tOrders.filter(
                (o) => o.orderStatus !== "completed"
              ).length;
              const unpaidCount = tOrders.filter(
                (o) => o.paymentStatus !== "paid"
              ).length;

              return (
                <Col key={table._id} xs={12} sm={8} md={6} lg={4}>
                  <Card
                    hoverable
                    onClick={() => handleOpenTable(table)}
                    style={{
                      borderRadius: 12,
                      border: `2px solid ${cfg.color}`,
                      backgroundColor: cfg.bg,
                      textAlign: "center",
                      cursor: "pointer",
                    }}
                    styles={{ body: { padding: 16 } }}
                  >
                    <Title level={3} style={{ margin: 0, color: cfg.color }}>
                      {table.tableNumber}
                    </Title>
                    <Tag
                      color={cfg.color}
                      style={{ marginTop: 8, fontSize: 12 }}
                    >
                      {cfg.label}
                    </Tag>
                    {activeCount > 0 && (
                      <div style={{ marginTop: 8 }}>
                        <Badge
                          count={`${activeCount} đơn`}
                          color={cfg.color}
                          style={{ fontSize: 11 }}
                        />
                      </div>
                    )}
                    {unpaidCount > 0 && (
                      <div style={{ marginTop: 4 }}>
                        <Text type="danger" style={{ fontSize: 11 }}>
                          {unpaidCount} chưa thanh toán
                        </Text>
                      </div>
                    )}
                  </Card>
                </Col>
              );
            })}
        </Row>
      </Content>

      {/* Table Detail Modal */}
      <Modal
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setSelectedTable(null);
        }}
        title={
          <Space>
            <CoffeeOutlined />
            <span>
              Bàn {selectedTable?.tableNumber} —{" "}
              <Tag color={TABLE_STATUS[selectedTable?.status]?.color}>
                {TABLE_STATUS[selectedTable?.status]?.label}
              </Tag>
            </span>
          </Space>
        }
        footer={null}
        width={640}
        styles={{ body: { maxHeight: "70vh", overflowY: "auto" } }}
      >
        {tableOrders.length === 0 ? (
          <Empty description="Chưa có đơn hàng" />
        ) : (
          <>
            {tableOrders.map((order) => {
              const osCfg = ORDER_STATUS_TAG[order.orderStatus];
              const pmCfg = PAYMENT_TAG[order.paymentStatus];
              const methodCfg = PAYMENT_METHOD_TAG[order.paymentMethod];
              const isPaid = order.paymentStatus === "paid";

              return (
                <Card
                  key={order._id}
                  size="small"
                  style={{
                    marginBottom: 12,
                    borderRadius: 10,
                    borderLeft: `5px solid ${isPaid ? "#52c41a" : "#faad14"}`,
                    background: isPaid ? "#f6ffed" : "#fff",
                  }}
                >
                  {/* Order header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <Space size={4} wrap>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        #{order._id.slice(-6).toUpperCase()}
                      </Text>
                      <Tag color={osCfg?.color}>{osCfg?.label}</Tag>
                      <Tag color={pmCfg?.color}>{pmCfg?.label}</Tag>
                      {isPaid && methodCfg && (
                        <Tag
                          icon={methodCfg.icon}
                          color={methodCfg.color}
                          style={{ fontWeight: 600 }}
                        >
                          {" "}{methodCfg.label}
                        </Tag>
                      )}
                    </Space>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {new Date(order.createdAt).toLocaleTimeString("vi-VN")}
                    </Text>
                  </div>

                  {/* Items */}
                  {order.items?.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        padding: "3px 0",
                      }}
                    >
                      <Text style={{ fontSize: 13 }}>
                        <Text strong>x{item.quantity}</Text> {item.name}{" "}
                        <Text type="secondary">({item.size})</Text>
                        {item.toppings?.length > 0 && (
                          <Text type="secondary" style={{ fontSize: 11 }}>
                            {" "}+ {item.toppings.map((t) => t.name).join(", ")}
                          </Text>
                        )}
                      </Text>
                      <Text style={{ fontSize: 13 }}>
                        {item.totalPrice?.toLocaleString("vi-VN")}đ
                      </Text>
                    </div>
                  ))}

                  {order.note && (
                    <div
                      style={{
                        marginTop: 6,
                        padding: "4px 8px",
                        backgroundColor: "#fff7e6",
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    >
                      <ExclamationCircleOutlined style={{ color: "#faad14" }} />{" "}
                      {order.note}
                    </div>
                  )}

                  <Divider style={{ margin: "8px 0" }} />

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <Text strong style={{ fontSize: 14 }}>
                      {order.totalAmount?.toLocaleString("vi-VN")}đ
                    </Text>
                  </div>
                </Card>
              );
            })}

            {/* Payment section */}
            {tableUnpaidTotal > 0 && (
              <>
                <Divider />
                <div
                  style={{
                    background: "#fff1f0",
                    borderRadius: 12,
                    padding: 16,
                    border: "1px solid #ffccc7",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 12,
                    }}
                  >
                    <Text strong style={{ fontSize: 16 }}>Tổng chưa thanh toán</Text>
                    <Title level={4} style={{ margin: 0, color: "#f5222d" }}>
                      {tableUnpaidTotal.toLocaleString("vi-VN")}đ
                    </Title>
                  </div>
                  <Space style={{ width: "100%" }}>
                    <Popconfirm
                      title="Xác nhận đã nhận tiền mặt?"
                      onConfirm={() =>
                        handlePayment(tableOrders[0]._id, "cash")
                      }
                    >
                      <Button
                        type="primary"
                        icon={<DollarOutlined />}
                        loading={actionLoading}
                        size="large"
                        style={{
                          backgroundColor: "#52c41a",
                          borderColor: "#52c41a",
                        }}
                      >
                        Tiền mặt
                      </Button>
                    </Popconfirm>
                    <Popconfirm
                      title="Xác nhận đã nhận chuyển khoản MoMo?"
                      onConfirm={() =>
                        handlePayment(tableOrders[0]._id, "momo")
                      }
                    >
                      <Button
                        type="primary"
                        icon={<WalletOutlined />}
                        loading={actionLoading}
                        size="large"
                        style={{
                          backgroundColor: "#a50064",
                          borderColor: "#a50064",
                        }}
                      >
                        MoMo
                      </Button>
                    </Popconfirm>
                  </Space>
                </div>
              </>
            )}

            {/* All paid notice */}
            {allPaid && (
              <div
                style={{
                  background: "#f6ffed",
                  borderRadius: 12,
                  padding: 16,
                  border: "1px solid #b7eb8f",
                  textAlign: "center",
                  marginTop: 12,
                }}
              >
                <CheckCircleOutlined style={{ fontSize: 24, color: "#52c41a" }} />
                <Title level={5} style={{ margin: "8px 0 0", color: "#52c41a" }}>
                  Tất cả đơn đã thanh toán
                </Title>
              </div>
            )}

            {/* Reset table — always visible when occupied */}
            {selectedTable?.status === "occupied" && (
              <>
                <Divider />
                <Popconfirm
                  title="Khách đã rời? Reset bàn về trống?"
                  onConfirm={() => handleResetTable(selectedTable._id)}
                >
                  <Button
                    block
                    size="large"
                    icon={<ReloadOutlined />}
                    loading={actionLoading}
                    type={allPaid ? "primary" : "default"}
                  >
                    Reset bàn — Sẵn sàng khách mới
                  </Button>
                </Popconfirm>
              </>
            )}
          </>
        )}
      </Modal>
    </Layout>
  );
}

export default Kiosk;
