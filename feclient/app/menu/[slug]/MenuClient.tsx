"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { MapPin, ClipboardList } from "lucide-react";
import type { Table } from "@/types/table";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import type { Topping } from "@/types/topping";
import { useCartStore, type CartItem } from "@/components/store/useCartStore";

import CategoryFilter from "./component/CategoryFilter";
import ProductCard from "./component/ProductCard";
import ProductOptionsSheet from "./component/ProductOptionsSheet";
import CartBar from "./component/CartBar";
import OrderHistory from "./component/OrderHistory";
function EmptyProducts() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <span className="text-5xl mb-4">🍃</span>
      <p className="text-base font-medium text-slate-500">
        Chưa có sản phẩm trong danh mục này
      </p>
    </div>
  );
}

interface MenuClientProps {
  table: Table;
  products: Product[];
  categories: Category[];
  toppings: Topping[];
}

export default function MenuClient({
  table,
  products,
  categories,
  toppings,
}: MenuClientProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);

  const { addItem, getProductCount, items, updateQuantity, setTableId } =
    useCartStore();

  useEffect(() => {
    setTableId(table._id);
  }, [table._id, setTableId]);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.status !== "hidden" && !p.isDeleted),
    [products],
  );

  const filteredProducts = useMemo(() => {
    if (!activeCategory) return visibleProducts;
    return visibleProducts.filter((p) => p.categoryId?._id === activeCategory);
  }, [visibleProducts, activeCategory]);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.isActive),
    [categories],
  );

  const openProductOptions = useCallback((product: Product) => {
    setSelectedProduct(product);
  }, []);

  const closeProductOptions = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  const handleConfirmAddToCart = useCallback(
    (options: {
      size: string;
      sugarLevel: string;
      iceLevel: string;
      quantity: number;
      selectedToppings: string[];
    }) => {
      if (!selectedProduct) return;

      const variant = selectedProduct.variants.find(
        (v) => v.size === options.size,
      );
      const priceAdjustment = variant?.priceAdjustment ?? 0;

      const resolvedToppings = toppings
        .filter((t) => options.selectedToppings.includes(t._id))
        .map((t) => ({ toppingId: t._id, name: t.name, price: t.price }));

      const toppingTotal = resolvedToppings.reduce((s, t) => s + t.price, 0);
      const unitPrice =
        selectedProduct.basePrice + priceAdjustment + toppingTotal;
      const isHot = options.iceLevel === "hot";

      const cartItem: CartItem = {
        productId: selectedProduct._id,
        name: selectedProduct.name,
        image: selectedProduct.images.imageUrl,
        size: options.size,
        basePrice: selectedProduct.basePrice,
        priceAdjustment,
        toppings: resolvedToppings,
        quantity: options.quantity,
        customization: {
          iceLevel: isHot ? "0%" : options.iceLevel,
          sugarLevel: options.sugarLevel,
          isHot,
        },
        totalPrice: unitPrice * options.quantity,
      };

      addItem(cartItem);
      setSelectedProduct(null);
    },
    [selectedProduct, toppings, addItem],
  );

  const handleIncreaseProduct = useCallback(
    (productId: string) => {
      const idx = items.findIndex((i) => i.productId === productId);
      if (idx !== -1) {
        updateQuantity(idx, items[idx].quantity + 1);
      }
    },
    [items, updateQuantity],
  );

  const handleDecreaseProduct = useCallback(
    (productId: string) => {
      const idx = items.findIndex((i) => i.productId === productId);
      if (idx !== -1) {
        updateQuantity(idx, items[idx].quantity - 1);
      }
    },
    [items, updateQuantity],
  );

  return (
    <div className="mx-auto min-h-screen max-w-md bg-slate-50 sm:max-w-lg md:max-w-xl pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white px-4 pb-3 pt-4 shadow-md">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setOrderDrawerOpen(true)}
            className="flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-2 text-sm font-bold text-white shadow-md shadow-emerald-500/30 active:scale-95 transition-transform"
          >
            <ClipboardList className="h-4 w-4" />
            <span>Đơn hàng</span>
          </button>
          <div className="flex items-center gap-1.5 rounded-full bg-sky-50 border border-sky-200 px-4 py-2 text-sm font-bold text-sky-600">
            <MapPin className="h-4 w-4" />
            <span>Bàn {table.tableNumber}</span>
          </div>
        </div>

        <CategoryFilter
          categories={activeCategories}
          activeCategory={activeCategory}
          onSelect={setActiveCategory}
        />
      </header>

      {/* Product List */}
      <main className="p-4">
        {filteredProducts.length === 0 ? (
          <EmptyProducts />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filteredProducts.map((p) => (
              <ProductCard
                key={p._id}
                product={p}
                cartCount={getProductCount(p._id)}
                onAdd={openProductOptions}
                onIncrease={handleIncreaseProduct}
                onDecrease={handleDecreaseProduct}
              />
            ))}
          </div>
        )}
      </main>

      {/* Product Options Sheet */}
      {selectedProduct && (
        <ProductOptionsSheet
          product={selectedProduct}
          toppings={toppings}
          onClose={closeProductOptions}
          onConfirm={handleConfirmAddToCart}
        />
      )}

      {/* Cart Bar */}
      <CartBar tableId={table._id} />

      {/* Order History Drawer */}
      <OrderHistory
        tableId={table._id}
        tableSlug={table.slug}
        isOpen={orderDrawerOpen}
        onClose={() => setOrderDrawerOpen(false)}
      />
    </div>
  );
}
