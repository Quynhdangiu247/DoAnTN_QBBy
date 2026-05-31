import Title from "@/components/UI/title";
import Carousel2 from "@/components/UI/carousel2";

export default function Section4() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center mb-16" data-aos="fade-up">
          <Title title="Trải nghiệm không gian" />
          <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-[#ACCAE1] to-transparent mt-6"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div
            className="order-2 lg:order-1 flex flex-col justify-center space-y-6"
            data-aos="fade-down"
          >
            <h3 className="text-3xl font-serif text-slate-800 mb-2">
              Góc nhỏ bình yên giữa lòng thành phố
            </h3>
            <p className="text-lg text-slate-600 font-serif leading-relaxed text-balance">
              QBBy là quán trà sữa cao cấp, mang đến không gian sang trọng và
              tinh tế. Với thiết kế hiện đại kết hợp hài hòa các yếu tố thiên
              nhiên, quán không chỉ là nơi thưởng thức những ly trà sữa thơm
              ngon mà còn là điểm đến lý tưởng để thư giãn và tận hưởng sự thanh
              bình.
            </p>
            <p className="text-lg text-slate-600 font-serif leading-relaxed text-balance">
              Khách hàng tại QBBy sẽ được trải nghiệm hương vị trà sữa chất
              lượng, dịch vụ chuyên nghiệp và không gian ấm cúng, đẳng cấp.
            </p>

            <div className="pt-6">
              <button className="px-8 py-3 rounded-full bg-white/40 backdrop-blur-md border border-white/60 text-slate-800 text-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg hover:shadow-[#ACCAE1]/30">
                Khám phá cửa hàng
              </button>
            </div>
          </div>

          {/* Carousel Component */}
          <div className="order-1 lg:order-2 w-full" data-aos="fade-up">
            <Carousel2 />
          </div>
        </div>
      </div>
    </section>
  );
}
