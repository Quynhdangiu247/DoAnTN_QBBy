"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { X, Loader2, Clock, ChefHat, CheckCircle2, XCircle, ClipboardList, RefreshCw, CreditCard } from "lucide-react";
import { io as ioClient, type Socket } from "socket.io-client";
import {
  getOrdersByTableId,
  createMoMoPayment,
  type Order,
  type OrderStatus,
  type PaymentStatus,
} from "@/components/services/order.services";
import { formatPrice } from "@/lib/utils";

// ─── Status Config ─────────────────────────────────────────────────────────

const STATUS_STEPS: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
  { key: "pending", label: "Chờ xác nhận", icon: <Clock className="h-4 w-4" /> },
  { key: "confirmed", label: "Đã xác nhận", icon: <ClipboardList className="h-4 w-4" /> },
  { key: "preparing", label: "Đang pha chế", icon: <ChefHat className="h-4 w-4" /> },
  { key: "completed", label: "Hoàn thành", icon: <CheckCircle2 className="h-4 w-4" /> },
];

const STATUS_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  confirmed: 1,
  preparing: 2,
  completed: 3,
  cancelled: -1,
};

function getRelativeTime(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  return new Date(dateStr).toLocaleDateString("vi-VN");
}

// ─── Timeline Step ─────────────────────────────────────────────────────────

