"use client";

import { useState } from "react";
import { Leaf, Menu, X } from "lucide-react";
import Link from "next/link";

function Header() {
  const [open, setOpen] = useState(false);

  const menu = [
    { name: "Trang chủ", href: "/" },
    { name: "Câu chuyện QBBy", href: "/about" },
    { name: "Sản phẩm", href: "/products" },
    { name: "Tin tức", href: "/news" },
    { name: "Liên hệ", href: "/contact" },
  ];

  return (
    <header className="w-full bg-[#ACCAE1] sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4">
        
        {/* Logo */}
        <Link
          href="/"
          className="text-xl md:text-2xl font-bold font-serif tracking-wide flex items-center text-black"
        >
          <Leaf className="h-7 w-7 md:h-8 md:w-8 mr-2" />
          QBBy
        </Link>

        {/* Desktop Menu */}
        <nav className="hidden md:block">
          <ul className="flex items-center font-serif text-base lg:text-lg gap-6 lg:gap-8 font-medium">
            {menu.map((item, i) => (
              <li key={i}>
                <Link
                  href={item.href}
                  className="relative group transition"
                >
                  {item.name}
                  {/* underline hover */}
                  <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-black transition-all duration-300 group-hover:w-full"></span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Mobile Button */}
        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          open ? "max-h-[400px] py-4" : "max-h-0"
        }`}
      >
        <ul className="flex flex-col items-center gap-4 font-serif text-base font-medium">
          {menu.map((item, i) => (
            <li key={i}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="block py-2 hover:text-black transition"
              >
                {item.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}

export default Header;