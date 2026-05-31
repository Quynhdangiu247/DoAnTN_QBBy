import Link from "next/link";
import { Leaf } from "lucide-react";

function Footer() {
  return (
    <footer className="bg-[#ACCAE1] text-gray-800 pt-14 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          
          {/* Brand */}
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start mb-5">
              <Leaf className="h-6 w-6 text-black mr-2" />
              <span className="text-xl md:text-2xl font-bold text-black tracking-wider">
                QBBy
              </span>
            </div>
            <p className="text-sm md:text-base text-gray-700 leading-relaxed max-w-sm mx-auto sm:mx-0">
              Hương vị trà sữa đậm đà, mang đến trải nghiệm ngọt ngào và tinh tế
              cho mọi khách hàng.
            </p>
          </div>

          {/* Liên kết */}
          <div className="text-center sm:text-left">
            <h4 className="text-black font-semibold mb-4 md:mb-6">
              Liên Kết
            </h4>
            <ul className="space-y-2 md:space-y-3 text-sm">
              <li>
                <Link href="/about" className="hover:text-black transition">
                  Về chúng tôi
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-black transition">
                  Thực đơn
                </Link>
              </li>
              <li>
                <Link href="/stores" className="hover:text-black transition">
                  Cửa hàng
                </Link>
              </li>
              <li>
                <Link href="/recruitment" className="hover:text-black transition">
                  Tuyển dụng
                </Link>
              </li>
            </ul>
          </div>

          {/* Hỗ trợ */}
          <div className="text-center sm:text-left">
            <h4 className="text-black font-semibold mb-4 md:mb-6">
              Hỗ Trợ
            </h4>
            <ul className="space-y-2 md:space-y-3 text-sm">
              <li>
                <Link href="/privacy" className="hover:text-black transition">
                  Chính sách bảo mật
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-black transition">
                  Điều khoản sử dụng
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-black transition">
                  Chính sách thành viên
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-black transition">
                  Giải đáp thắc mắc
                </Link>
              </li>
            </ul>
          </div>

          {/* Liên hệ */}
          <div className="text-center sm:text-left">
            <h4 className="text-black font-semibold mb-4 md:mb-6">
              Liên Hệ
            </h4>
            <ul className="space-y-2 md:space-y-3 text-sm text-gray-800">
              <li>Email: hello@qbby.vn</li>
              <li>Hotline: 1900 xxxx</li>
              <li>Địa chỉ: Hà Nội</li>
            </ul>
          </div>

        </div>

        {/* Divider */}
        <div className="mt-10 md:mt-12 pt-6 border-t border-black/10 text-center text-xs md:text-sm text-gray-700">
          © {new Date().getFullYear()} QBBy. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

export default Footer;