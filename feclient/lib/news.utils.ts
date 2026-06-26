import type { NewsAuthor } from "@/types/news";

export function formatNewsDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function getAuthorName(author?: NewsAuthor | string) {
  if (!author || typeof author === "string") return "Admin";
  return author.fullName || "Admin";
}