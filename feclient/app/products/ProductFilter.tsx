"use client";

import { useState } from "react";
import Image from "next/image";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import Link from "next/link";
function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

interface ProductFilterProps {
  products: Product[];
  categories: Category[];
}

export default function ProductFilter({
  products,
  categories,
}: ProductFilterProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Đã xóa hàm toggleCategory vì không cần thiết (chúng ta đang dùng radio button, không phải checkbox)

  const filtered = !selectedCategory
    ? products
    : products.filter((p) => p.categoryId._id === selectedCategory);

  const Sidebar = (
    <div className="space-y-3">
      <h3 className="text-lg font-serif font-semibold text-slate-800 mb-4">
        Danh mục
      </h3>

      {/* Tất cả sản phẩm */}
      <label
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors duration-200 ${
          !selectedCategory
            ? "bg-[#ACCAE1]/20 text-slate-900"
            : "hover:bg-white/40 text-slate-700"
        }`}
      >
        <input
          type="radio"
          name="category"
          checked={!selectedCategory}
          onChange={() => setSelectedCategory(null)}
          className="w-4 h-4 accent-[#6a9ab5]"
        />
        <span className="flex-1 text-base font-medium">Tất cả sản phẩm</span>
      </label>

      {/* Danh mục */}
      {categories.map((category) => {
        const checked = selectedCategory === category._id;

        return (
          <label
            key={category._id}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors duration-200 text-base ${
              checked
                ? "bg-[#ACCAE1]/20 text-slate-900"
                : "hover:bg-white/40 text-slate-700"
            }`}
          >
            <input
              type="radio"
              name="category"
              checked={checked}
              onChange={() => setSelectedCategory(category._id)}
              className="w-4 h-4 accent-[#6a9ab5]"
            />
            <span className="flex-1 text-sm font-medium">{category.name}</span>
          </label>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row gap-6 md:gap-8">
      {/* Mobile filter toggle */}
      <button
        onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
        className="md:hidden flex items-center justify-center gap-2 px-4 py-2.5 bg-white/80 backdrop-blur-sm rounded-xl text-sm font-medium text-slate-700 border border-white/50"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 4a1 1 0 011-1h16a1 1 0 010 2H4a1 1 0 01-1-1zm4 6a1 1 0 011-1h8a1 1 0 010 2H8a1 1 0 01-1-1zm2 6a1 1 0 011-1h4a1 1 0 010 2h-4a1 1 0 01-1-1z"
          />
        </svg>
        Lọc danh mục
        {/* Đã sửa lại logic đếm số category được chọn cho phù hợp */}
        {selectedCategory && (
          <span className="bg-[#ACCAE1] text-white text-xs px-2 py-0.5 rounded-full">
            1
          </span>
        )}
      </button>

      {/* Mobile sidebar dropdown */}
      {mobileFilterOpen && (
        <div className="md:hidden bg-white/70 backdrop-blur-sm rounded-2xl p-4 border border-white/50">
          {Sidebar}
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden md:block w-64 shrink-0">
        <div className="sticky top-24 bg-white/70 backdrop-blur-sm rounded-2xl p-5 border border-white/50">
          {Sidebar}
        </div>
      </aside>

      {/* Products grid */}
      <div className="flex-1">
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-500 text-lg">
              Không tìm thấy sản phẩm nào.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filtered.map((product, index) => (
              <Link href={`/products/${product._id}`} key={product._id}>
                <div
                  key={product._id}
                  className="group rounded-2xl overflow-hidden border border-white/50 bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-lg transition-all duration-300"
                  data-aos="fade-up"
                  data-aos-delay={index * 100}
                >
                  <div className="relative h-56 sm:h-64 md:h-72 w-full bg-[#ACCAE1]/10 overflow-hidden">
                    {product.images?.imageUrl ? (
                      <Image
                        src={product.images.imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <svg
                          className="w-12 h-12"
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
                    {product.isFeatured && (
                      <span className="absolute top-3 left-3 bg-[#ACCAE1] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        Nổi bật
                      </span>
                    )}
                  </div>

                  <div className="p-4 sm:p-5 flex flex-col gap-1.5">
                    <span className="text-[10px] sm:text-xs text-[#6a9ab5] font-medium uppercase tracking-wider">
                      {product.categoryId?.name}
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-slate-800 line-clamp-1">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-sm text-slate-500 line-clamp-2">
                        {product.description}
                      </p>
                    )}
                    <div className="mt-auto pt-3 flex items-center justify-between">
                      <span className="text-[#6a9ab5] font-bold text-lg">
                        {formatPrice(product.basePrice)}
                      </span>
                      <button className="px-4 py-1.5 rounded-full bg-[#ACCAE1] text-white text-sm font-medium hover:bg-[#8bb5cc] transition-colors">
                        Đặt ngay
                      </button>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
