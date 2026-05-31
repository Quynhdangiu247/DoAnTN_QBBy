import { useEffect, useState, useCallback, useRef, useMemo } from "react";
import {
  Layout,
  Space,
  Button,
  Typography,
  Empty,
  Badge,
  Row,
  Col,
  Card,
  Tag,
  Divider,
  App,
  Spin,
  Tooltip,
} from "antd";
import {
  ClockCircleOutlined,
  SyncOutlined,
  CheckCircleOutlined,
  FireOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import { io as socketIO } from "socket.io-client";
import {
  getAllOrders,
  updateOrderStatus as updateOrderStatusAPI,
} from "../../components/services/order.services";
import { useNavigate } from "react-router-dom";

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:3000";

const NEXT_STATUS = {
  pending: "confirmed",
  confirmed: "preparing",
  preparing: "completed",
};

const NEXT_STATUS_LABEL = {
  pending: "Xác nhận đơn",
  confirmed: "Bắt đầu chế biến",
  preparing: "Hoàn thành",
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút`;
  const hours = Math.floor(mins / 60);
  return `${hours}h${mins % 60}p`;
}

function ProcessOrder() {
  const { notification } = App.useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState(new Set());
  const socketRef = useRef(null);
  const timerRef = useRef(null);
  const [, setTick] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    timerRef.current = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(timerRef.current);
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllOrders();
      setOrders(data.orders || []);
    } catch (err) {
      notification.error({
        message: "Lỗi tải đơn hàng",
        description: err.response?.data?.message || "Vui lòng thử lại",
      });
    } finally {
      setLoading(false);
    }
  }, [notification]);

  useEffect(() => {
    fetchOrders();

    const socket = socketIO(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_kitchen");
    });

    socket.on("new_order", (order) => {
      setOrders((prev) => [order, ...prev]);
      notification.info({
        message: `Đơn mới — Bàn ${order.tableId?.tableNumber ?? "?"}`,
        description: `${order.items?.length ?? 0} món · ${order.totalAmount?.toLocaleString("vi-VN")}đ`,
        placement: "topRight",
        duration: 5,
      });
    });

    socket.on("order_updated", (updated) => {
      setOrders((prev) =>
        prev.map((o) => (o._id === updated._id ? updated : o))
      );
    });

    socket.on("session_paid", () => {
      fetchOrders();
    });

    socket.on("disconnect", () => {});

    return () => {
      socket.disconnect();
    };
  }, [fetchOrders, notification]);

  const handleUpdateStatus = useCallback(
    async (orderId, newStatus) => {
      setUpdatingIds((prev) => new Set(prev).add(orderId));
      try {
        const data = await updateOrderStatusAPI(orderId, newStatus);
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? data.order : o))
        );
      } catch (err) {
        notification.error({
          message: "Cập nhật thất bại",
          description: err.response?.data?.message || "Vui lòng thử lại",
        });
      } finally {
        setUpdatingIds((prev) => {
          const next = new Set(prev);
          next.delete(orderId);
          return next;
        });
      }
    },
    [notification]
  );

  const pendingOrders = useMemo(
    () => orders.filter((o) => o.orderStatus === "pending"),
    [orders]
  );
  const preparingOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.orderStatus === "confirmed" || o.orderStatus === "preparing"
      ),
    [orders]
  );
  const completedOrders = useMemo(() => {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    return orders.filter((o) => {
      if (o.orderStatus !== "completed" && o.orderStatus !== "cancelled") return false;
      return new Date(o.createdAt) >= todayStart;
    });
  }, [orders]);

  const renderOrderCard = useCallback(
    (order) => {
      const nextStatus = NEXT_STATUS[order.orderStatus];
      const tableNumber = order.tableId?.tableNumber ?? "?";
      const isUpdating = updatingIds.has(order._id);

      const statusStyle = {
        pending: { border: "#fa8c16", bg: "#fff7e6", tagColor: "orange", tagLabel: "Chờ xác nhận" },
        confirmed: { border: "#13c2c2", bg: "#e6fffb", tagColor: "cyan", tagLabel: "Đã xác nhận" },
        preparing: { border: "#1677ff", bg: "#e6f4ff", tagColor: "blue", tagLabel: "Đang chế biến" },
        completed: { border: "#52c41a", bg: "#f6ffed", tagColor: "green", tagLabel: "Hoàn thành" },
        cancelled: { border: "#ff4d4f", bg: "#fff2f0", tagColor: "red", tagLabel: "Đã hủy" },
      }[order.orderStatus] || { border: "#d9d9d9", bg: "#fff", tagColor: "default", tagLabel: "" };

      return (
        <Card
          key={order._id}
          size="small"
          style={{
            marginBottom: 14,
            borderLeft: `6px solid ${statusStyle.border}`,
            borderRadius: 12,
            backgroundColor: statusStyle.bg,
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 10,
            }}
          >
            <Space>
              <Tag
                color={statusStyle.border}
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  padding: "4px 14px",
                  borderRadius: 8,
                }}
              >
                Bàn {tableNumber}
              </Tag>
              <Tag color={statusStyle.tagColor} style={{ fontSize: 12 }}>
                {statusStyle.tagLabel}
              </Tag>
            </Space>
            <Tooltip title={new Date(order.createdAt).toLocaleString("vi-VN")}>
              <Tag
                icon={<ClockCircleOutlined />}
                style={{
                  fontSize: 12,
                  fontWeight: 500,
                  background: "rgba(0,0,0,0.04)",
                  border: "none",
                }}
              >
                {timeAgo(order.createdAt)}
              </Tag>
            </Tooltip>
          </div>

          <Divider style={{ margin: "8px 0" }} />

          {/* Items */}
          {order.items?.map((item, idx) => (
            <div
              key={idx}
              style={{
                marginBottom: idx < order.items.length - 1 ? 10 : 0,
                padding: "6px 0",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Space size={6}>
                  <Tag
                    color={statusStyle.border}
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      padding: "2px 10px",
                      borderRadius: 6,
                      minWidth: 36,
                      textAlign: "center",
                    }}
                  >
                    x{item.quantity}
                  </Tag>
                  <Text strong style={{ fontSize: 15 }}>
                    {item.name}
                  </Text>
                  <Tag style={{ fontSize: 12, fontWeight: 600 }}>{item.size}</Tag>
                </Space>
              </div>
              {item.toppings?.length > 0 && (
                <div style={{ paddingLeft: 52, color: "#666", fontSize: 13, marginTop: 2 }}>
                  + {item.toppings.map((t) => t.name).join(", ")}
                </div>
              )}
              {item.customization && (
                <div style={{ paddingLeft: 52, fontSize: 12, marginTop: 4 }}>
                  <Space size={4} wrap>
                    {item.customization.isHot && (
                      <Tag color="red" style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>
                        Nóng
                      </Tag>
                    )}
                    {!item.customization.isHot &&
                      item.customization.iceLevel !== "100%" && (
                        <Tag color="blue" style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>
                          Đá {item.customization.iceLevel}
                        </Tag>
                      )}
                    {item.customization.sugarLevel !== "100%" && (
                      <Tag color="orange" style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>
                        Đường {item.customization.sugarLevel}
                      </Tag>
                    )}
                  </Space>
                </div>
              )}
            </div>
          ))}

          {/* Note */}
          {order.note && (
            <>
              <Divider style={{ margin: "8px 0" }} />
              <div
                style={{
                  backgroundColor: "#fff7e6",
                  padding: "8px 12px",
                  borderRadius: 8,
                  fontSize: 14,
                  border: "1px solid #ffe58f",
                }}
              >
                <ExclamationCircleOutlined style={{ color: "#faad14", marginRight: 6 }} />
                <Text strong style={{ color: "#ad6800" }}>{order.note}</Text>
              </div>
            </>
          )}

          {/* Footer */}
          <Divider style={{ margin: "10px 0 8px" }} />
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              gap: 8,
            }}
          >
            {nextStatus && (
              <Space>
                {(order.orderStatus === "pending" ||
                  order.orderStatus === "confirmed") && (
                  <Button
                    danger
                    size="middle"
                    icon={<CloseCircleOutlined />}
                    loading={isUpdating}
                    onClick={() => handleUpdateStatus(order._id, "cancelled")}
                  >
                    Hủy
                  </Button>
                )}
                <Button
                  type="primary"
                  size="large"
                  loading={isUpdating}
                  onClick={() => handleUpdateStatus(order._id, nextStatus)}
                  style={{
                    fontWeight: 700,
                    fontSize: 15,
                    height: 42,
                    borderRadius: 10,
                    ...(nextStatus === "completed"
                      ? { backgroundColor: "#52c41a", borderColor: "#52c41a" }
                      : nextStatus === "preparing"
                        ? { backgroundColor: "#1677ff", borderColor: "#1677ff" }
                        : {}),
                  }}
                  icon={
                    nextStatus === "completed" ? (
                      <CheckCircleOutlined />
                    ) : nextStatus === "preparing" ? (
                      <SyncOutlined />
                    ) : undefined
                  }
                >
                  {NEXT_STATUS_LABEL[order.orderStatus]}
                </Button>
              </Space>
            )}
          </div>
        </Card>
      );
    },
    [updatingIds, handleUpdateStatus]
  );

  const renderColumn = (title, icon, color, orderList) => (
    <div
      style={{
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 14,
        height: "calc(100vh - 100px)",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
          paddingBottom: 12,
          borderBottom: `3px solid ${color}`,
        }}
      >
        <Space>
          {icon}
          <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
            {title}
          </Title>
        </Space>
        <Badge
          count={orderList.length}
          showZero
          color={color}
          style={{ fontSize: 15, fontWeight: 700 }}
        />
      </div>
      <div style={{ flex: 1, overflowY: "auto", paddingRight: 4 }}>
        {orderList.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Không có đơn"
            style={{ marginTop: 60 }}
          />
        ) : (
          orderList.map(renderOrderCard)
        )}
      </div>
    </div>
  );

  if (loading && orders.length === 0) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <Spin size="large" tip="Đang tải đơn hàng..." />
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
        <Space align="center">
          <FireOutlined style={{ fontSize: 22, color: "#f5222d" }} />
          <Title level={4} style={{ margin: 0 }}>
            BẾP — QUẢN LÝ ĐƠN HÀNG
          </Title>
        </Space>
        <Space>
          <Badge
            status={socketRef.current?.connected ? "success" : "error"}
            text={
              <Text type="secondary" style={{ fontSize: 13 }}>
                {socketRef.current?.connected ? "Đang kết nối" : "Mất kết nối"}
              </Text>
            }
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={fetchOrders}
            loading={loading}
          >
            Tải lại
          </Button>
          <Button
            icon={<SyncOutlined />}
            onClick={() => navigate("/kiosk/")}
          >
            Thu ngân
          </Button>
        </Space>
      </Header>

      <Content style={{ padding: 16 }}>
        <Row gutter={16}>
          <Col xs={24} md={8}>
            {renderColumn(
              "CHỜ XÁC NHẬN",
              <ClockCircleOutlined style={{ fontSize: 20, color: "#fa8c16" }} />,
              "#fa8c16",
              pendingOrders
            )}
          </Col>
          <Col xs={24} md={8}>
            {renderColumn(
              "ĐANG CHẾ BIẾN",
              <SyncOutlined spin style={{ fontSize: 20, color: "#1677ff" }} />,
              "#1677ff",
              preparingOrders
            )}
          </Col>
          <Col xs={24} md={8}>
            {renderColumn(
              "HOÀN THÀNH",
              <CheckCircleOutlined style={{ fontSize: 20, color: "#52c41a" }} />,
              "#52c41a",
              completedOrders
            )}
          </Col>
        </Row>
      </Content>
    </Layout>
  );
}

export default ProcessOrder;
