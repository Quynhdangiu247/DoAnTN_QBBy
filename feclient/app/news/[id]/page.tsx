import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Clock, Eye } from "lucide-react";
import { getAllNews, getNewsById } from "@/components/services/news.services";
import { formatNewsDate, getAuthorName } from "@/lib/news.utils";
import RelatedNewsSidebar from "./RelatedNewsSidebar";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [article, allNews] = await Promise.all([
    getNewsById(id),
    getAllNews(),
  ]);

  if (!article) {
    notFound();
  }

  const relatedNews = allNews
    .filter((item) => item._id !== id)
    .slice(0, 5);

  const hasHtmlContent = /<[^>]+>/.test(article.content);

  return (
    <div className="min-h-screen bg-[#ACCAE1] text-slate-900">
      <div className="bg-[url('/image/bg.png')] bg-contain bg-center bg-no-repeat">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12">
          <Link
            href="/news"
            className="mb-6 inline-flex items-center gap-1.5 px-4 py-2 bg-white/40 backdrop-blur-md rounded-full text-sm text-slate-700 hover:bg-white/55 transition shadow-sm border border-white/50"
          >
            <ChevronLeft className="h-4 w-4" />
            Trở về tin tức
          </Link>

          <div className="space-y-8 lg:space-y-10">
            <article>
              <div className="bg-white/35 backdrop-blur-xl rounded-[2rem] border border-white/50 shadow-[0_8px_32px_rgba(172,202,225,0.2)] overflow-hidden">
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                  <Image
                    src={article.thumbnail.url}
                    alt={article.title}
                    fill
                    className="object-cover"
                    sizes="100vw"
                    priority
                  />
                </div>

                <div className="p-6 md:p-10 lg:p-14">
                  <header className="mb-8">
                    <span className="inline-flex items-center rounded-full bg-[#ACCAE1]/30 px-3 py-1 text-xs font-semibold text-slate-700 mb-4">
                      Tin tức
                    </span>
                    <h1 className="text-3xl md:text-4xl font-serif font-bold text-slate-900 mb-4 tracking-tight">
                      {article.title}
                    </h1>
                    <p className="text-lg text-slate-600 mb-6 font-serif leading-relaxed">
                      {article.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 pb-6 border-b border-slate-200/80">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        <time dateTime={article.createdAt}>
                          {formatNewsDate(article.createdAt)}
                        </time>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Eye className="w-4 h-4" />
                        <span>{article.viewCount} lượt xem</span>
                      </div>
                      <span className="text-slate-400">
                        Bởi {getAuthorName(article.author)}
                      </span>
                    </div>
                  </header>

                  {hasHtmlContent ? (
                    <div
                      className="text-slate-700 leading-relaxed font-serif space-y-4 [&_img]:rounded-xl [&_img]:max-w-full [&_a]:text-[#6a9ab5] [&_a]:underline"
                      dangerouslySetInnerHTML={{ __html: article.content }}
                    />
                  ) : (
                    <div className="text-slate-700 leading-relaxed whitespace-pre-wrap font-serif">
                      {article.content}
                    </div>
                  )}

                </div>
              </div>
            </article>

            <div>
              <RelatedNewsSidebar articles={relatedNews} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
