"use client";

import type { News } from "@/types/news";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Eye, Clock, User } from "lucide-react";
import { useState } from "react";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

interface NewsDetailClientProps {
  news: News;
}

export default function NewsDetailClient({ news }: NewsDetailClientProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <div className="w-full min-h-screen bg-[#ACCAE1]">
      <div className="bg-[url('/image/bg.png')] bg-contain bg-center bg-no-repeat">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16">
          {/* Back Button */}
          <Link
            href="/news"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-800 font-medium text-sm mb-8 group transition-colors duration-300"
            data-aos="fade-right"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
            Quay lại tin tức
          </Link>

          {/* Article */}
          <article
            className="bg-white/80 backdrop-blur-sm rounded-3xl overflow-hidden border border-white/50 shadow-lg"
            data-aos="fade-up"
          >
            {/* Hero Image */}
            {news.thumbnail?.url && (
              <div className="relative w-full h-64 sm:h-80 md:h-[420px] overflow-hidden">
                <Image
                  src={news.thumbnail.url}
                  alt={news.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 896px"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
              </div>
            )}

            {/* Content */}
            <div className="p-6 sm:p-8 md:p-10 lg:p-12">
              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400 mb-6">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {formatDate(news.createdAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="w-4 h-4" />
                  {news.viewCount} lượt xem
                </span>
                {news.author?.name && (
                  <span className="flex items-center gap-1.5">
                    <User className="w-4 h-4" />
                    {news.author.name}
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-slate-800 leading-snug mb-6">
                {news.title}
              </h1>

              {/* Divider */}
              <div className="h-px w-20 bg-gradient-to-r from-[#ACCAE1] to-transparent mb-8" />

              {/* Summary */}
              <p className="text-lg text-slate-600 font-serif leading-relaxed mb-8 italic border-l-4 border-[#ACCAE1]/50 pl-4">
                {news.summary}
              </p>

              {/* Main Content */}
              <div
                className="text-base sm:text-lg text-slate-600 font-serif leading-relaxed
                  [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-slate-800 [&_h1]:mt-8 [&_h1]:mb-4 [&_h1]:font-serif
                  [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-800 [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:font-serif
                  [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-slate-800 [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:font-serif
                  [&_p]:mb-4 [&_p]:leading-relaxed
                  [&_a]:text-[#6a9ab5] [&_a]:underline hover:[&_a]:text-slate-800
                  [&_img]:rounded-2xl [&_img]:shadow-md [&_img]:my-6 [&_img]:max-w-full
                  [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4
                  [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4
                  [&_li]:mb-1
                  [&_blockquote]:border-l-4 [&_blockquote]:border-[#ACCAE1]/50 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-500 [&_blockquote]:my-4
                  [&_strong]:font-bold [&_strong]:text-slate-700
                  [&_em]:italic"
                dangerouslySetInnerHTML={{ __html: news.content }}
              />

              {/* Image Gallery */}
              {news.listImages && news.listImages.length > 0 && (
                <div className="mt-10">
                  <h3 className="font-serif text-xl font-semibold text-slate-800 mb-6">
                    Hình ảnh
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {news.listImages.map((img, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(img.url)}
                        className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer border border-white/50 shadow-sm hover:shadow-lg transition-shadow duration-300"
                      >
                        <Image
                          src={img.url}
                          alt={`${news.title} - Ảnh ${index + 1}`}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                          sizes="(max-width: 640px) 50vw, 33vw"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>
        </div>
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[85vh] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute -top-12 right-0 text-white/80 hover:text-white transition-colors text-sm flex items-center gap-2"
            >
              Đóng
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="relative w-full h-[75vh] rounded-2xl overflow-hidden">
              <Image
                src={selectedImage}
                alt="Ảnh phóng to"
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
