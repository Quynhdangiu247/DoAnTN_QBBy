import Link from "next/link";
import Image from "next/image";

export default function Section1() {
  return (
    <>
      <div className="w-full h-full bg-[url('/image/bg.png')] bg-contain bg-center bg-no-repeat">
        <div className="max-w-7xl mx-auto h-[85vh] flex flex-col items-center justify-center">
          <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20 font-serif">
            
            <span 
              className="inline-block py-1 px-3 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-blue-900 text-sm font-medium tracking-widest mb-6 uppercase" 
              data-aos="fade-down"
            >
              Hương vị nguyên bản
            </span>
            
            <h1 
              className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight drop-shadow-lg" 
              data-aos="fade-left"
            >
              Tinh Hoa Trà <br className="hidden md:block"/> Từ Đỉnh Núi Cao
            </h1>
            
            <p 
              className="text-lg md:text-xl text-blue-50 mb-10 max-w-2xl mx-auto drop-shadow-md" 
              data-aos="fade-right"
            >
              Mỗi giọt trà sữa tại QBBy là sự kết tinh của mây trời, sương sớm và sự tỉ mỉ của những nghệ nhân hái trà. Đậm vị trà, êm vị sữa.
            </p>
            
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6" data-aos="fade-up">
              
              <Link 
                href="/about" 
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center"
              >
                Tìm hiểu câu chuyện
              </Link>
              
              <Link 
                href="/products" 
                className="px-8 py-4 bg-[#ACCAE1]/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white rounded-full font-medium transition-all flex items-center justify-center"
              >
                Khám Phá Sản Phẩm
              </Link>
              
            </div>
          </div>
        </div>
      </div>
      
      <div className="icon absolute top-[15%] left-10">
        <Image src="/image/hoa3.png" alt="icon" width={500} height={500} className="w-full h-full" data-aos="fade-right" />
      </div>
      <div className="icon absolute bottom-0 right-5">
        <Image src="/image/hoa2.png" alt="icon" width={500} height={500} className="w-full h-full" data-aos="fade-left" />
      </div>
    </>
  );
}