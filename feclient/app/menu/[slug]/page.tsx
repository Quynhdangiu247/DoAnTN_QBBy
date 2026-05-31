import { getTableBySlug } from "@/components/services/table.services";
import { getAllToppings } from "@/components/services/topping.services";
import { getProducts } from "@/components/services/product.services";
import { getCategories } from "@/components/services/category.services";
import MenuClient from "./MenuClient";

export default async function MenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [table, products, categories, toppings] = await Promise.all([
    getTableBySlug(slug),
    getProducts().catch(() => []),
    getCategories().catch(() => []),
    getAllToppings().catch(() => []),
  ]);

  if (!table) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100">
            <span className="text-3xl">🍵</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Không tìm thấy bàn
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Vui lòng quét lại mã QR trên bàn hoặc liên hệ nhân viên.
          </p>
        </div>
      </div>
    );
  }

  return (
    <MenuClient
      table={table}
      toppings={toppings}
      products={products}
      categories={categories}
    />
  );
}