function TimelineStep({
  step,
  currentIndex,
  stepIndex,
  isLast,
}: {
  step: (typeof STATUS_STEPS)[number];
  currentIndex: number;
  stepIndex: number;
  isLast: boolean;
}) {
  const isDone = stepIndex <= currentIndex;
  const isActive = stepIndex === currentIndex;

  return (
    <div className="flex gap-3">
      {/* Dot + Line */}
      <div className="flex flex-col items-center">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
            isActive
              ? "bg-sky-500 text-white ring-4 ring-sky-500/25"
              : isDone
                ? "bg-sky-500 text-white"
                : "bg-slate-200 text-slate-400"
          }`}
        >
          {step.icon}
        </div>
        {!isLast && (
          <div
            className={`w-0.5 flex-1 min-h-[20px] ${
              stepIndex < currentIndex ? "bg-sky-500" : "bg-slate-200"
            }`}
          />
        )}
      </div>

      {/* Label */}
      <div className={`pb-4 ${isLast ? "pb-0" : ""}`}>
        <p
          className={`text-sm font-medium leading-none ${
            isActive
              ? "text-sky-600 font-bold"
              : isDone
                ? "text-slate-700"
                : "text-slate-400"
          }`}
        >
          {step.label}
        </p>
        {isActive && (
          <span className="mt-1 inline-block text-xs text-sky-500 animate-pulse">
            Đang xử lý...
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Order Card ────────────────────────────────────────────────────────────

function OrderCard({ order }: { order: Order }) {
  const isCancelled = order.orderStatus === "cancelled";
  const currentIndex = STATUS_INDEX[order.orderStatus];
  const isCompleted = order.orderStatus === "completed";

  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between bg-slate-50 px-4 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">
            #{order._id.slice(-6).toUpperCase()}
          </span>
          <span className="text-xs text-slate-400">•</span>
          <span className="text-xs text-slate-500">
            {getRelativeTime(order.createdAt)}
          </span>
        </div>
        {isCompleted && (
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-600">
            Xong
          </span>
        )}
        {isCancelled && (
          <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-600">
            Đã hủy
          </span>
        )}
      </div>

      <div className="p-4 space-y-4">
        {/* Items */}
        <div className="space-y-2">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-start gap-3">
              {item.image && (
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-10 w-10 shrink-0 rounded-lg object-cover"
                />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium text-slate-800 truncate">
                    {item.name}
                  </p>
                  <span className="shrink-0 text-sm font-bold text-slate-600">
                    x{item.quantity}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Size {item.size}
                  {item.toppings.length > 0 &&
                    ` • ${item.toppings.map((t) => t.name).join(", ")}`}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="flex items-center justify-between pt-2 border-t border-dashed border-slate-200">
          <span className="text-sm text-slate-500">Tổng</span>
          <span className="text-base font-bold text-slate-900">
            {formatPrice(order.totalAmount)}
          </span>
        </div>

        {order.note && (
          <p className="text-xs text-slate-500 italic bg-amber-50 rounded-lg px-3 py-2">
            Ghi chú: {order.note}
          </p>
        )}

        {/* Timeline */}
        {isCancelled ? (
          <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3">
            <XCircle className="h-5 w-5 text-rose-400" />
            <span className="text-sm font-medium text-rose-600">
              Đơn hàng đã bị hủy
            </span>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
              Trạng thái
            </p>
            {STATUS_STEPS.map((step, i) => (
              <TimelineStep
                key={step.key}
                step={step}
                currentIndex={currentIndex}
                stepIndex={i}
                isLast={i === STATUS_STEPS.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────

interface OrderHistoryProps {
  tableId: string;
  tableSlug: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function OrderHistory({
  tableId,
  tableSlug,
  isOpen,
  onClose,
}: OrderHistoryProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const socketRef = useRef<Socket | null>(null);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getOrdersByTableId(tableId);
      setOrders(res.orders);
    } catch {
      console.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, [tableId]);

  useEffect(() => {
    if (!isOpen) return;

    fetchOrders();

    const socket = ioClient(process.env.NEXT_PUBLIC_API_URL!, {
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_table", tableId);
    });

    socket.on(
      "order_status_update",
      (data: { orderId: string; orderStatus: OrderStatus }) => {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === data.orderId
              ? { ...o, orderStatus: data.orderStatus }
              : o
          )
        );
      }
    );

    socket.on(
      "payment_status_update",
      (data: { orderId: string; paymentStatus: PaymentStatus }) => {
        setOrders((prev) =>
          prev.map((o) =>
            o._id === data.orderId
              ? { ...o, paymentStatus: data.paymentStatus }
              : o
          )
        );
      }
    );

    socket.on("table_reset", () => {
      setOrders([]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [isOpen, tableId, fetchOrders]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const activeOrders = orders.filter(
    (o) => o.orderStatus !== "completed" && o.orderStatus !== "cancelled"
  );
  const doneOrders = orders.filter(
    (o) => o.orderStatus === "completed" || o.orderStatus === "cancelled"
  );

  const unpaidOrders = orders.filter((o) => o.paymentStatus !== "paid");
  const unpaidTotal = unpaidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const hasUnpaid = unpaidOrders.length > 0 && orders.length > 0;

  const handlePayMoMo = async () => {
    if (unpaidOrders.length === 0) return;
    setPaying(true);
    try {
      const res = await createMoMoPayment(unpaidOrders[0]._id, tableSlug);
      if (res.payUrl) {
        window.location.href = res.payUrl;
      }
    } catch (err) {
      console.error("MoMo payment failed:", err);
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-60 flex flex-col justify-end">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative flex max-h-[90vh] w-full max-w-md mx-auto flex-col rounded-t-3xl bg-slate-50 shadow-2xl animate-in slide-in-from-bottom">
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-slate-300" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Đơn hàng của bạn
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {orders.length} đơn • Cập nhật realtime
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchOrders}
              disabled={loading}
              className="rounded-full bg-white p-2 text-slate-500 shadow-sm border border-slate-100 active:scale-95 transition-transform"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="rounded-full bg-white p-2 text-slate-500 shadow-sm border border-slate-100 active:scale-95 transition-transform"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className={`flex-1 overflow-y-auto overscroll-contain px-5 space-y-6 ${hasUnpaid ? "pb-4" : "pb-8"}`}>
          {loading && orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-sky-500" />
              <p className="mt-3 text-sm text-slate-500">Đang tải...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <span className="text-5xl mb-4">📋</span>
              <p className="text-base font-medium text-slate-500">
                Chưa có đơn hàng nào
              </p>
              <p className="text-sm text-slate-400 mt-1">
                Thêm món vào giỏ hàng và gửi lên bếp nhé!
              </p>
            </div>
          ) : (
            <>
              {activeOrders.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                    <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">
                      Đang xử lý ({activeOrders.length})
                    </h4>
                  </div>
                  <div className="space-y-4">
                    {activeOrders.map((order) => (
                      <OrderCard key={order._id} order={order} />
                    ))}
                  </div>
                </div>
              )}

              {doneOrders.length > 0 && (
                <div>
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
                    Đã hoàn thành ({doneOrders.length})
                  </h4>
                  <div className="space-y-4">
                    {doneOrders.map((order) => (
                      <OrderCard key={order._id} order={order} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Payment Footer */}
        {hasUnpaid && (
          <div className="border-t border-slate-200 bg-white px-5 py-4 rounded-t-xl shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-500">Tổng thanh toán</span>
              <span className="text-lg font-bold text-slate-900">
                {formatPrice(unpaidTotal)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handlePayMoMo}
                disabled={paying}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#a50064] px-4 py-3.5 text-white font-bold shadow-md shadow-[#a50064]/30 active:scale-[0.98] transition-transform disabled:opacity-60"
              >
                {paying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                Thanh toán MoMo
              </button>
              <div className="flex items-center justify-center rounded-xl bg-slate-200 px-4 py-3.5 text-sm font-semibold text-slate-700">
                Hoặc trả tiền mặt tại quầy
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
