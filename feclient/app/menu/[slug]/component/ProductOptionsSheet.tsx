"use client";

import { useState, useMemo, useEffect } from "react";
import { X, Minus, Plus } from "lucide-react";
import type { Product, ProductVariant } from "@/types/product";
import type { Topping } from "@/types/topping";
import { formatPrice } from "@/lib/utils";

interface ProductOptionsProps {
  product: Product;
  toppings: Topping[];
  onClose: () => void;
  onConfirm: (options: {
    size: string;
    sugarLevel: string;
    iceLevel: string;
    quantity: number;
    selectedToppings: string[];
  }) => void;
}

export default function ProductOptionsSheet({
  product,
  toppings,
  onClose,
  onConfirm,
}: ProductOptionsProps) {
  const defaultSize = product.variants.find((v) => v.isAvailable)?.size ?? "M";
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const [sugarLevel, setSugarLevel] = useState("100%");
  const [iceLevel, setIceLevel] = useState("100%");
  const [quantity, setQuantity] = useState(1);
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const sizeAdjustment =
    product.variants.find((v) => v.size === selectedSize)?.priceAdjustment ?? 0;

  const toppingTotal = useMemo(() => {
    return toppings
      .filter((t) => selectedToppings.includes(t._id))
      .reduce((sum, t) => sum + t.price, 0);
  }, [toppings, selectedToppings]);

  const unitPrice = product.basePrice + sizeAdjustment + toppingTotal;
  const totalPrice = unitPrice * quantity;

  const toggleTopping = (id: string) => {
    setSelectedToppings((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

  const allowedToppings = toppings.filter((t) =>
    product.allowedToppingIds.includes(t._id),
  );

  const handleConfirm = () => {
    onConfirm({
      size: selectedSize,
      sugarLevel,
      iceLevel,
      quantity,
      selectedToppings,
    });
  };

  return (
    <div className="fixed inset-0 z-60 flex flex-col justify-end">
      <div
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative flex max-h-[90vh] w-full max-w-md mx-auto flex-col rounded-t-3xl bg-white shadow-2xl animate-in slide-in-from-bottom">
        <div className="shrink-0 flex items-start justify-between p-5 border-b border-slate-100">
          <div className="flex gap-4 min-w-0">
            <img
              src={product.images.imageUrl}
              alt={product.name}
              className="h-16 w-16 shrink-0 rounded-xl object-cover border border-slate-100"
            />
            <div className="flex flex-col justify-center min-w-0">
              <h3 className="font-bold text-base text-slate-900 leading-tight truncate">
                {product.name}
              </h3>
              <span className="font-extrabold text-lg text-emerald-600 mt-1">
                {formatPrice(unitPrice)}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-full bg-slate-100 p-2 text-slate-500 active:bg-slate-200"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-6">
          {product.variants.length > 0 && (
            <OptionSection title="Kích cỡ">
              <div className="flex flex-wrap gap-3">
                {product.variants
                  .filter((v) => v.isAvailable)
                  .map((variant) => (
                    <SizeButton
                      key={variant.size}
                      variant={variant}
                      isActive={selectedSize === variant.size}
                      onSelect={() => setSelectedSize(variant.size)}
                    />
                  ))}
              </div>
            </OptionSection>
          )}

          {product.customizationFlags?.allowSugarLevel && (
            <OptionSection title="Độ ngọt">
              <div className="flex flex-wrap gap-3">
                {["100%", "70%", "50%", "30%", "0%"].map((level) => (
                  <OptionPill
                    key={level}
                    label={`${level}`}
                    isActive={sugarLevel === level}
                    onSelect={() => setSugarLevel(level)}
                  />
                ))}
              </div>
            </OptionSection>
          )}

          {(product.customizationFlags?.allowIceLevel ||
            product.customizationFlags?.isHotAvailable) && (
            <OptionSection title="Đá / Nóng">
              <div className="flex flex-wrap gap-3">
                {product.customizationFlags?.allowIceLevel &&
                  ["100%", "70%", "50%", "30%", "0%"].map((level) => (
                    <OptionPill
                      key={level}
                      label={`${level}`}
                      isActive={iceLevel === level}
                      onSelect={() => setIceLevel(level)}
                    />
                  ))}

                {product.customizationFlags?.isHotAvailable && (
                  <OptionPill
                    label="Nóng 🔥"
                    isActive={iceLevel === "hot"}
                    onSelect={() => setIceLevel("hot")}
                    activeClass="bg-orange-500 text-white"
                  />
                )}
              </div>
            </OptionSection>
          )}

          {allowedToppings.length > 0 && (
            <OptionSection title="Topping">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {allowedToppings.map((t) => (
                  <button
                    key={t._id}
                    onClick={() => !t.isOutofStock && toggleTopping(t._id)}
                    disabled={t.isOutofStock}
                    className={`relative flex items-center gap-3 rounded-xl border-2 p-3 text-left transition-colors ${
                      t.isOutofStock
                        ? "opacity-50 cursor-not-allowed border-slate-200 bg-slate-50"
                        : selectedToppings.includes(t._id)
                          ? "border-sky-400 bg-sky-50"
                          : "border-slate-200 bg-white"
                    }`}
                  >
                    {t.imageUrl && (
                      <img
                        src={t.imageUrl}
                        alt={t.name}
                        className={`h-10 w-10 shrink-0 rounded-lg object-cover ${t.isOutofStock ? "opacity-80" : ""}`}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-base text-slate-800 truncate">
                        {t.name}
                      </p>
                      <p
                        className={`text-sm font-semibold ${t.isOutofStock ? "text-slate-400" : "text-sky-600"}`}
                      >
                        {t.isOutofStock
                          ? "Hết hàng"
                          : `+${formatPrice(t.price)}`}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </OptionSection>
          )}
        </div>

        <div className="shrink-0 border-t border-slate-100 bg-white p-5 pb-safe">
          <div className="flex items-center justify-between mb-4">
            <span className="text-base font-medium text-slate-600">
              Số lượng
            </span>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="rounded-full border border-slate-200 p-2 text-slate-500 active:bg-slate-100"
              >
                <Minus className="h-5 w-5" />
              </button>
              <span className="w-8 text-center text-base font-bold text-slate-900">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="rounded-full bg-sky-500 p-2 text-white shadow-sm active:opacity-80"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
          </div>
          <button
            onClick={handleConfirm}
            className="w-full rounded-2xl bg-sky-500 py-4 text-base font-bold text-white shadow-lg shadow-sky-500/30 active:scale-[0.98] transition-transform"
          >
            Thêm vào giỏ — {formatPrice(totalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}

// Sub-components nội bộ
function OptionSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h4 className="text-base font-bold text-slate-900">{title}</h4>
      {children}
    </div>
  );
}

function SizeButton({
  variant,
  isActive,
  onSelect,
}: {
  variant: ProductVariant;
  isActive: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`flex flex-col items-center justify-center rounded-xl border-2 px-6 py-3 transition-colors ${
        isActive
          ? "border-sky-400 bg-sky-50 text-sky-600"
          : "border-slate-200 bg-white text-slate-700"
      }`}
    >
      <span className="text-base font-bold">{variant.size}</span>
      <span className="text-sm mt-0.5">
        {variant.priceAdjustment > 0
          ? `+${formatPrice(variant.priceAdjustment)}`
          : "Mặc định"}
      </span>
    </button>
  );
}

function OptionPill({
  label,
  isActive,
  onSelect,
  activeClass,
}: {
  label: string;
  isActive: boolean;
  onSelect: () => void;
  activeClass?: string;
}) {
  return (
    <button
      onClick={onSelect}
      className={`rounded-xl px-5 py-2.5 text-base font-medium transition-colors ${
        isActive
          ? (activeClass ?? "bg-sky-500 text-white shadow-sm")
          : "bg-slate-100 text-slate-600 active:bg-slate-200"
      }`}
    >
      {label}
    </button>
  );
}
