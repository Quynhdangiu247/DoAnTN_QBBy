import { Leaf } from "lucide-react";
import Image from "next/image";
import Title from "@/components/UI/title";
export default function Section2() {
  return (
    <section className="w-full py-10 relative overflow-hidden ">
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-black to-transparent"></div>

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center mb-4" data-aos="fade-up">
          <Leaf className="w-8 h-8 text-[#ACCAE1] mb-4" strokeWidth={1.5} />
          <Title title="Lợi thế nguyên liệu" />
          <div className="h-[1px] w-32 bg-gradient-to-r from-transparent via-[#ACCAE1] to-transparent mt-4"></div>
        </div>

        <div className="text-center w-full mx-auto relative" data-aos="fade-up">
          <span className="absolute -top-6 -left-4 text-6xl text-[#ACCAE1]/20 font-serif font-bold">
            "
          </span>
          <p className="text-lg md:text-xl text-slate-600 font-serif leading-relaxed md:leading-loose text-balance">
            Tự hào tôn vinh những giá trị nông sản nguyên bản, mỗi ly trà sữa
            của chúng tôi là sự kết tinh hoàn hảo từ các nguyên liệu đặc sản
            được tuyển chọn vô cùng khắt khe. Chúng tôi chắt lọc tinh túy từ
            những búp trà non đẫm sương sớm trên các cao nguyên trứ danh, mang
            đến lớp nền đậm vị, chát dịu và hậu ngọt sâu lắng.
          </p>
          <span className="absolute -bottom-10 -right-4 text-6xl text-[#ACCAE1]/20 font-serif font-bold">
            "
          </span>
        </div>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 flex items-center justify-center">
        <Image
          src="/image/website_1.png"
          alt="image"
          width={500}
          height={500}
          className="w-full h-auto object-cover rounded-xl"
          data-aos="fade-up"
          data-aos-delay={100}
        />
        <Image
          src="/image/website_2.png"
          alt="image"
          width={450}
          height={500}
          className="w-full h-auto object-cover rounded-xl"
          data-aos="fade-up"
          data-aos-delay={200}
        />
        <Image
          src="/image/website_3.png"
          alt="image"
          width={450}
          height={500}
          className="w-full h-auto object-cover rounded-xl"
          data-aos="fade-up"
          data-aos-delay={300}
        />
        <Image
          src="/image/website_4.png"
          alt="image"
          width={500}
          height={500}
          className="w-full h-auto object-cover rounded-xl"
          data-aos="fade-up"
          data-aos-delay={400}
        />
      </div>
    </section>
  );
}
