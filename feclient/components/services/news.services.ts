import type { News } from "@/types/news";

interface NewsListResponse {
  message: string;
  news: News[];
}

interface NewsDetailResponse {
  message: string;
  news: News;
}

export const getAllNews = async (): Promise<News[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/news`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch news");

  const data: NewsListResponse = await res.json();
  return data.news;
};

export const getNewsById = async (id: string): Promise<News> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/news/${id}`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch news detail");

  const data: NewsDetailResponse = await res.json();
  return data.news;
};
