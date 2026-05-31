import { Table } from "@/types/table";

interface TableResponse {
  message: string;
  table: Table;
}

export const getTableBySlug = async (slug: string): Promise<Table | undefined> => {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/client/table/${slug}`,
      { cache: "no-store" }
    );

    if (!res.ok) return undefined;

    const data: TableResponse = await res.json();
    return data.table;
  } catch (error) {
    console.error("Fetch failed:", error);
    return undefined;
  }
};