import Image from "next/image";
import Link from "next/link";
import { Calendar, ChevronRight, Clock, Eye, Leaf, User } from "lucide-react";
import Title from "@/components/UI/title";
import type { NewsDto } from "@/types/news";
import { formatNewsDate, getAuthorName } from "@/lib/news.utils";

function FeaturedArticle({ article }: { article: NewsDto }) {
  return (
    <Link
      href={`/news/${article._id}`}
      className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-16 items-center"
      data-aos="fade-up"
    >
      <div className="lg:col-span-8 overflow-hidden rounded-[2rem] relative h-[350px] md:h-[500px] shadow-sm border border-white/50">
        <Image
          src={article.thumbnail.url}
          alt={article.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 1024px) 100vw, 66vw"
          priority
        />
        <div className="absolute top-6 left-6">
          <span className="inline-flex items-center rounded-full bg-[#ACCAE1] text-slate-800 px-4 py-1.5 text-xs font-bold tracking-wider uppercase shadow-lg backdrop-blur-sm">
            Mới nhất
          </span>
        </div>
      </div>

      <div className="lg:col-span-4 flex flex-col justify-center bg-white/35 backdrop-blur-xl rounded-[2rem] p-6 md:p-8 border border-white/50 shadow-[0_8px_32px_rgba(172,202,225,0.2)]">
        <div className="flex items-center gap-4 text-sm text-slate-500 mb-4 font-medium uppercase tracking-wide">
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <time dateTime={article.createdAt}>
              {formatNewsDate(article.createdAt)}
            </time>
          </span>
        </div>

        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-slate-900 mb-5 leading-tight group-hover:text-[#6a9ab5] transition-colors">
          {article.title}
        </h2>

        <p className="text-slate-600 text-base md:text-lg mb-8 line-clamp-4 leading-relaxed font-serif">
          {article.summary}
        </p>

        <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-200/80">
          <span className="text-sm font-semibold text-slate-900 flex items-center gap-3">
            <span className="w-10 h-10 rounded-full bg-[#ACCAE1]/30 flex items-center justify-center text-slate-700">
              <User className="w-5 h-5" />
            </span>
            {getAuthorName(article.author)}
          </span>
          <span className="w-12 h-12 rounded-full bg-white/40 backdrop-blur-sm flex items-center justify-center group-hover:bg-white/60 transition-all shadow-sm border border-white/50">
            <ChevronRight className="w-6 h-6" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function NewsListItem({ article }: { article: NewsDto }) {
  return (
    <Link
      href={`/news/${article._id}`}
      className="group flex flex-col sm:flex-row gap-6 items-stretch h-full min-h-[200px] p-5 rounded-2xl bg-white/35 backdrop-blur-xl hover:bg-white/45 hover:shadow-[0_8px_32px_rgba(172,202,225,0.25)] transition-all duration-300 border border-white/50 shadow-[0_4px_24px_rgba(172,202,225,0.15)]"
      data-aos="fade-up"
    >
      <div className="w-full sm:w-48 h-40 sm:h-auto rounded-xl overflow-hidden shrink-0 relative shadow-sm border border-slate-100">
        <Image
          src={article.thumbnail.url}
          alt={article.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-110"
          sizes="192px"
        />
      </div>

      <div className="flex flex-col flex-1 py-1">
        <div className="flex items-center gap-3 text-xs text-[#6a9ab5] mb-3 font-bold uppercase tracking-wider">
          <time dateTime={article.createdAt}>
            {formatNewsDate(article.createdAt)}
          </time>
        </div>

        <h3 className="text-xl font-serif font-bold text-slate-900 mb-3 line-clamp-2 group-hover:text-[#6a9ab5] transition-colors leading-snug">
          {article.title}
        </h3>

        <p className="text-slate-600 text-sm line-clamp-2 mb-4 font-serif leading-relaxed">
          {article.summary}
        </p>

        <div className="mt-auto flex items-center gap-4 text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4" /> {article.viewCount}
          </span>
          <span className="w-1 h-1 rounded-full bg-slate-300" />
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4" /> {getAuthorName(article.author)}
          </span>
        </div>
      </div>
    </Link>
  );
}

function NewsEmptyState() {
  return (
    <div
      className="text-center py-24 bg-white/35 backdrop-blur-xl rounded-[2rem] border border-white/50 shadow-[0_8px_32px_rgba(172,202,225,0.2)]"
      data-aos="fade-up"
    >
      <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#ACCAE1]/20 mb-6">
        <Calendar className="w-12 h-12 text-[#6a9ab5]" />
      </div>
      <h3 className="text-2xl font-serif font-bold text-slate-900 mb-3">
        Chưa có tin tức nào
      </h3>
      <p className="text-slate-600 max-w-md mx-auto text-base font-serif leading-relaxed">
        Chúng tôi đang chuẩn bị những tin tức và ưu đãi mới nhất. Vui lòng quay
        lại sau nhé!
      </p>
    </div>
  );
}

export default function NewsList({ newsList }: { newsList: NewsDto[] }) {
  const [featured, ...rest] = newsList;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
      <div className="text-center mb-10 md:mb-14">
        <Leaf
          className="w-8 h-8 md:w-10 md:h-10 text-black mx-auto mb-4"
          strokeWidth={1.5}
          data-aos="fade-down"
        />
        <div data-aos="fade-up">
          <Title title="Tin tức" />
        </div>
        <p
          className="text-base sm:text-lg text-slate-600 font-serif mt-4 max-w-2xl mx-auto leading-relaxed"
          data-aos="fade-up"
          data-aos-delay="100"
        >
          Khám phá hương vị mới, câu chuyện thương hiệu và những chương trình
          ngọt ngào nhất dành cho bạn.
        </p>
        <div className="h-px w-32 bg-linear-to-r from-transparent via-white/60 to-transparent mt-6 mx-auto" />
      </div>

      {newsList.length > 0 && featured ? (
        <>
          <FeaturedArticle article={featured} />

          {rest.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
              {rest.map((article, index) => (
                <div
                  key={article._id}
                  className="h-full"
                  data-aos="fade-up"
                  data-aos-delay={(index % 2) * 100}
                >
                  <NewsListItem article={article} />
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <NewsEmptyState />
      )}
    </div>
  );
}
