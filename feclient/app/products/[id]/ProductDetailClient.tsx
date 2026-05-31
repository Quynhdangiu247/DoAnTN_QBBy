"use client";

import { useState } from "react";
import Image from "next/image";
import { Snowflake, ChevronDown, ShoppingCart, ChevronLeft, Star } from "lucide-react";
import type { Product } from "@/types/product";
import Link from "next/link";
import { Badge } from "@/components/UI/badge";

function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

export default function ProductDetailClient({
  product,
}: {
  product: Product;
}) {
  const defaultSize = product.variants.find((v) => v.isAvailable)?.size ?? "M";
  const [selectedSize, setSelectedSize] = useState(defaultSize);
  const [sugarLevel, setSugarLevel] = useState("100");
  const [iceLevel, setIceLevel] = useState("100");

  const currentVariant = product.variants.find(
    (v) => v.size === selectedSize
  );
  const totalPrice =
    product.basePrice + (currentVariant?.priceAdjustment ?? 0);

  return (
    <div className="min-h-screen bg-[#ACCAE1] text-slate-900">
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
        <Link
          href="/products"
          className="mb-6 inline-flex items-center gap-1.5 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm font-base text-slate-700 hover:bg-white transition shadow-sm"
        >
          <ChevronLeft className="h-4 w-4" />
          Trở về sản phẩm
        </Link>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-16">
          {/* Ảnh sản phẩm */}
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-slate-100 shadow-sm border border-slate-200">
            {product.images?.imageUrl ? (
              <Image
                src={product.images.imageUrl}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 hover:scale-105"
                sizes="(max-width: 768px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-300">
                <svg
                  className="h-20 w-20"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}
          </div>

          {/* Thông tin sản phẩm */}
          <div className="flex flex-col">
            {/* Badges */}
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300 px-4 py-2 text-base">
                {product.categoryId?.name}
              </Badge>
              {!product.customizationFlags?.isHotAvailable && (
                <Badge variant="outline" className="bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300 px-4 py-2 text-base">
                  <Snowflake className="h-3 w-3" />
                  Chỉ phục vụ lạnh
                </Badge>

              )}
              {product.isFeatured && (
                <Badge variant="outline" className="bg-yellow-50 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300 px-4 py-2 text-base">
                  <Star className="h-3 w-3" />
                  Nổi bật
                </Badge>
              )}
            </div>

            {/* Tên & Giá */}
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl font-serif">
              {product.name}
            </h1>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-bold text-[#000]">
                {formatPrice(totalPrice)}
              </span>
             
            </div>

            {/* Mô tả */}
            {product.description && (
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {product.description}
              </p>
            )}

            <div className="my-8 h-px w-full bg-slate-200" />

            {/* Chọn size */}
            <div className="space-y-6">
              {product.variants.length > 0 && (
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-900">
                    Kích cỡ
                  </label>
                  <div className="flex flex-wrap gap-3">
                    {product.variants.map((variant) => {
                      const isSelected = selectedSize === variant.size;
                      return (
                        <button
                          key={variant.size}
                          disabled={!variant.isAvailable}
                          onClick={() => setSelectedSize(variant.size)}
                          className={`relative flex items-center justify-center rounded-md border px-4 py-3 text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[#ACCAE1] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                            isSelected
                              ? "border-[#6a9ab5] bg-[#6a9ab5] text-white shadow-md"
                              : "border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <span className="flex flex-col items-center gap-1">
                            <span className="text-base font-bold">
                              {variant.size}
                            </span>
                            <span
                              className={`text-xs ${
                                isSelected ? "text-white/70" : "text-slate-500"
                              }`}
                            >
                              {variant.priceAdjustment > 0
                                ? `+ ${formatPrice(variant.priceAdjustment)}`
                                : "Mặc định"}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              
            </div>

            {/* Nút thêm giỏ */}
            <Link className="mt-10" href={'https://www.facebook.com/haicuteee2104/'}>
              <button className="group relative inline-flex h-14 w-full items-center justify-center gap-2 overflow-hidden rounded-md bg-[#6a9ab5] px-8 text-base font-semibold text-white shadow-sm transition-all hover:bg-[#5a8aa5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ACCAE1] focus-visible:ring-offset-2 active:scale-[0.98]">
                <ShoppingCart className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
                <span>Đặt hàng</span>
                <span className="mx-2 h-4 w-px bg-white/30" />
                <span>{formatPrice(totalPrice)}</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
