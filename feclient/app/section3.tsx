import Image from "next/image";
import { getFeaturedProducts } from "@/components/services/product.services";
import Title from "@/components/UI/title";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/UI/carousel";
import type { Product } from "@/types/product";

function formatPrice(price: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(price);
}

export default async function Section3() {
  const products: Product[] = await getFeaturedProducts();

  if (products.length === 0) return null;

  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#ACCAE1]/40 to-transparent"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Tiêu đề đồng bộ phong cách */}
        <div className="flex flex-col items-center mb-14">
          <Title title="Sản phẩm nổi bật" data-aos="fade-up"/>
          <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-[#ACCAE1] to-transparent mt-6"></div>
        </div>

        <Carousel opts={{ align: "start", loop: true }} className="w-full p-4">
          <CarouselContent className="-ml-4 md:-ml-6">
            {products.map((product, index) => (
              <CarouselItem
                key={product._id}
                className="pl-4 md:pl-6 basis-full sm:basis-1/2 lg:basis-1/3"
                data-aos="fade-up"
                data-aos-delay={index * 300}
              >
                {/* Product Card */}
                <div className="group h-full rounded-[2rem] overflow-hidden border border-slate-100 bg-white shadow-sm hover:shadow-2xl hover:shadow-[#ACCAE1]/20 transition-all duration-500 flex flex-col">
                  
                  {/* Image Container */}
                  <div className="relative h-72 w-full bg-slate-50 overflow-hidden">
                    {product.images?.imageUrl && (
                      <Image
                        src={product.images.imageUrl}
                        alt={product.name}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                    )}
                    {/* Lớp màng mờ mỏng khi hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>

                  {/* Content */}
                  <div className="p-6 md:p-8 flex flex-col flex-grow">
                    <span className="text-xs text-[#ACCAE1] font-bold uppercase tracking-widest mb-3 block">
                      {product.categoryId?.name || "Thức Uống"}
                    </span>

                    <h3 className="font-serif text-2xl font-semibold text-slate-800 line-clamp-1 mb-3 group-hover:text-[#ACCAE1] transition-colors duration-300">
                      {product.name}
                    </h3>

                    {product.description && (
                      <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed mb-6">
                        {product.description}
                      </p>
                    )}

                    {/* Bottom: Price & Button */}
                    <div className="mt-auto flex items-center justify-between pt-5 border-t border-slate-100">
                      <span className="text-slate-800 font-serif font-bold text-xl">
                        {formatPrice(product.basePrice)}
                      </span>
                      <button className="px-6 py-2.5 rounded-full bg-[#ACCAE1] text-slate-900 text-sm font-semibold hover:bg-slate-900 hover:text-white transition-all duration-300 shadow-sm hover:shadow-md">
                        Đặt ngay
                      </button>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>

          {/* Navigation Buttons: Ẩn trên mobile, hiện trên tablet/PC, thiết kế bo tròn tinh tế */}
          <CarouselPrevious className="hidden md:flex -left-4 lg:-left-12 h-12 w-12 border-[#ACCAE1]/30 text-slate-600 hover:bg-[#ACCAE1] hover:text-slate-900 hover:border-[#ACCAE1] transition-all duration-300 bg-white/80 backdrop-blur-sm" />
          <CarouselNext className="hidden md:flex -right-4 lg:-right-12 h-12 w-12 border-[#ACCAE1]/30 text-slate-600 hover:bg-[#ACCAE1] hover:text-slate-900 hover:border-[#ACCAE1] transition-all duration-300 bg-white/80 backdrop-blur-sm" />
        </Carousel>
        
      </div>
    </section>
  );
}