"use client";

import { Plus, Minus, Star } from "lucide-react";
import type { Product } from "@/types/product";
import { formatPrice } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  cartCount: number;
  onAdd: (product: Product) => void;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
}

export default function ProductCard({
  product,
  cartCount,
  onAdd,
  onIncrease,
  onDecrease,
}: ProductCardProps) {
  const isOutOfStock = product.status === "out_of_stock";

  return (
    <div className="relative">
      <div
        className={`flex gap-4 rounded-2xl bg-white p-4 shadow-md border border-slate-200/80 transition-all hover:shadow-lg ${
          isOutOfStock ? "opacity-70" : ""
        }`}
      >
        {/* IMAGE */}
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl">
          <img
            src={product.images.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover"
          />

          {product.isFeatured && !isOutOfStock && (
            <div className="absolute top-1 left-1 flex items-center gap-0.5 rounded-md bg-amber-500 px-1.5 py-0.5 shadow-sm">
              <Star className="h-2.5 w-2.5 fill-white text-white" />
              <span className="text-[9px] font-bold text-white">Nổi bật</span>
            </div>
          )}
        </div>

        {/* CONTENT */}
        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <h4 className="font-bold text-base text-slate-800 leading-tight line-clamp-2">
              {product.name}
            </h4>
            {product.description && (
              <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                {product.description}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between mt-2">
            <span className="font-extrabold text-lg text-emerald-600">
              {formatPrice(product.basePrice)}
            </span>

            {!isOutOfStock && (
              cartCount > 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onDecrease(product._id)}
                    className="rounded-full border-2 border-sky-500 p-1.5 text-sky-500 active:scale-95 transition-transform"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-slate-800">
                    {cartCount}
                  </span>
                  <button
                    onClick={() => onIncrease(product._id)}
                    className="bg-sky-500 rounded-full p-1.5 text-white shadow-md shadow-sky-500/30 active:scale-95 transition-transform"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => onAdd(product)}
                  className="bg-sky-500 rounded-full p-2.5 text-white shadow-md shadow-sky-500/30 active:scale-95 transition-transform"
                >
                  <Plus className="h-5 w-5" />
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {isOutOfStock && (
        <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-end justify-end p-3">
          <span className="text-sm font-bold text-white bg-black/60 px-3 py-1 rounded-lg">
            Hết hàng
          </span>
        </div>
      )}
    </div>
  );
}
