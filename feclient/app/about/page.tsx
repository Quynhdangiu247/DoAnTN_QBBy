import Title from "@/components/UI/title";
import { Leaf, Cloud, Flame, Droplets, Heart } from "lucide-react";
import Image from "next/image";

const timelineSteps = [
  {
    time: "05:00 AM - Thu hoạch",
    title: "Đón Sương Mai",
    desc: "Khi ánh bình minh vừa chạm tới đỉnh núi cao 1500m, những búp trà non 1 tôm 2 lá được nâng niu hái thủ công trong làn sương sớm tinh khôi. Từng chiếc lá như mang theo hơi thở của mây trời, giữ trọn vẹn sự thuần khiết nguyên bản của thiên nhiên.",
    icon: <Cloud className="w-5 h-5 md:w-6 md:h-6 text-[#ACCAE1]" />,
  },
  {
    time: "10:00 AM - Phân loại",
    title: "Tuyển Chọn Khắt Khe",
    desc: "Mỗi lá trà đều trải qua quá trình tuyển chọn tỉ mỉ, nơi chỉ những gì hoàn hảo nhất được giữ lại. Từ màu sắc, độ dày đến độ tươi – tất cả đều đạt chuẩn khắt khe để xứng đáng bước tiếp hành trình tạo nên hương vị tinh túy.",
    icon: <Leaf className="w-5 h-5 md:w-6 md:h-6 text-[#7fb3a8]" />,
  },
  {
    time: "14:00 PM - Sao trà",
    title: "Nghệ Thuật Lửa Đỏ",
    desc: "Dưới bàn tay của nghệ nhân với hơn 20 năm kinh nghiệm, lá trà được sao trên chảo gang truyền thống. Ngọn lửa không chỉ làm khô lá, mà còn đánh thức từng tầng hương sâu lắng, lan tỏa mùi thơm ấm áp và đầy mê hoặc.",
    icon: <Flame className="w-5 h-5 md:w-6 md:h-6 text-[#d4a574]" />,
  },
  {
    time: "Phục vụ - Pha chế",
    title: "Hòa Quyện Hoàn Hảo",
    desc: "Khi trà chín muồi trong từng giọt nước nóng, kết hợp cùng sữa tươi thanh trùng dịu nhẹ, tất cả hòa quyện thành một bản giao hưởng vị giác. Một ly Vân Trà không chỉ là thức uống, mà là trải nghiệm trọn vẹn của thiên nhiên và cảm xúc.",
    icon: <Droplets className="w-5 h-5 md:w-6 md:h-6 text-[#89b4d4]" />,
  },
];

