import { getAllNews } from "@/components/services/news.services";
import type { News } from "@/types/news";
import Image from "next/image";
import Link from "next/link";

export default async function NewsPage() {
    let newsList: News[] = [];
    try {
        newsList = await getAllNews();
        console.log(newsList)
    } catch {
        newsList = [];
    }

    // Chia tin tức: 3 bài đầu chỉ hiện text, còn lại hiện có ảnh
    const textNewsData = newsList.slice(0, 3);
    const imageNewsData = newsList.slice(3);

    return (
        <>
            <section>
                {/* MAIN CONTENT SECTION */}
                <main className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-12">

                    {/* ROW 1: Text-only News */}
                    {textNewsData.length > 0 && (
                        <div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                            {textNewsData.map((news) => (
                                <Link href={`/news/${news._id}`} key={news._id}>
                                    <article className="flex flex-col gap-3">
                                        <h2 className="text-xl font-bold leading-tight tracking-wide uppercase hover:underline cursor-pointer">
                                            {news.title}
                                        </h2>
                                        <p className="text-sm leading-relaxed text-white/90">
                                            {news.summary}
                                        </p>
                                    </article>
                                </Link>
                            ))}
                        </div>
                    )}

                    {/* ROW 2: Image News Cards */}
                    {imageNewsData.length > 0 && (
                        <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                            {imageNewsData.map((news) => (
                                <Link href={`/news/${news._id}`} key={news._id}>
                                    <article className="group flex flex-col gap-5">

                                        {/* Image Container with 4:5 aspect ratio and rounded corners */}
                                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] bg-white/10 shadow-lg cursor-pointer">
                                            {news.thumbnail?.url ? (
                                                <Image
                                                    src={news.thumbnail.url}
                                                    alt={news.title}
                                                    fill
                                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                                                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                                />
                                            ) : (
                                                <div className="h-full w-full bg-white/20 flex items-center justify-center text-white/50 text-sm">
                                                    Không có ảnh
                                                </div>
                                            )}

                                            {/* Lớp overlay nhẹ khi hover để ảnh nhìn xịn hơn */}
                                            <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10"></div>
                                        </div>

                                        {/* Card Content */}
                                        <div className="flex flex-col gap-2 px-1">
                                            <h3 className="text-xl font-bold leading-tight tracking-wide uppercase group-hover:underline cursor-pointer">
                                                {news.title}
                                            </h3>
                                            {news.summary && (
                                                <p className="text-sm leading-relaxed text-white/90">
                                                    {news.summary}
                                                </p>
                                            )}
                                        </div>

                                    </article>
                                </Link>
                            ))}
                        </div>
                    )}

                    {/* Empty state */}
                    {newsList.length === 0 && (
                        <div className="text-center py-20">
                            <p className="text-lg text-white/70 font-serif">
                                Chưa có bài viết nào.
                            </p>
                        </div>
                    )}

                </main>
            </section>
        </>
    );
}