import { Topping } from "@/types/topping";

interface ToppingsResponse {
  message: string;
  toppings: Topping[];
}

export const getAllToppings = async (): Promise<Topping[]> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/topping`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch toppings");

  const data: ToppingsResponse = await res.json();
  return data.toppings;
};
