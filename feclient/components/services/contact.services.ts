import { IContact } from "../../types/contact";

export const getContact = async (): Promise<IContact> => {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/contact`,
    { cache: "no-store" }
  );

  if (!res.ok) throw new Error("Failed to fetch contact");

  const data = await res.json();
  return data.contacts;
};