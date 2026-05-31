import type { Product } from "@/types/product";

interface ProductsResponse {
  message: string;
  products: Product[];
}

interface ProductResponse {
  message: string;
  product: Product;
}

export const getProducts = async (): Promise<Product[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/product`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch products");

  const data: ProductsResponse = await res.json();
  return data.products;
};

export const getFeaturedProducts = async (): Promise<Product[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/product/featured`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch featured products");

  const data: ProductsResponse = await res.json();
  return data.products;
};

export const getProductById = async (id: string): Promise<Product> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/product/${id}`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch product");

  const data: ProductResponse = await res.json();
  return data.product;
};