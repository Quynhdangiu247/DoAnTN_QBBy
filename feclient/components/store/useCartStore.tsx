import { create } from "zustand";

export interface CartItem {
  productId: string;
  name: string;
  image: string;

  size: string;
  basePrice: number;
  priceAdjustment: number;

  toppings: {
    toppingId: string;
    name: string;
    price: number;
  }[];

  quantity: number;

  customization: {
    iceLevel: string ;
    sugarLevel: string;
    isHot: boolean;
  };

  totalPrice: number;
}

interface CartState {
  items: CartItem[];
  totalAmount: number;
  tableId: string | null;

  setTableId: (id: string) => void;
  addItem: (item: CartItem) => void;
  removeItem: (index: number) => void;
  updateQuantity: (index: number, quantity: number) => void;
  clearCart: () => void;
  getProductCount: (productId: string) => number;
  getTotalItems: () => number;
}

function recalcTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + item.totalPrice, 0);
}

function recalcItemPrice(item: CartItem, newQty: number): CartItem {
  const toppingTotal = item.toppings.reduce((s, t) => s + t.price, 0);
  const unitPrice = item.basePrice + item.priceAdjustment + toppingTotal;
  return {
    ...item,
    quantity: newQty,
    totalPrice: unitPrice * newQty,
  };
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  totalAmount: 0,
  tableId: null,

  setTableId: (id) => set({ tableId: id }),

  addItem: (newItem) => {
    const items = get().items;

    const index = items.findIndex(
      (i) =>
        i.productId === newItem.productId &&
        i.size === newItem.size &&
        i.customization.iceLevel + "%" === newItem.customization.iceLevel + "%" &&
        i.customization.sugarLevel + "%" === newItem.customization.sugarLevel + "%" &&
        i.customization.isHot === newItem.customization.isHot &&
        JSON.stringify(i.toppings) === JSON.stringify(newItem.toppings)
    );

    let updatedItems: CartItem[];

    if (index !== -1) {
      updatedItems = [...items];
      const merged = recalcItemPrice(
        updatedItems[index],
        updatedItems[index].quantity + newItem.quantity
      );
      updatedItems[index] = merged;
    } else {
      updatedItems = [...items, newItem];
    }

    set({ items: updatedItems, totalAmount: recalcTotal(updatedItems) });
  },

  removeItem: (index) => {
    const updatedItems = get().items.filter((_, i) => i !== index);
    set({ items: updatedItems, totalAmount: recalcTotal(updatedItems) });
  },

  updateQuantity: (index, quantity) => {
    const items = [...get().items];
    if (quantity <= 0) {
      items.splice(index, 1);
    } else {
      items[index] = recalcItemPrice(items[index], quantity);
    }
    set({ items, totalAmount: recalcTotal(items) });
  },

  clearCart: () => set({ items: [], totalAmount: 0 }),

  getProductCount: (productId) => {
    return get().items
      .filter((i) => i.productId === productId)
      .reduce((sum, i) => sum + i.quantity, 0);
  },

  getTotalItems: () => {
    return get().items.reduce((sum, i) => sum + i.quantity, 0);
  },
}));
