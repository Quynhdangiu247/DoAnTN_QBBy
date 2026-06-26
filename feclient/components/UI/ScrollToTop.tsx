"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Cuộn lên đầu trang"
      className={`
        fixed bottom-6 right-6 z-50
        w-12 h-12 rounded-full
        bg-[#ACCAE1]/80 backdrop-blur-md
        border border-white/50
        shadow-[0_4px_20px_rgba(172,202,225,0.4)]
        flex items-center justify-center
        text-slate-700
        hover:bg-[#ACCAE1] hover:shadow-[0_6px_28px_rgba(172,202,225,0.6)] hover:scale-110
        active:scale-95
        transition-all duration-300 ease-in-out
        cursor-pointer
        ${visible ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 translate-y-4 pointer-events-none"}
      `}
    >
      <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
    </button>
  );
}
