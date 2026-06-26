import type { Metadata } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import "./globals.css";
import Header from "@/components/Layout/Header/header";
import Footer from "@/components/Layout/Footer/footer";
import AOSProvider from "@/components/Provider/AOSProvider";
import ScrollToTop from "@/components/UI/ScrollToTop";
const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700"],
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  variable: "--font-playfair",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Trà sữa Quỳnh",
  description: "Hệ thống quản lý quán trà sữa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${montserrat.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans overflow-x-hidden">
        <AOSProvider>
        <Header />
          {children}
          <Footer />
          <ScrollToTop />
        </AOSProvider>
      </body>
    </html>
  );
}