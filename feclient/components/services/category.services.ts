import type { Category } from "@/types/category";

type CategoryResponse = {
  categories: Category[];
};

export const getCategories = async (): Promise<Category[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/category`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) throw new Error("Failed to fetch categories");

  const data: CategoryResponse = await res.json();
  return data.categories;
};