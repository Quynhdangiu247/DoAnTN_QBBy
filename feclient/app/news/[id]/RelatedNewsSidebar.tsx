import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { NewsDto } from "@/types/news";
import { formatNewsDate } from "@/lib/news.utils";

export default function RelatedNewsSidebar({
  articles,
}: {
  articles: NewsDto[];
}) {
  if (articles.length === 0) return null;

  return (
    <aside>
      <h2 className="font-serif font-bold text-2xl text-slate-900 mb-1">
        Tin tức khác
      </h2>
      <p className="text-sm text-slate-500 font-serif mb-6">
        Các bài viết bạn có thể quan tâm
      </p>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((item) => (
          <li key={item._id} className="h-full">
            <Link
              href={`/news/${item._id}`}
              className="group flex flex-col h-full bg-white/35 backdrop-blur-xl rounded-2xl border border-white/50 shadow-[0_8px_32px_rgba(172,202,225,0.2)] overflow-hidden hover:shadow-[0_12px_40px_rgba(172,202,225,0.35)] hover:scale-[1.02] transition-all duration-300"
            >
              <div className="relative w-full aspect-[16/9] overflow-hidden">
                <Image
                  src={item.thumbnail.url}
                  alt={item.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
              </div>
              <div className="flex flex-col min-w-0 flex-1 p-5 md:p-6">
                <h3 className="text-base font-serif font-bold text-slate-900 line-clamp-2 group-hover:text-[#6a9ab5] transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-slate-500 font-serif line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
                <span className="mt-auto flex items-center gap-1.5 text-xs text-slate-400 pt-4">
                  <Clock className="w-3.5 h-3.5" />
                  <time dateTime={item.createdAt}>
                    {formatNewsDate(item.createdAt)}
                  </time>
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-8 text-center">
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 bg-white/40 backdrop-blur-md rounded-full text-sm font-semibold text-[#6a9ab5] hover:bg-white/55 hover:text-slate-900 transition shadow-sm border border-white/50"
        >
          Xem tất cả tin tức
        </Link>
      </div>
    </aside>
  );
}
