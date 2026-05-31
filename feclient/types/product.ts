export interface ProductVariant {
  size: "S" | "M" | "L";
  priceAdjustment: number;
  isAvailable: boolean;
}

export interface ProductCustomization {
  allowIceLevel: boolean;
  allowSugarLevel: boolean;
  isHotAvailable: boolean;
}

export interface ProductCategory {
  _id: string;
  name: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  images: {
    imageUrl: string;
    imagePublicId: string;
  };
  basePrice: number;
  categoryId: ProductCategory;
  variants: ProductVariant[];
  customizationFlags: ProductCustomization;
  allowedToppingIds: string[];
  soldQuantity: number;
  status: "active" | "out_of_stock" | "hidden";
  isFeatured: boolean;
  isDeleted: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
