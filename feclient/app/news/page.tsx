import { getAllNews } from "@/components/services/news.services";
import NewsList from "./NewsList";

export default async function NewsPage() {
  const newsList = await getAllNews();

  return (
    <div className="w-full min-h-screen bg-[#ACCAE1]">
      <div className="bg-[url('/image/bg.png')] bg-contain bg-center bg-no-repeat">
        <NewsList newsList={newsList} />
      </div>
    </div>
  );
}
