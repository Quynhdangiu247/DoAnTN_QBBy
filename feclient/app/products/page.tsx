import { getProducts } from "@/components/services/product.services";
import Title from "@/components/UI/title";
import type { Product } from "@/types/product";
import type { Category } from "@/types/category";
import { getCategories } from "@/components/services/category.services";
import { Leaf } from "lucide-react";
import ProductFilter from "./ProductFilter";

export default async function Products() {
  const [products, categories] = await Promise.all([
    getProducts(),
    getCategories(),
  ]);

  return (
    <div className="w-full min-h-screen bg-[#ACCAE1]">
      <div className="bg-[url('/image/bg.png')] bg-contain bg-center bg-no-repeat">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
          {/* Header */}
          <div className="text-center mb-10 md:mb-14">
            <Leaf
              className="w-8 h-8 md:w-10 md:h-10 text-black mx-auto mb-4"
              strokeWidth={1.5}
              data-aos="fade-down"
            />
            <div data-aos="fade-up">
              <Title title="Sản phẩm" />
            </div>
            <p
              className="text-base sm:text-lg text-slate-600 font-serif mt-4 max-w-2xl mx-auto"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              Khám phá thực đơn đa dạng với những hương vị đặc biệt từ QBBy
            </p>
            <div className="h-px w-32 bg-linear-to-r from-transparent via-white/60 to-transparent mt-6 mx-auto" />
          </div>

          {/* Filter + Products */}
          <ProductFilter products={products} categories={categories} />
        </div>
      </div>
    </div>
  );
}
