"use client";
import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import type { Product } from "@/types/product";

const classNames = (
  ...classes: (string | boolean | undefined | null)[]
): string => {
  return classes.filter(Boolean).join(" ");
};

function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

interface ProductCarouselProps {
  products: Product[];
}

function ProductCarousel({ products }: ProductCarouselProps) {
  const [activeItem, setActiveItem] = useState(
    Math.floor(products.length / 2)
  );
  const wrapperRef = useRef<HTMLUListElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    wrapperRef.current.style.setProperty(
      "--transition",
      "600ms cubic-bezier(0.22, 0.61, 0.36, 1)"
    );

    timeoutRef.current = setTimeout(() => {
      wrapperRef.current?.style.removeProperty("--transition");
    }, 900);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [activeItem]);

  if (products.length === 0) return null;

  return (
    <div className="w-full">
      <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 md:p-8">
        <ul
          ref={wrapperRef}
          className="flex w-full flex-col gap-2 md:h-[640px] md:flex-row md:gap-[1.5%]"
        >
          {products.map((product, index) => (
            <li
              onClick={() => setActiveItem(index)}
              aria-current={activeItem === index}
              className={classNames(
                "relative group cursor-pointer transition-all duration-500 ease-in-out",
                "md:w-[8%]",
                "md:[&[aria-current='true']]:w-[48%]",
                "md:[transition:width_var(--transition,300ms_ease_in)]"
              )}
              key={product._id}
            >
              <div className="relative h-full w-full overflow-hidden rounded-2xl bg-[#ACCAE1]/10 shadow-2xl transition-transform duration-500 ease-in-out group-hover:scale-[1.02] group-hover:z-10 transform-gpu">
                {product.images?.imageUrl ? (
                  <Image
                    src={product.images.imageUrl}
                    alt={product.name}
                    fill
                    className={classNames(
                      "object-cover transition-all duration-500 ease-in-out",
                      activeItem === index
                        ? "scale-105 grayscale-0"
                        : "scale-100 grayscale-[30%]"
                    )}
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#ACCAE1]/20">
                    <svg
                      className="w-16 h-16 text-white/40"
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

                {/* Gradient overlay */}
                <div
                  className={classNames(
                    "absolute inset-0 transition-opacity duration-500",
                    activeItem === index ? "opacity-100" : "opacity-0",
                    "bg-gradient-to-t from-black/70 via-black/20 to-transparent"
                  )}
                />

                {/* Featured badge */}
                {product.isFeatured && activeItem === index && (
                  <span className="absolute top-4 left-4 bg-white/90 text-[#6a9ab5] text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full backdrop-blur-sm transition-opacity duration-500">
                    Nổi bật
                  </span>
                )}

                {/* Product info */}
                <div
                  className={classNames(
                    "absolute bottom-0 left-0 w-full p-5 sm:p-6 md:p-8 text-white transition-[transform,opacity] duration-700 ease-in-out",
                    activeItem === index
                      ? "translate-y-0 opacity-100"
                      : "translate-y-8 opacity-0"
                  )}
                >
                  <p className="text-[10px] sm:text-xs font-medium uppercase tracking-widest text-[#ACCAE1] mb-1">
                    {product.categoryId?.name}
                  </p>
                  <p
                    className="text-xl sm:text-2xl md:text-4xl font-bold font-serif tracking-tight mb-2"
                    style={{ textShadow: "2px 2px 8px rgba(0,0,0,0.6)" }}
                  >
                    {product.name}
                  </p>
                  {product.description && (
                    <p className="hidden md:block text-sm text-gray-200 line-clamp-2 max-w-lg mb-3">
                      {product.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4">
                    <span className="text-lg sm:text-xl font-bold text-white">
                      {formatPrice(product.basePrice)}
                    </span>
                    <button className="px-4 py-1.5 sm:px-5 sm:py-2 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 text-white text-xs sm:text-sm font-medium hover:bg-white hover:text-slate-800 transition-all duration-300">
                      Đặt ngay
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ProductCarousel;
