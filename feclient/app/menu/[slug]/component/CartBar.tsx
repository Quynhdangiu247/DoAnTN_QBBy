"use client";

import { useState } from "react";
import { ShoppingBag, Loader2, X, Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/components/store/useCartStore";
import { createOrder } from "@/components/services/order.services";
import { formatPrice } from "@/lib/utils";
import { toast, Toaster } from "sonner";

interface CartBarProps {
  tableId: string;
}

export default function CartBar({ tableId }: CartBarProps) {
  const { items, totalAmount, clearCart, updateQuantity, getTotalItems } =
    useCartStore();
  const totalItems = getTotalItems();

  const [isOpen, setIsOpen] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  if (totalItems === 0) return null;

  const handleSubmitOrder = async () => {
    if (items.length === 0) return;
    setLoading(true);
  
    try {
      const res = await createOrder(tableId, items, note);
  
      clearCart();
      setNote("");
      setIsOpen(false);
  
      toast.success(res.message);
      } catch (err) {
      toast.error(err instanceof Error ? err.message : "Đặt hàng thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating bar */}
      <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 w-[calc(100%-2rem)] max-w-md">
        <button
          onClick={() => setIsOpen(true)}
          className="flex w-full items-center justify-between rounded-2xl bg-sky-500 px-5 py-4 text-white shadow-lg shadow-sky-500/30 active:scale-[0.98] transition-transform"
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingBag className="h-6 w-6" />
              <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-sky-600">
                {totalItems}
              </span>
            </div>
            <span className="font-bold text-base">Giỏ hàng</span>
          </div>
          <span className="font-bold text-base">{formatPrice(totalAmount)}</span>
        </button>
      </div>

      {/* Cart Sheet */}
      {isOpen && (
        <div className="fixed inset-0 z-60 flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative flex max-h-[85vh] w-full max-w-md mx-auto flex-col rounded-t-3xl bg-white shadow-2xl animate-in slide-in-from-bottom">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900">
                Giỏ hàng ({totalItems})
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-full bg-slate-100 p-2 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.size}-${idx}`}
                  className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Size {item.size}
                      {item.customization.isHot
                        ? " • Nóng"
                        : item.customization.iceLevel !== "100%"
                          ? ` • Đá ${item.customization.iceLevel}`
                          : ""}
                      {item.customization.sugarLevel !== "100%"
                        ? ` • Ngọt ${item.customization.sugarLevel}`
                        : ""}
                    </p>
                    {item.toppings.length > 0 && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        + {item.toppings.map((t) => t.name).join(", ")}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2">
                        <span className="font-bold text-sm text-sky-600">
                        {formatPrice(item.totalPrice)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() =>
                            item.quantity === 1
                              ? updateQuantity(idx, 0)
                              : updateQuantity(idx, item.quantity - 1)
                          }
                          className="rounded-full border border-slate-200 p-1 text-slate-400"
                        >
                          {item.quantity === 1 ? (
                            <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                          ) : (
                            <Minus className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <span className="w-5 text-center text-sm font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(idx, item.quantity + 1)}
                          className="rounded-full bg-sky-500 p-1 text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Note + Submit */}
            <div className="shrink-0 border-t border-slate-100 bg-white p-5 pb-safe space-y-4">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ghi chú cho bếp (VD: ít đường, nhiều đá...)"
                rows={2}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100 focus:outline-none resize-none"
              />
              <div className="flex items-center justify-between text-base">
                <span className="font-medium text-slate-600">Tổng cộng</span>
                <span className="font-bold text-lg text-slate-900">
                  {formatPrice(totalAmount)}
                </span>
              </div>
              <button
                onClick={handleSubmitOrder}
                disabled={loading || items.length === 0}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-sky-500 py-4 text-base font-bold text-white shadow-lg shadow-sky-500/30 active:scale-[0.98] transition-transform disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Đang gửi...
                  </>
                ) : (
                  "Gửi đơn lên bếp"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
