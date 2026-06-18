import { getNewsById } from "@/components/services/news.services";
import NewsDetailClient from "./NewsDetailClient";

async function NewsDetail({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;
  const news = await getNewsById(id);

  return <NewsDetailClient news={news} />;
}

export default NewsDetail;