function About() {
  return (
    <div className="w-full bg-[#ACCAE1] relative">
      {/* Hero */}
      <div className="w-full h-full bg-[url('/image/bg.png')] bg-cover bg-center bg-no-repeat">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative z-10 pt-12 pb-10 sm:pt-16 sm:pb-14 md:py-20">
          <Leaf
            className="w-8 h-8 md:w-10 md:h-10 text-black mx-auto mb-4 md:mb-6"
            strokeWidth={1.5}
            data-aos="fade-down"
          />
          <div data-aos="fade-up">
            <Title title="Câu chuyện QBBy" />
          </div>
          <p
            className="text-base sm:text-lg md:text-xl text-slate-600 font-serif leading-relaxed text-balance mt-4 md:mt-5"
            data-aos="fade-up"
            data-aos-delay="100"
          >
            Hành trình đi tìm hương vị nguyên bản, đánh thức mọi giác quan qua
            từng lớp trà đậm đà và dòng sữa thanh mát.
          </p>
        </div>

        {/* Timeline */}
        <section className="pb-16 md:py-16 relative z-10">
          <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
            {/* Vertical line */}
            <div className="absolute left-[2.25rem] md:left-1/2 top-4 bottom-4 w-[2px] bg-white/40 transform md:-translate-x-1/2 rounded-full" />

            {timelineSteps.map((step, index) => (
              <div
                key={index}
                className="relative flex items-center mb-10 sm:mb-12 md:mb-24 last:mb-0"
                data-aos={index % 2 === 0 ? "fade-right" : "fade-left"}
                data-aos-delay={index * 100}
              >
                {/* Node */}
                <div className="absolute left-[2.25rem] md:left-1/2 transform -translate-x-1/2 w-12 h-12 md:w-16 md:h-16 bg-white rounded-full border-4 border-[#ACCAE1]/30 shadow-sm flex items-center justify-center z-10 transition-transform duration-300 hover:scale-110 hover:border-[#ACCAE1] hover:shadow-md">
                  {step.icon}
                </div>

                {/* Content */}
                <div
                  className={`w-full md:w-1/2 pl-20 sm:pl-24 md:pl-0 ${
                    index % 2 === 0
                      ? "md:pr-20 md:text-right"
                      : "md:pl-20 md:ml-auto"
                  }`}
                >
                  <div className="bg-white/90 backdrop-blur-sm p-4 sm:p-6 md:p-8 rounded-2xl md:rounded-3xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 border border-white/50 group">
                    <span className="inline-block px-3 py-1 md:px-4 md:py-1.5 bg-[#ACCAE1]/15 text-slate-700 rounded-full text-[10px] sm:text-xs font-bold tracking-wider mb-3 md:mb-4 uppercase">
                      {step.time}
                    </span>
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-800 mb-2 md:mb-3 group-hover:text-[#6a9ab5] transition-colors font-serif">
                      {step.title}
                    </h3>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Hoa trang trí - ẩn trên mobile nhỏ, thu nhỏ trên tablet */}
        <div className="hidden sm:block absolute top-[15%] left-4 md:left-10 w-32 md:w-auto">
          <Image
            src="/image/hoa3.png"
            alt="icon"
            width={500}
            height={500}
            className="w-full h-auto"
            data-aos="fade-right"
          />
        </div>
        <div className="hidden sm:block absolute bottom-[40%] right-2 md:right-5 w-32 md:w-auto">
          <Image
            src="/image/hoa2.png"
            alt="icon"
            width={500}
            height={500}
            className="w-full h-auto"
            data-aos="fade-up"
          />
        </div>
        <div className="hidden md:block absolute bottom-[25%] left-5 rotate-110">
          <Image
            src="/image/hoa2.png"
            alt="icon"
            width={500}
            height={500}
            className="w-full h-auto"
            data-aos="fade-left"
          />
        </div>
        <div className="hidden sm:block absolute bottom-0 right-2 md:right-5 w-32 md:w-auto">
          <Image
            src="/image/hoa3.png"
            alt="icon"
            width={500}
            height={500}
            className="w-full h-auto"
            data-aos="fade-down"
          />
        </div>
        <div className="hidden md:block absolute bottom-0 left-5">
          <Image
            src="/image/hoa2.png"
            alt="icon"
            width={500}
            height={500}
            className="w-full h-auto"
            data-aos="fade-up"
          />
        </div>
      </div>

      {/* Triết lý */}
      <section className="py-12 sm:py-16 md:py-24 bg-white/60 backdrop-blur-sm relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 md:mb-16" data-aos="fade-up">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif text-slate-800 mb-4">
              Triết lý của chúng tôi
            </h2>
            <div className="h-px w-24 bg-[#ACCAE1] mx-auto" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 md:gap-10">
            {[
              {
                icon: (
                  <Leaf
                    className="w-7 h-7 md:w-8 md:h-8 text-[#ACCAE1] group-hover:text-white transition-colors duration-500"
                    strokeWidth={1.5}
                  />
                ),
                title: "Nguyên liệu tinh tuyển",
                desc: "100% lá trà được hái thủ công từ các vùng trồng đặc sản. Sữa tươi thanh trùng giữ trọn vị béo tự nhiên, không sử dụng chất bảo quản.",
              },
              {
                icon: (
                  <Droplets
                    className="w-7 h-7 md:w-8 md:h-8 text-[#ACCAE1] group-hover:text-white transition-colors duration-500"
                    strokeWidth={1.5}
                  />
                ),
                title: "Nghệ thuật pha chế",
                desc: "Từng ly đồ uống là một tác phẩm được căn chỉnh tỉ mỉ về thời gian ủ trà, nhiệt độ nước và tỷ lệ nguyên liệu để đạt độ ngon hoàn hảo nhất.",
              },
              {
                icon: (
                  <Heart
                    className="w-7 h-7 md:w-8 md:h-8 text-[#ACCAE1] group-hover:text-white transition-colors duration-500"
                    strokeWidth={1.5}
                  />
                ),
                title: "Trải nghiệm trọn vẹn",
                desc: "Không chỉ là đồ uống, QBBy mong muốn mang đến một không gian ấm áp, nơi mọi người kết nối, chia sẻ và tìm thấy niềm vui mỗi ngày.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white p-6 sm:p-8 md:p-10 rounded-2xl md:rounded-[2rem] shadow-sm hover:shadow-xl hover:shadow-[#ACCAE1]/10 transition-all duration-500 text-center group"
                data-aos="fade-up"
                data-aos-delay={i * 150}
              >
                <div className="w-14 h-14 md:w-16 md:h-16 bg-[#ACCAE1]/10 rounded-full flex items-center justify-center mx-auto mb-5 md:mb-6 group-hover:bg-[#ACCAE1] transition-colors duration-500">
                  {item.icon}
                </div>
                <h3 className="text-lg md:text-xl font-serif text-slate-800 mb-3 md:mb-4">
                  {item.title}
                </h3>
                <p className="text-slate-600 text-sm md:text-base leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default About;
